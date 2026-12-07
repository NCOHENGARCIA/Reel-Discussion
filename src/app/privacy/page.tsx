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
      <p>Signalroom does not send video to Apify, YouTube, Instagram, or an analysis API. The first local setup downloads AI model files; subsequent analysis runs locally. No social-platform login is used.</p>
      <h2>Your choices</h2>
      <p>Only select files you are entitled to analyze. Results may include transcripts and automated interpretations; verify them against the original. Remove the local output folder when you no longer want to retain study results.</p>
      <h2>Third-party tools</h2>
      <p>Signalroom wraps the separate reel-watcher project. Its hardware requirements, model sources, and privacy details are documented in the <a href="https://github.com/jakeb144/reel-watcher" target="_blank" rel="noreferrer">upstream repository</a>.</p>
      <p><a href="/">Back to research</a></p>
    </article>
  </div></main>;
}
