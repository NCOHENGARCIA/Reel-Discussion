export default function PrivacyPage() {
  return <main><div className="shell">
    <header className="topbar"><a className="brand" href="/"><span className="brand-star">✦</span>signalroom</a><nav className="topnav"><a href="/">Research</a></nav></header>
    <article style={{ maxWidth: 780, padding: "72px 0", lineHeight: 1.65 }}>
      <p className="kicker">PRIVACY NOTICE — TEMPLATE FOR LAUNCH</p>
      <h1 style={{ fontSize: "clamp(40px, 6vw, 64px)", letterSpacing: "-.07em", margin: 0 }}>Privacy</h1>
      <p><strong>Before public launch:</strong> have this notice reviewed for your location and business model. It is a transparent product template, not legal advice.</p>
      <h2>Local video processing</h2>
      <p>Signalroom is intended to run locally in development on Apple Silicon. When you select videos, the browser uploads them to the local Signalroom server, which passes temporary copies to reel-watcher for analysis. Temporary input files are deleted after the run. Study JSON and the index are retained locally under <code>signalroom-data/reel-watcher</code>; no remote database or account is used.</p>
      <h2>External services</h2>
      <p>Video analysis runs locally and Signalroom does not send video to Instagram or an analysis API. The optional Instagram discovery feature passes a username to the Agent-Reach CLI on this Mac and displays the returned post references and text. Agent-Reach may automatically copy Instagram-only cookies from a connected local browser into its own browser unless you first sign in manually there. Signalroom does not read browser cookies, request your password, or store Instagram credentials. Review Agent-Reach's documentation and behavior before using it.</p>
      <h2>Your choices</h2>
      <p>Only select files you are entitled to analyze. Results may include transcripts and automated interpretations; verify them against the original. Remove the local output folder when you no longer want to retain study results.</p>
      <h2>Third-party tools</h2>
      <p>Signalroom wraps the separate <a href="https://github.com/jakeb144/reel-watcher" target="_blank" rel="noreferrer">reel-watcher</a> and optional <a href="https://github.com/Panniantong/Agent-Reach" target="_blank" rel="noreferrer">Agent-Reach</a> projects. Their privacy, usage, and technical details are documented in their respective repositories.</p>
      <p><a href="/">Back to research</a></p>
    </article>
  </div></main>;
}
