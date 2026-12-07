"use client";

import { useState, type FormEvent } from "react";

type InstagramPost = {
  url: string;
  title?: string;
  author?: string;
  date?: string;
  text?: string;
};

export function InstagramDiscoveryWorkspace() {
  const [handle, setHandle] = useState("");
  const [limit, setLimit] = useState(10);
  const [confirmUse, setConfirmUse] = useState(false);
  const [searchedHandle, setSearchedHandle] = useState("");
  const [posts, setPosts] = useState<InstagramPost[]>([]);
  const [working, setWorking] = useState(false);
  const [openingLogin, setOpeningLogin] = useState(false);
  const [loginMessage, setLoginMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function openLoginWindow() {
    setOpeningLogin(true);
    setError(null);
    setLoginMessage(null);
    try {
      const response = await fetch("/api/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", confirmLogin: true }),
      });
      const payload = await response.json() as { message?: string; error?: string };
      if (!response.ok || !payload.message) throw new Error(payload.error ?? "Could not open Agent-Reach's login window.");
      setLoginMessage(payload.message);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not open Agent-Reach's login window.");
    } finally {
      setOpeningLogin(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!confirmUse) return;
    setWorking(true);
    setError(null);
    setPosts([]);
    try {
      const response = await fetch("/api/instagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ handle, limit, confirmUse }),
      });
      const payload = await response.json() as { handle?: string; posts?: InstagramPost[]; error?: string };
      if (!response.ok || !payload.posts) throw new Error(payload.error ?? "Could not retrieve Instagram posts.");
      setSearchedHandle(payload.handle ?? handle.replace(/^@/, "").trim());
      setPosts(payload.posts);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not retrieve Instagram posts.");
    } finally {
      setWorking(false);
    }
  }

  return <section id="instagram-discovery" className="workspace instagram-workspace" aria-label="Instagram post discovery">
    <div className="local-study-zone">
      <div className="local-study-intro">
        <p className="kicker">SOURCE FINDER / AGENT-REACH</p>
        <h2>Find the post. Study the craft.</h2>
        <p>Look up recent Instagram posts by a creator handle. Agent-Reach returns post references and text only; it does not download reels or analyze video.</p>
      </div>
      <div className="instagram-login-setup">
        <div><span className="number">FIRST USE / MANUAL SIGN-IN</span><p>Open Agent-Reach's separate browser and sign in there. Signalroom never sees your Instagram password.</p></div>
        <button className="button light" type="button" onClick={openLoginWindow} disabled={openingLogin}>{openingLogin ? "Opening browser…" : "Open Instagram login"}</button>
      </div>
      <form className="instagram-form" onSubmit={submit}>
        <div className="instagram-controls">
          <label className="instagram-handle-field">
            <span className="field-label">Instagram username</span>
            <input
              className="field"
              type="text"
              name="handle"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={31}
              placeholder="@creator"
              value={handle}
              onChange={(event) => setHandle(event.target.value)}
              required
            />
          </label>
          <label>
            <span className="field-label">Recent posts</span>
            <select className="field" value={limit} onChange={(event) => setLimit(Number(event.target.value))}>
              <option value={5}>5 posts</option>
              <option value={10}>10 posts</option>
            </select>
          </label>
          <button className="button dark instagram-submit" disabled={!handle.trim() || !confirmUse || working}>
            {working ? "Looking up posts…" : "Find recent posts"}
          </button>
        </div>
        <p className="subtle">Instagram discovery is experimental and runs through the Agent-Reach CLI on this Mac. Sign in manually before the first search; otherwise, Agent-Reach may try to copy Instagram-only cookies from a connected local browser into its own browser.</p>
        <label className="permission-check"><input type="checkbox" checked={confirmUse} onChange={(event) => setConfirmUse(event.target.checked)} /><span>I have completed manual sign-in in Agent-Reach's browser, understand this request contacts Instagram, and will only research posts I am permitted to access.</span></label>
      </form>
      {loginMessage ? <div className="local-study-status" role="status">{loginMessage}</div> : null}
      {working ? <div className="local-study-status" role="status">Agent-Reach is checking Instagram for recent posts. This can take a little while.</div> : null}
      {error ? <div className="error local-study-error" role="alert">{error}</div> : null}
      {posts.length > 0 ? <section className="instagram-results" aria-live="polite">
        <div className="panel-heading">
          <div><h2>Recent posts from @{searchedHandle}</h2><p className="subtle">{posts.length} post{posts.length === 1 ? "" : "s"} found. To analyze video, use an original or authorized video file in the local study workspace below.</p></div>
        </div>
        <div className="instagram-post-list">
          {posts.map((post, index) => <article className="instagram-post" key={post.url}>
            <div className="instagram-post-copy">
              <span className="number">POST {String(index + 1).padStart(2, "0")}{post.date ? ` · ${post.date}` : ""}</span>
              <h3>{post.title || `Instagram post from @${post.author || searchedHandle}`}</h3>
              {post.text ? <p>{post.text}</p> : null}
              {post.author ? <p className="subtle">By @{post.author}</p> : null}
            </div>
            <a className="link-button" href={post.url} target="_blank" rel="noopener noreferrer">Open post ↗</a>
          </article>)}
        </div>
      </section> : null}
      {searchedHandle && !posts.length && !working && !error ? <div className="empty library-empty"><div><strong>No recent posts were returned.</strong><br />Check the username and Agent-Reach's Instagram setup, then try again.</div></div> : null}
    </div>
  </section>;
}
