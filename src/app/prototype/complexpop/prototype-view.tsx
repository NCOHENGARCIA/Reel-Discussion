"use client";

// Three layouts for a Complex Pop source-to-study example, switchable via ?variant=A|B|C.

import { useEffect, useState } from "react";
import styles from "./prototype.module.css";

const profileUrl = "https://www.instagram.com/complexpop/";
const reelUrl = "https://www.instagram.com/complexpop/reel/DgqWDv4I58K/";
const postCaption = "New Yorkers we have the anime for you!";
const variantOptions = [
  { key: "A", name: "Source dossier" },
  { key: "B", name: "Workflow board" },
  { key: "C", name: "Editorial notes" },
] as const;

type Variant = typeof variantOptions[number]["key"];

function isVariant(value: string | null): value is Variant {
  return value === "A" || value === "B" || value === "C";
}

function SourceLinks() {
  return <div className={styles.links}>
    <a href={profileUrl} target="_blank" rel="noopener noreferrer">Open @complexpop profile ↗</a>
    <a href={reelUrl} target="_blank" rel="noopener noreferrer">Open selected Reel ↗</a>
  </div>;
}

function PendingCell({ label, value, note, available = false }: {
  label: string;
  value: string;
  note: string;
  available?: boolean;
}) {
  return <div className={styles.pendingCell}>
    <div className={styles.cellHead}>
      <span>{label}</span>
      <b className={available ? styles.available : styles.pending}>{available ? "SOURCE TEXT" : "AWAITING VIDEO"}</b>
    </div>
    <strong>{value}</strong>
    <p>{note}</p>
  </div>;
}

function VariantA() {
  return <section className={styles.dossierLayout} aria-label="Source dossier layout">
    <aside className={styles.profilePanel} id="profile">
      <p className={styles.sectionIndex}>PUBLIC PROFILE / 01</p>
      <div className={styles.monogram} aria-hidden="true">CP</div>
      <h2>Complex Pop</h2>
      <a className={styles.handle} href={profileUrl} target="_blank" rel="noopener noreferrer">@complexpop ↗</a>
      <p className={styles.bio}>“Never not watching.”</p>
      <div className={styles.profileStats}>
        <div><strong>651K</strong><span>followers*</span></div>
        <div><strong>1,363</strong><span>following*</span></div>
      </div>
      <p className={styles.finePrint}>*Public profile snapshot checked Dec 7, 2026. Counts can change.</p>
      <SourceLinks />
    </aside>

    <div className={styles.dossierMain}>
      <article className={styles.sourcePanel}>
        <div className={styles.panelTopline}>
          <p className={styles.sectionIndex}>SELECTED REEL / 02</p>
          <span className={styles.sourceBadge}>SOURCE METADATA</span>
        </div>
        <div className={styles.reelDisplay}>
          <div className={styles.reelPoster} aria-label="No Reel media is embedded">
            <span>COMPLEX<br />POP</span>
            <small>MEDIA NOT COPIED</small>
          </div>
          <div className={styles.reelDetails}>
            <p className={styles.dateLabel}>DECEMBER 07, 2026 · REEL</p>
            <blockquote>“{postCaption}”</blockquote>
            <p>This caption is visible on the public post page. The Reel itself has not been downloaded or analyzed.</p>
            <SourceLinks />
          </div>
        </div>
      </article>

      <article className={styles.analysisPanel}>
        <div className={styles.panelTopline}>
          <div><p className={styles.sectionIndex}>LOCAL VIDEO STUDY / 03</p><h2>What the finished study adds</h2></div>
          <span className={styles.pendingBadge}>WAITING FOR AN AUTHORIZED VIDEO FILE</span>
        </div>
        <div className={styles.analysisGrid}>
          <PendingCell label="Caption hook" value={postCaption} note="Observed in post text; not a spoken-hook transcript." available />
          <PendingCell label="Spoken hook + transcript" value="Not measured yet" note="Reel-watcher needs the local video file to inspect audio." />
          <PendingCell label="On-screen text + visual notes" value="Not measured yet" note="No frames have been analyzed or copied from Instagram." />
          <PendingCell label="Structure + timestamps" value="Not measured yet" note="Beats and cut timing appear after local analysis." />
        </div>
        <div className={styles.panelFooter}>
          <p>After a local study, Signalroom shows its findings here and makes the JSON available for your Pages library.</p>
          <a className={styles.primaryLink} href="/#research">Open local video workspace <span aria-hidden="true">↗</span></a>
        </div>
      </article>
    </div>
  </section>;
}

