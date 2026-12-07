import { LocalVideoWorkspace } from "@/components/local-video-workspace";

export default function HomePage() {
  return (
    <main>
      <div className="shell">
        <header className="topbar">
          <a className="brand" href="/" aria-label="Signalroom home"><span className="brand-star">✳</span>signalroom</a>
          <nav className="topnav" aria-label="Primary navigation">
            <a href="#how-it-works">Method</a>
            <a className="topnav-pill" href="#research">Open workspace <span aria-hidden="true">↘</span></a>
          </nav>
        </header>
        <section className="hero">
          <div className="hero-lead">
            <p className="kicker">A FIELD GUIDE FOR SHORT-FORM VIDEO</p>
            <h1>Learn from the cut. Keep your own <em>voice.</em></h1>
          </div>
          <div className="hero-aside">
            <p className="hero-index">INDEPENDENT RESEARCH / 01</p>
            <p className="copy">Study videos you choose, then look closer at the hooks, structure, edits, and calls to action. Signalroom keeps reel-watcher analysis on your Mac, so your research starts with your own files—not a feed or a paid API.</p>
            <a className="hero-cta" href="#research"><span>Open your workspace</span><span aria-hidden="true">↘</span></a>
          </div>
        </section>
        <div className="truth-bar" role="note"><span className="truth-mark" aria-hidden="true">●</span><span><strong>LOCAL FILES ONLY / NO SOCIAL API</strong> Provide videos you have the right to analyze. OCR, transcription, and visual analysis run locally on Apple Silicon; model files download once during setup.</span></div>
        <LocalVideoWorkspace />
        <section id="how-it-works" className="method-grid">
          <div className="method-heading"><p className="kicker">THE METHOD / 02</p><h2>Look closely.<br />Make it your own.</h2></div>
          <div className="method-notes">
            <article className="feature"><span className="number">01 — START WITH A FILE</span><h3>Choose what you have permission to study.</h3><p>Signalroom does not download videos or access social-platform accounts. Bring an MP4, MOV, or M4V file and run the analysis on your Mac.</p></article>
            <article className="feature"><span className="number">02 — KEEP YOUR JUDGMENT</span><h3>Patterns are prompts, not formulas.</h3><p>Use notes on hooks, pacing, language, and editing to sharpen your creative judgment. Automated analysis can be wrong and cannot prove what caused a video’s performance.</p></article>
          </div>
        </section>
        <footer className="footer"><p>Signalroom is a local research interface for <a href="https://github.com/jakeb144/reel-watcher" target="_blank" rel="noreferrer">reel-watcher</a>.</p><p><a href="/terms">Terms</a> · <a href="/privacy">Privacy</a></p></footer>
      </div>
    </main>
  );
}
