export default function TermsPage() {
  return <main><div className="shell">
    <header className="topbar"><a className="brand" href="/"><span className="brand-star">✦</span>signalroom</a><nav className="topnav"><a href="/">Research</a></nav></header>
    <article style={{ maxWidth: 780, padding: "72px 0", lineHeight: 1.65 }}>
      <p className="kicker">TERMS — TEMPLATE FOR LAUNCH</p>
      <h1 style={{ fontSize: "clamp(40px, 6vw, 64px)", letterSpacing: "-.07em", margin: 0 }}>Terms of use</h1>
      <p><strong>Before public launch:</strong> have these terms reviewed for your business and jurisdiction. This template is not legal advice.</p>
      <h2>Research, not a guarantee</h2>
      <p>Signalroom and reel-watcher provide automated research estimates, not verified facts or a guarantee of reach, streams, sales, audience fit, or marketing outcomes. Model-generated interpretations may be inaccurate and should be checked against the original video.</p>
      <h2>Use sources respectfully</h2>
      <p>Only analyze video files you are entitled to use. Do not present another creator’s work as your own, use the tool to harass or target creators, or redistribute media or analysis in ways that violate creators’ rights or platform rules.</p>
      <p>Instagram discovery is optional, experimental, and powered by <a href="https://github.com/Panniantong/Agent-Reach" target="_blank" rel="noreferrer">Agent-Reach</a>, a separate third-party tool. Use it only to access posts you are permitted to view, and follow Instagram's and Agent-Reach's terms and usage limits. Signalroom does not download Instagram videos.</p>
      <h2>Local-only software</h2>
      <p>The Signalroom integrations are intended for local development and are disabled in production. You are responsible for reviewing the upstream tools’ hardware, privacy, and usage requirements.</p>
      <p><a href="/privacy">Privacy</a> · <a href="https://github.com/jakeb144/reel-watcher" target="_blank" rel="noreferrer">reel-watcher</a></p>
    </article>
  </div></main>;
}
