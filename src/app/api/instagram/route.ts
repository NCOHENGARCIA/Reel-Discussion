import { NextResponse, type NextRequest } from "next/server";
import { execFile } from "node:child_process";
import { access } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { isLocalRequest } from "@/lib/local-request";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const runFile = promisify(execFile);
const MAX_POSTS = 10;
const USERNAME_PATTERN = /^[A-Za-z0-9._]{1,30}$/;

type JsonObject = Record<string, unknown>;

type InstagramPost = {
  url: string;
  title?: string;
  author?: string;
  date?: string;
  text?: string;
};

function asObject(value: unknown): JsonObject | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as JsonObject
    : null;
}

function text(value: unknown, maxLength = 2000): string | undefined {
  return typeof value === "string" && value.trim()
    ? value.trim().slice(0, maxLength)
    : undefined;
}

function instagramUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || url.port || !["instagram.com", "www.instagram.com", "instagr.am"].includes(url.hostname)) return null;
    return url.href;
  } catch {
    return null;
  }
}

function normalizePost(value: unknown): InstagramPost | null {
  const item = asObject(value);
  if (!item) return null;
  const url = instagramUrl(item.url) ?? instagramUrl(item.link);
  if (!url) return null;
  return {
    url,
    title: text(item.title, 300),
    author: text(item.author, 100),
    date: text(item.published_at, 80) ?? text(item.date, 80),
    text: text(item.text),
  };
}

function cliFailureMessage(code: string | undefined): string {
  if (code === "NEED_LOGIN") {
    return "Instagram login is needed. Click Open Instagram login above or run `agent-reach login instagram`, then sign in directly in Agent-Reach's browser.";
  }
  if (code === "NEED_SETUP" || code === "CHANNEL_NOT_INSTALLED") {
    return "Agent-Reach's Instagram channel is not set up. Run `agent-reach add instagram` in Terminal, then try again.";
  }
  if (code === "PLATFORM_BLOCKED") {
    return "Instagram requires verification or blocked this request. Stop automation and resolve it only in Agent-Reach's browser.";
  }
  if (code === "RATE_LIMITED") {
    return "Instagram rate-limited this request. Wait before trying again; do not retry repeatedly.";
  }
  if (code === "TIMEOUT") {
    return "The Instagram request timed out. Check Agent-Reach's local browser setup before trying again.";
  }
  if (code === "BUSY") {
    return "Agent-Reach's shared browser is busy. Wait until its current task or login window is finished.";
  }
  return "Agent-Reach could not retrieve Instagram posts. Check its local setup and try again.";
}

function processErrorCode(error: unknown): string | undefined {
  const object = asObject(error);
  return typeof object?.code === "string" ? object.code : undefined;
}

function processStdout(error: unknown): string {
  const object = asObject(error);
  return typeof object?.stdout === "string" ? object.stdout : "";
}