function VariantB() {
  return <section className={styles.workflowLayout} aria-label="Workflow board layout">
    <div className={styles.workflowIntro}>
      <p className={styles.sectionIndex}>FROM PROFILE TO FIELD NOTES</p>
      <h2>One source.<br />A clear next step.</h2>
      <p>This layout makes the boundary between public Instagram metadata and local video analysis explicit.</p>
    </div>
    <ol className={styles.steps}>
      <li className={styles.stepDone}><span>01</span><strong>Find source</strong><small>Public post details available</small></li>
      <li className={styles.stepCurrent}><span>02</span><strong>Provide video</strong><small>Needs your authorized file</small></li>
      <li><span>03</span><strong>Analyze locally</strong><small>Reel-watcher on this Mac</small></li>
      <li><span>04</span><strong>Export study</strong><small>Import JSON into Pages</small></li>
    </ol>
    <div className={styles.workflowCards}>
      <article className={styles.workflowSource}>
        <p className={styles.sectionIndex}>SOURCE FOUND / COMPLEX POP</p>
        <h3>@complexpop</h3>
        <p className={styles.sourceCaption}>“{postCaption}”</p>
        <p className={styles.workflowMeta}>Reel · Dec 7, 2026 · Public profile snapshot: 651K followers</p>
        <SourceLinks />
      </article>
      <article className={styles.workflowNext}>
        <p className={styles.sectionIndex}>NEXT / YOUR TURN</p>
        <h3>Bring a video file you’re allowed to study.</h3>
        <p>Agent-Reach gives Signalroom a post reference and caption. It does not download the Reel. Choose the file yourself, then the local study can produce a transcript, hook notes, structure beats, and JSON.</p>
        <a className={styles.primaryLink} href="/#research">Choose a local video <span aria-hidden="true">↗</span></a>
      </article>
    </div>
    <div className={styles.outputPreview}>
      <div className={styles.outputTitle}><p className={styles.sectionIndex}>STUDY OUTPUT / PREVIEW</p><span>NO ANALYSIS FABRICATED</span></div>
      <div className={styles.outputLine}><span>Caption hook</span><strong>{postCaption}</strong><em>Available from post text</em></div>
      <div className={styles.outputLine}><span>Transcript</span><strong>Waiting for video</strong><em>Local file required</em></div>
      <div className={styles.outputLine}><span>Visual beat timeline</span><strong>Waiting for video</strong><em>Local file required</em></div>
      <button className={styles.disabledButton} type="button" disabled>Download study JSON · available after analysis</button>
    </div>
  </section>;
}

function VariantC() {
  return <section className={styles.editorialLayout} aria-label="Editorial field notes layout">
    <div className={styles.editorialLead}>
      <p className={styles.sectionIndex}>FIELD NOTE / COMPLEX POP / 01</p>
      <p className={styles.editorialCaption}>“{postCaption}”</p>
      <p className={styles.editorialAttribution}>Public caption · @complexpop · Reel posted Dec 7, 2026</p>
      <SourceLinks />
    </div>
    <aside className={styles.evidenceLedger}>
      <p className={styles.sectionIndex}>EVIDENCE LEDGER</p>
      <div><span>PROFILE</span><strong>Complex Pop</strong><small>Public profile snapshot</small></div>
      <div><span>FOLLOWERS</span><strong>651K*</strong><small>*Count changes over time</small></div>
      <div><span>CAPTION</span><strong>Observed</strong><small>Text on the public Reel page</small></div>
      <div><span>VIDEO</span><strong>Not supplied</strong><small>No download or frame analysis</small></div>
      <div><span>TRANSCRIPT</span><strong>Not available</strong><small>Audio not inspected</small></div>
    </aside>
    <div className={styles.editorialNotes}>
      <article>
        <span className={styles.noteNumber}>A / WHAT WE CAN SAY</span>
        <h3>The caption is the only hook evidence so far.</h3>
        <p>The wording addresses a local audience (“New Yorkers”) and promises an anime recommendation. That is a reading of the caption, not a claim about the Reel’s spoken opening or edit.</p>
      </article>
      <article>
        <span className={styles.noteNumber}>B / WHAT A REAL STUDY ADDS</span>
        <h3>Use the video to verify the craft.</h3>
        <p>With a video file you have permission to analyze, the local study can add the spoken hook, on-screen text, transcript, timed structure beats, and visual observations.</p>
      </article>
      <article className={styles.editorialExport}>
        <span className={styles.noteNumber}>C / TAKE IT TO PAGES</span>
        <h3>Export JSON after analysis.</h3>
        <p>The Pages library stores imported study JSON in this browser. It cannot run Agent-Reach or reel-watcher itself.</p>
        <a className={styles.primaryLink} href="/#research">Continue in local Signalroom <span aria-hidden="true">↗</span></a>
      </article>
    </div>
  </section>;
}

