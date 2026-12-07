import { NextResponse, type NextRequest } from "next/server";
import { access, mkdtemp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { promisify } from "node:util";
import { tmpdir } from "node:os";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const runFile = promisify(execFile);
const MAX_UPLOAD_BYTES = 250 * 1024 * 1024;
const MAX_VIDEOS_PER_BATCH = 10;
const ALLOWED_EXTENSIONS = new Set([".mp4", ".mov", ".m4v"]);
const MAX_STUDY_BYTES = 2 * 1024 * 1024;
const MAX_LIBRARY_STUDIES = 10;

function outputRoot(): string {
  return path.resolve(process.cwd(), process.env.REEL_WATCHER_OUT_DIR ?? "signalroom-data/reel-watcher");
}

function isLocalRequest(request: NextRequest): boolean {
  const loopbackHosts = ["localhost", "127.0.0.1", "::1"];
  const hostName = request.nextUrl.hostname.replace(/^\[|\]$/g, "");
  if (!loopbackHosts.includes(hostName)) return false;

  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const originHost = new URL(origin).hostname.replace(/^\[|\]$/g, "");
    return loopbackHosts.includes(originHost) && originHost === hostName;
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Reel study is available only in local development." }, { status: 404 });
  }
  if (!isLocalRequest(request)) {
    return NextResponse.json({ error: "Reel study can only be used from this computer." }, { status: 403 });
  }

  const studyRoot = path.join(outputRoot(), "study");
  try {
    const files = await readdir(studyRoot, { withFileTypes: true });
    const studies: unknown[] = [];
    const newestFiles = await Promise.all(files.filter((file) => file.isFile() && file.name.endsWith(".json") && !file.name.startsWith("_")).map(async (file) => ({
      name: file.name,
      modifiedAt: (await stat(path.join(studyRoot, file.name))).mtimeMs,
    })));
    newestFiles.sort((a, b) => b.modifiedAt - a.modifiedAt);
    for (const { name } of newestFiles.slice(0, MAX_LIBRARY_STUDIES)) {
      const studyText = await readFile(path.join(studyRoot, name), "utf8");
      if (Buffer.byteLength(studyText, "utf8") > MAX_STUDY_BYTES) {
        return NextResponse.json({ error: "A saved study is unexpectedly large." }, { status: 500 });
      }
      try {
        studies.push(JSON.parse(studyText) as unknown);
      } catch {
        return NextResponse.json({ error: "A saved video study is unreadable. Check the local reel-watcher output folder." }, { status: 500 });
      }
    }
    return NextResponse.json({ studies }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return NextResponse.json({ studies: [] }, { headers: { "Cache-Control": "no-store" } });
    }
    console.error("Could not load saved video studies:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not load the local video study library." }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Reel study is available only in local development." }, { status: 404 });
  }
  if (!isLocalRequest(request)) {
    return NextResponse.json({ error: "Reel study can only be used from this computer." }, { status: 403 });
  }
  if (process.platform !== "darwin" || process.arch !== "arm64") {
    return NextResponse.json({ error: "reel-watcher requires an Apple Silicon Mac." }, { status: 501 });
  }
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_UPLOAD_BYTES + 1024 * 1024) {
    return NextResponse.json({ error: "Choose videos totaling less than 250 MB." }, { status: 413 });
  }

  const form = await request.formData().catch(() => null);
  const videoEntries = form?.getAll("videos") ?? [];
  const videos = videoEntries.filter((entry): entry is File => typeof entry !== "string");
  if (!videos.length || videos.length !== videoEntries.length || videos.some((video) => video.size === 0)) {
    return NextResponse.json({ error: "Choose one or more local video files to study." }, { status: 400 });
  }
  if (videos.length > MAX_VIDEOS_PER_BATCH) {
    return NextResponse.json({ error: `Choose no more than ${MAX_VIDEOS_PER_BATCH} videos per batch.` }, { status: 400 });
  }
  if (videos.reduce((total, video) => total + video.size, 0) > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Choose videos totaling less than 250 MB." }, { status: 413 });
  }
  if (form?.get("confirmRights") !== "true") {
    return NextResponse.json({ error: "Confirm that you have permission to analyze these video files." }, { status: 400 });
  }

  const extensions = videos.map((video) => path.extname(video.name).toLowerCase());
  if (extensions.some((extension) => !ALLOWED_EXTENSIONS.has(extension))) {
    return NextResponse.json({ error: "Use MP4, MOV, or M4V video files." }, { status: 400 });
  }

  const watcherProject = path.resolve(process.cwd(), process.env.REEL_WATCHER_DIR ?? "tools/reel-watcher");
  try {
    await access(path.join(watcherProject, "pyproject.toml"));
  } catch {
    return NextResponse.json({ error: "reel-watcher is not installed. Follow the local setup steps in README.md." }, { status: 503 });
  }

  const temporaryRoot = await mkdtemp(path.join(tmpdir(), "signalroom-reel-study-"));
  const inputPaths: string[] = [];
  const savedOutputRoot = outputRoot();
  const studyRoot = path.join(savedOutputRoot, "study");

  try {
    await mkdir(studyRoot, { recursive: true });
    const existingFiles = new Set(await readdir(studyRoot));
    for (const [index, video] of videos.entries()) {
      const contents = Buffer.from(await video.arrayBuffer());
      const fileHash = createHash("sha256").update(contents).digest("hex").slice(0, 16);
      const safeName = path.parse(video.name).name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 60) || "video";
      const inputPath = path.join(temporaryRoot, `${safeName}-${fileHash}${extensions[index]}`);
      inputPaths.push(inputPath);
      await writeFile(inputPath, contents, { flag: "wx", mode: 0o600 });
    }

    try {
      await runFile("uv", [
        "run", "--project", watcherProject, "reel-watcher", "study",
        "--local", ...inputPaths,
        "--out-root", savedOutputRoot,
      ], {
        cwd: watcherProject,
        timeout: 60 * 60 * 1000,
        maxBuffer: 8 * 1024 * 1024,
        windowsHide: true,
      });
    } catch (error) {
      console.error("reel-watcher study failed:", error instanceof Error ? error.message.slice(0, 1000) : error);
      return NextResponse.json({ error: "reel-watcher could not complete the batch. Check the local setup and video files, then try again." }, { status: 502 });
    }

    const files = (await readdir(studyRoot)).filter((name) => name.endsWith(".json") && !name.startsWith("_") && !existingFiles.has(name));
    if (!files.length) {
      return NextResponse.json({ error: "No new studies were produced. These files may already be in your local library." }, { status: 409 });
    }

    const studies: unknown[] = [];
    for (const name of files.slice(0, MAX_VIDEOS_PER_BATCH)) {
      const studyText = await readFile(path.join(studyRoot, name), "utf8");
      if (Buffer.byteLength(studyText, "utf8") > MAX_STUDY_BYTES) {
        return NextResponse.json({ error: "A study result is unexpectedly large; try a smaller batch." }, { status: 502 });
      }
      try {
        studies.push(JSON.parse(studyText) as unknown);
      } catch {
        return NextResponse.json({ error: "reel-watcher returned an unreadable study file." }, { status: 502 });
      }
    }

    return NextResponse.json({ studies }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Reel study setup failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not prepare the temporary reel study." }, { status: 500 });
  } finally {
    await rm(temporaryRoot, { recursive: true, force: true }).catch((error: unknown) => {
      console.error("Could not remove temporary reel study files:", error instanceof Error ? error.message : error);
    });
  }
}