async function agentReachExecutable(): Promise<string> {
  const configured = process.env.AGENT_REACH_BIN?.trim();
  if (configured) return configured;

  const userExecutable = path.join(homedir(), ".local", "bin", "agent-reach");
  try {
    await access(userExecutable);
    return userExecutable;
  } catch (error) {
    if (!(error instanceof Error) || !("code" in error) || error.code !== "ENOENT") throw error;
    return "agent-reach";
  }
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Instagram discovery is available only in local development." }, { status: 404 });
  }
  if (!isLocalRequest(request)) {
    return NextResponse.json({ error: "Instagram discovery can only be used from this computer." }, { status: 403 });
  }

  const body = asObject(await request.json().catch(() => null));
  if (body?.action === "login") {
    if (body.confirmLogin !== true) {
      return NextResponse.json({ error: "Confirm that you want to open Agent-Reach's separate Instagram login window." }, { status: 400 });
    }

    let stdout: string;
    try {
      const result = await runFile(await agentReachExecutable(), ["login", "instagram"], {
        cwd: process.cwd(),
        timeout: 90_000,
        maxBuffer: 1024 * 1024,
        windowsHide: true,
      });
      stdout = result.stdout;
    } catch (error) {
      if (processErrorCode(error) === "ENOENT") {
        return NextResponse.json({ error: "Agent-Reach is not installed. Follow the optional Instagram setup steps in README.md." }, { status: 503 });
      }
      stdout = processStdout(error);
      if (!stdout) {
        return NextResponse.json({ error: "Could not open Agent-Reach's Instagram login window. Check its local setup and try again." }, { status: 502 });
      }
    }

    let loginOutput: JsonObject | null;
    try {
      loginOutput = asObject(JSON.parse(stdout.trim()));
    } catch {
      return NextResponse.json({ error: "Agent-Reach returned an unreadable login response." }, { status: 502 });
    }
    if (!loginOutput || loginOutput.ok !== true) {
      const failure = asObject(loginOutput?.error);
      const code = text(failure?.code, 80);
      const status = code === "NEED_SETUP" ? 503 : 502;
      return NextResponse.json({ error: cliFailureMessage(code), code }, { status });
    }
    return NextResponse.json({ message: "Agent-Reach's login window has opened. Sign in there yourself, then return here to find posts." }, { headers: { "Cache-Control": "no-store" } });
  }

  const handle = typeof body?.handle === "string" ? body.handle.trim().replace(/^@/, "") : "";
  const limit = body?.limit ?? MAX_POSTS;
  if (body?.action !== undefined && body.action !== "posts") {
    return NextResponse.json({ error: "Choose a supported Instagram action." }, { status: 400 });
  }
  if (body?.confirmUse !== true) {
    return NextResponse.json({ error: "Confirm that you understand how local Instagram discovery works." }, { status: 400 });
  }
  if (!USERNAME_PATTERN.test(handle)) {
    return NextResponse.json({ error: "Enter a valid Instagram username." }, { status: 400 });
  }
  if (typeof limit !== "number" || !Number.isInteger(limit) || limit < 1 || limit > MAX_POSTS) {
    return NextResponse.json({ error: `Choose between 1 and ${MAX_POSTS} recent posts.` }, { status: 400 });
  }

  let stdout: string;
  try {
    const result = await runFile(await agentReachExecutable(), ["instagram", "posts", handle, "--limit", String(limit)], {
      cwd: process.cwd(),
      timeout: 90_000,
      maxBuffer: 2 * 1024 * 1024,
      windowsHide: true,
    });
    stdout = result.stdout;
  } catch (error) {
    if (processErrorCode(error) === "ENOENT") {
      return NextResponse.json({ error: "Agent-Reach is not installed or is not on this app's PATH. Follow the optional Instagram setup steps in README.md." }, { status: 503 });
    }
    stdout = processStdout(error);
    if (!stdout) {
      return NextResponse.json({ error: "Agent-Reach could not complete the Instagram request. Check its local setup and try again." }, { status: 502 });
    }
  }

  let output: JsonObject | null;
  try {
    output = asObject(JSON.parse(stdout.trim()));
  } catch {
    return NextResponse.json({ error: "Agent-Reach returned an unreadable response. Check its local setup and try again." }, { status: 502 });
  }
  if (!output) {
    return NextResponse.json({ error: "Agent-Reach returned an unexpected response." }, { status: 502 });
  }
  if (output.ok !== true) {
    const failure = asObject(output.error);
    const code = text(failure?.code, 80) ?? text(output.code, 80);
    const status = code === "NEED_LOGIN" ? 401 : code === "NEED_SETUP" || code === "CHANNEL_NOT_INSTALLED" ? 503 : 502;
    return NextResponse.json({ error: cliFailureMessage(code), code }, { status });
  }
  if (!Array.isArray(output.items)) {
    return NextResponse.json({ error: "Agent-Reach returned an unexpected post list." }, { status: 502 });
  }

  const posts = output.items
    .map(normalizePost)
    .filter((post): post is InstagramPost => post !== null)
    .slice(0, limit);
  return NextResponse.json({ handle, posts }, { headers: { "Cache-Control": "no-store" } });
}