function PrototypeSwitcher({ current, onChange }: { current: Variant; onChange: (variant: Variant) => void }) {
  if (process.env.NODE_ENV === "production") return null;
  const index = variantOptions.findIndex((option) => option.key === current);
  const previous = variantOptions[(index + variantOptions.length - 1) % variantOptions.length];
  const next = variantOptions[(index + 1) % variantOptions.length];
  const active = variantOptions[index];

  return <nav className={styles.switcher} aria-label="Prototype layout switcher">
    <button type="button" aria-label="Previous layout" onClick={() => onChange(previous.key)}>←</button>
    <span><b>{active.key}</b> · {active.name}</span>
    <button type="button" aria-label="Next layout" onClick={() => onChange(next.key)}>→</button>
  </nav>;
}

export default function ComplexPopPrototypePage() {
  const [variant, setVariant] = useState<Variant>("A");

  useEffect(() => {
    const readVariant = () => {
      const value = new URLSearchParams(window.location.search).get("variant");
      if (isVariant(value)) setVariant(value);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable='true']")) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const index = variantOptions.findIndex((option) => option.key === variant);
      const offset = event.key === "ArrowRight" ? 1 : -1;
      changeVariant(variantOptions[(index + offset + variantOptions.length) % variantOptions.length].key);
    };
    readVariant();
    window.addEventListener("popstate", readVariant);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("popstate", readVariant);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [variant]);

  function changeVariant(value: Variant) {
    setVariant(value);
    const url = new URL(window.location.href);
    url.searchParams.set("variant", value);
    window.history.replaceState({}, "", url);
  }

  return <main className={styles.page}>
    <div className={styles.shell}>
      <header className={styles.topbar}>
        <a className={styles.brand} href="/">✳ signalroom</a>
        <nav aria-label="Example navigation">
          <span>EXAMPLE / INSTAGRAM → STUDY</span>
          <a href="/#research">Local workspace ↗</a>
        </nav>
      </header>
      <section className={styles.hero}>
        <div>
          <p className={styles.kicker}>SOURCE-TO-STUDY WALKTHROUGH / DEMO</p>
          <h1>From a post<br />to a <em>field note.</em></h1>
        </div>
        <p className={styles.heroCopy}>A concrete example using Complex Pop’s public profile and one public Reel, to show what Signalroom can and cannot return before a video file is supplied.</p>
      </section>
      <aside className={styles.disclosure} role="note">
        <strong>PUBLIC SOURCE DETAILS · VIDEO ANALYSIS NOT RUN</strong>
        <span>Profile text, follower count, date, and caption were visible on Instagram on Dec 7, 2026. No login, media download, transcript, or frame analysis was used. Video-derived fields below are intentionally marked pending.</span>
      </aside>
      {variant === "A" ? <VariantA /> : variant === "B" ? <VariantB /> : <VariantC />}
      <footer className={styles.footer}>
        <span>EXAMPLE DATA / @complexpop / CHECKED DEC 07, 2026</span>
        <a href={profileUrl} target="_blank" rel="noopener noreferrer">Source profile ↗</a>
      </footer>
    </div>
    <PrototypeSwitcher current={variant} onChange={changeVariant} />
  </main>;
}
