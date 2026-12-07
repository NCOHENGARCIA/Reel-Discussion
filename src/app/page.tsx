import { LocalVideoWorkspace } from "@/components/local-video-workspace";
import { InstagramDiscoveryWorkspace } from "@/components/instagram-discovery-workspace";

export default function HomePage() {
  return (
    <main>
      <div className="shell">
        <header className="topbar">
          <a className="brand" href="/" aria-label="Signalroom home"><span className="brand-star">✳</span>signalroom</a>
          <nav className="topnav" aria-label="Primary navigation">
            <a href="#instagram-discovery">Instagram</a>
            <a className="topnav-pill" href="#research">Analyze video <span aria-hidden="true">↘</span></a>
          </nav>
        </header>
        <section className="hero">
          <div className="hero-lead">
            <p className="kicker">A FIELD GUIDE FOR SHORT-FORM VIDEO</p>
            <h1>Learn from the cut. Keep your own <em>voice.</em></h1>
          </div>
          <div className="hero-aside">
            <p className="hero-index">INDEPENDENT RESEARCH / 01</p>
            <p className="copy">Use Agent-Reach on this Mac to request recent Instagram posts, then study a video file you have permission to use. Reel-watcher analysis runs locally—Signalroom never downloads reels or sends video to an analysis API.</p>
            <a className="hero-cta" href="#instagram-discovery"><span>Find a source</span><span aria-hidden="true">↘</span></a>
          </div>
        </section>
        <div className="truth-bar" role="note"><span className="truth-mark" aria-hidden="true">●</span><span><strong>INSTAGRAM LOOKUP / LOCAL VIDEO ANALYSIS</strong> Agent-Reach sends your username query to Instagram and returns post references; it does not fetch video. Provide a video you have the right to analyze. OCR, transcription, and visual analysis run locally on Apple Silicon.</span></div>
        <InstagramDiscoveryWorkspace />
        <LocalVideoWorkspace />
        <section id="how-it-works" className="method-grid">
          <div className="method-heading"><p className="kicker">THE METHOD / 02</p><h2>Look closely.<br />Make it your own.</h2></div>
          <div className="method-notes">
            <article className="feature"><span className="number">01 — FIND A SOURCE, BRING A FILE</span><h3>Choose what you have permission to study.</h3><p>Use Agent-Reach to find recent Instagram posts, then bring an authorized MP4, MOV, or M4V file. Signalroom does not download reels or video from a URL.</p></article>
            <article className="feature"><span className="number">02 — KEEP YOUR JUDGMENT</span><h3>Patterns are prompts, not formulas.</h3><p>Use notes on hooks, pacing, language, and editing to sharpen your creative judgment. Automated analysis can be wrong and cannot prove what caused a video’s performance.</p></article>
          </div>
        </section>
        <footer className="footer"><p>Signalroom pairs <a href="https://github.com/Panniantong/Agent-Reach" target="_blank" rel="noreferrer">Agent-Reach</a> discovery with local <a href="https://github.com/jakeb144/reel-watcher" target="_blank" rel="noreferrer">reel-watcher</a> analysis.</p><p><a href="/terms">Terms</a> · <a href="/privacy">Privacy</a></p></footer>
      </div>
    </main>
  );
}
