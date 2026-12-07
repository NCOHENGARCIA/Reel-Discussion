"use client";

import { useEffect, useState, type FormEvent } from "react";
import demoStudyJson from "../../docs/example-study.json";

type Study = {
  code?: string;
  url?: string;
  kind?: string;
  collections?: string[];
  post?: {
    caption?: string;
    author?: string;
    likes?: number;
    views?: number;
    comments?: number;
    post_date?: string;
    duration_s?: number;
  };
  analysis?: {
    hook?: { spoken?: string; on_screen?: string; visual?: string; type?: string };
    format?: string;
    why_it_works?: string;
    structure_beats?: Array<{ t?: number; beat?: string; what?: string }>;
    shot_types?: string[];
    graphics_motion?: string;
    setting?: string;
    cta?: { spoken?: string; on_screen?: string; comment_word?: string; link_or_follow?: string };
    takeaway?: { relevant?: boolean; area?: string; insight?: string; action?: string };
  };
  facts?: { duration_s?: number; cuts?: number; cuts_per_10s?: number; broll_share_est?: number };
  giveaway?: { offered?: boolean; keyword?: string; what_they_get?: string; channel?: string };
  transcript?: { language?: string; text?: string; words?: Array<{ w?: string; s?: number; e?: number }> };
  hook_frame_text?: string[];
  comment_words_detected?: string[];
  music_sfx?: { music?: string; sfx?: string };
  frames?: Array<{
    t?: number;
    shot_type?: string;
    visual?: {
      on_screen_text?: string;
      graphic_type?: string;
      what_it_shows?: string;
      editing_technique?: string[];
      worth_studying?: { worth?: boolean; why?: string };
    };
  }>;
};

const presentationDemo = demoStudyJson satisfies Study;

function present(value: string | undefined): string {
  return value?.trim() || "Not detected";
}

function timestamp(seconds: number | undefined): string {
  if (typeof seconds !== "number" || !Number.isFinite(seconds)) return "";
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function safeInstagramUrl(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && ["instagram.com", "www.instagram.com"].includes(url.hostname) ? url.href : null;
  } catch {
    return null;
  }
}

function StudyCard({ study, index, isDemo = false }: { study: Study; index: number; isDemo?: boolean }) {
  const analysis = study.analysis;
  const beats = analysis?.structure_beats ?? [];
  const sourceUrl = safeInstagramUrl(study.url);
  const title = study.post?.caption?.trim() || `Video study ${study.code ?? index + 1}`;
  const metrics: { label: string; value: string }[] = [];
  const duration = study.facts?.duration_s ?? study.post?.duration_s;
  if (typeof duration === "number") metrics.push({ label: "DURATION", value: `${Math.round(duration)} sec` });
  if (typeof study.facts?.cuts === "number") metrics.push({ label: "CUTS", value: String(study.facts.cuts) });
  if (typeof study.facts?.cuts_per_10s === "number") metrics.push({ label: "CUTS / 10 SEC", value: study.facts.cuts_per_10s.toFixed(1) });
  if (typeof study.facts?.broll_share_est === "number") metrics.push({ label: "B-ROLL ESTIMATE", value: `${Math.round(study.facts.broll_share_est * 100)}%` });

  return <article className="study-result">
    {isDemo ? <div className="demo-disclaimer" role="note">
      <strong>FICTIONAL PRESENTATION DEMO · NOT A REAL VIDEO ANALYSIS</strong>
      <p>This sample creator, transcript, visuals, timestamps, and measurements are invented. They are not from Complex Pop or the selected file.</p>
    </div> : null}
    <div className="study-result-heading">
      <div>
        <span className="number">VIDEO STUDY {String(index + 1).padStart(2, "0")}</span>
        <h3>{title}</h3>
        <p className="study-meta">{study.post?.author ? `@${study.post.author}` : "Creator not detected"}{study.post?.post_date ? ` · ${study.post.post_date}` : ""}{study.facts?.duration_s ? ` · ${Math.round(study.facts.duration_s)} sec` : ""}</p>
      </div>
      {sourceUrl ? <a className="link-button" href={sourceUrl} target="_blank" rel="noopener noreferrer">Open original reel ↗</a> : null}
    </div>
    {metrics.length ? <div className="study-metrics" aria-label="Video measurements">
      {metrics.map((metric) => <div key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}
    </div> : null}
    {!analysis ? <p>Study metadata was saved, but no structured analysis was returned.</p> : <>
      <div className="study-grid">
        <article className="study-field study-hook"><span className="study-label">OPENING HOOK · {present(analysis.hook?.type)}</span><strong>Spoken</strong><p>{present(analysis.hook?.spoken)}</p><strong>On screen</strong><p>{present(analysis.hook?.on_screen)}</p><strong>Visual</strong><p>{present(analysis.hook?.visual)}</p></article>
        <article className="study-field"><span className="study-label">WHY IT MAY HOLD ATTENTION</span><p>{present(analysis.why_it_works)}</p><span className="study-label">OBSERVED FORM</span><p>{present(analysis.format)}{analysis.shot_types?.length ? ` · ${analysis.shot_types.join(", ")}` : ""}{analysis.setting ? ` · ${analysis.setting}` : ""}</p><p>{present(analysis.graphics_motion)}</p>{study.music_sfx ? <p>Audio: {present(study.music_sfx.music)}{study.music_sfx.sfx ? ` · ${study.music_sfx.sfx}` : ""}</p> : null}</article>
        <article className="study-field"><span className="study-label">ENDING & CALL TO ACTION</span><strong>Spoken</strong><p>{present(analysis.cta?.spoken)}</p><strong>On screen</strong><p>{present(analysis.cta?.on_screen)}</p>{analysis.cta?.comment_word ? <p>Comment word: <b>{analysis.cta.comment_word}</b></p> : null}{analysis.cta?.link_or_follow ? <p>{analysis.cta.link_or_follow}</p> : null}</article>
        <article className="study-field"><span className="study-label">STRUCTURE BEATS</span>{beats.length ? <ol className="beat-list">{beats.map((beat, beatIndex) => <li key={`${beat.t ?? beatIndex}-${beat.beat ?? "beat"}`}><time>{timestamp(beat.t)}</time><div><strong>{present(beat.beat)}</strong><p>{present(beat.what)}</p></div></li>)}</ol> : <p>No structure beats detected.</p>}</article>
        <article className="study-field"><span className="study-label">TAKEAWAY FOR YOUR RESEARCH</span><p>{present(analysis.takeaway?.insight)}</p>{analysis.takeaway?.action ? <p><strong>Possible thing to test:</strong> {analysis.takeaway.action}</p> : null}<p className="subtle">Use as a prompt for your own creative judgment, not as a formula.</p></article>
        <article className="study-field"><span className="study-label">GIVEAWAY / CTA ASSET</span>{study.giveaway?.offered ? <><p><strong>{study.giveaway.keyword || "Offer detected"}</strong> · {present(study.giveaway.channel)}</p><p>{present(study.giveaway.what_they_get)}</p></> : <p>No giveaway detected.</p>}{study.comment_words_detected?.length ? <p>Detected words: {study.comment_words_detected.join(", ")}</p> : null}</article>
      </div>
      {study.hook_frame_text?.length ? <details className="study-transcript" open={isDemo}><summary>Text detected in opening frames</summary><ul>{study.hook_frame_text.map((line, lineIndex) => <li key={`${lineIndex}-${line}`}>{line}</li>)}</ul></details> : null}
      {study.frames?.length ? <details className="study-transcript" open={isDemo}><summary>Frame-by-frame visual notes · {study.frames.length} frames</summary><div className="frame-notes">{study.frames.map((frame, frameIndex) => <article key={`${frame.t ?? frameIndex}-${frameIndex}`}><time>{timestamp(frame.t)}</time><div><strong>{present(frame.shot_type)}</strong><p>{present(frame.visual?.what_it_shows)}</p>{frame.visual?.on_screen_text ? <p>Text: “{frame.visual.on_screen_text}”</p> : null}{frame.visual?.editing_technique?.length ? <p>Editing: {frame.visual.editing_technique.join(", ")}</p> : null}{frame.visual?.worth_studying?.why ? <p>Study note: {frame.visual.worth_studying.why}</p> : null}</div></article>)}</div></details> : null}
      {study.transcript?.text ? <details className="study-transcript" open={isDemo}><summary>Transcript{study.transcript.language ? ` · ${study.transcript.language}` : ""}</summary><p>{study.transcript.text}</p>{study.transcript.words?.length ? <details className="word-timing"><summary>Show word timings · {study.transcript.words.length} words</summary><div>{study.transcript.words.slice(0, 500).map((word, wordIndex) => <span key={`${word.s ?? wordIndex}-${wordIndex}`}><time>{timestamp(word.s)}</time> {word.w} </span>)}</div></details> : null}</details> : null}
    </>}
    <p className="study-caveat">{isDemo ? "This fictional report demonstrates the output format only; it is not evidence about any real creator or video." : "Automated transcript and visual-analysis estimates can be wrong. Check quotes, timestamps, and interpretations against the original. This study describes one reel; it does not show what caused its performance."}</p>
  </article>;
}

export function LocalVideoWorkspace() {
  const [files, setFiles] = useState<File[]>([]);
  const [confirmRights, setConfirmRights] = useState(false);
  const [studies, setStudies] = useState<Study[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;

    async function loadLibrary() {
      try {
        const response = await fetch("/api/reel-study", { cache: "no-store" });
        const payload = await response.json() as { studies?: Study[]; error?: string };
        if (!response.ok || !payload.studies) throw new Error(payload.error ?? "Could not load the local video library.");
        setStudies(payload.studies);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Could not load the local video library.");
      } finally {
        setLoadingLibrary(false);
      }
    }
    void loadLibrary();
  }, []);

  if (process.env.NODE_ENV === "production") {
    return <section id="research" className="workspace" aria-label="Local video research">
      <div className="local-study-zone"><div className="empty"><div><strong>Local Mac setup required.</strong><br />The reel-watcher workflow is available only in local development on Apple Silicon.</div></div></div>
    </section>;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!files.length || !confirmRights) return;
    setWorking(true);
    setError(null);
    try {
      const form = new FormData();
      for (const file of files) form.append("videos", file);
      form.set("confirmRights", "true");
      const response = await fetch("/api/reel-study", { method: "POST", body: form });
      const payload = await response.json() as { studies?: Study[]; error?: string };
      if (!response.ok || !payload.studies) throw new Error(payload.error ?? "Could not study those videos.");
      const newStudies = payload.studies;
      const newCodes = new Set(newStudies.flatMap((study) => study.code ? [study.code] : []));
      setStudies((current) => [...newStudies, ...current.filter((saved) => !saved.code || !newCodes.has(saved.code))].slice(0, 10));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not study those reels.");
    } finally {
      setWorking(false);
    }
  }

  function downloadJson(value: unknown, fileName: string) {
    const url = URL.createObjectURL(new Blob([JSON.stringify(value, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadStudies() {
    downloadJson(studies, "signalroom-reel-studies.json");
  }

  return <section id="research" className="workspace" aria-label="Local video research workspace">
    <div className="local-study-zone">
      <div className="local-study-intro">
        <p className="kicker">YOUR WORKSPACE / 01</p>
        <h2>Start with the source.</h2>
        <p>Choose video files you have permission to analyze. Signalroom passes them to reel-watcher's local mode; it does not fetch social-media URLs or send video to an analysis API.</p>
      </div>
      <div className="presentation-demo">
        <div>
          <p className="number">PRESENTATION MODE / FICTIONAL SAMPLE</p>
          <h3>Need a complete report right now?</h3>
          <p>Open a finished example without installing reel-watcher. It uses fictional data and does not analyze your selected video or any Instagram Reel.</p>
        </div>
        <div className="presentation-actions">
          <button className="button dark" type="button" aria-expanded={showDemo} aria-controls="presentation-demo-report" onClick={() => setShowDemo((current) => !current)}>
            {showDemo ? "Hide demo report" : "Show complete demo report"}
          </button>
          <button className="track-button" type="button" onClick={() => downloadJson(presentationDemo, "signalroom-fictional-demo-study.json")}>Download demo JSON</button>
        </div>
      </div>
      {showDemo ? <section id="presentation-demo-report" className="presentation-report" aria-label="Fictional presentation demo report">
        <div className="presentation-report-heading">
          <div><p className="number">COMPLETE SAMPLE / DEMO-001</p><h3>Behind-the-song reveal</h3></div>
          <p>Every creator, transcript, visual note, timestamp, and measurement in this report is fictional.</p>
        </div>
        <StudyCard study={presentationDemo} index={0} isDemo />
      </section> : null}
      <form className="local-study-form" onSubmit={submit}>
        <label className="field-label" htmlFor="local-study-files">Video files</label>
        <div className="local-study-controls">
          <input id="local-study-files" className="field file-field" type="file" multiple accept="video/mp4,video/quicktime,.mp4,.mov,.m4v" onChange={(event) => {
            const selectedFiles = Array.from(event.target.files ?? []);
            setFiles(selectedFiles);
            setConfirmRights(false);
            setError(selectedFiles.length > 10
              ? "Choose no more than 10 videos per batch."
              : selectedFiles.reduce((total, file) => total + file.size, 0) > 250 * 1024 * 1024
                ? "Choose videos totaling less than 250 MB."
                : null);
          }} />
        </div>
        <p className="subtle">MP4, MOV, or M4V · up to 10 files and 250 MB total. No external API calls or per-run service charges. First run downloads local AI models.</p>
        {files.length ? <p className="subtle" aria-live="polite">{files.length} video{files.length === 1 ? "" : "s"} selected: {files.map((file) => file.name).join(", ")}</p> : null}
        <label className="permission-check"><input type="checkbox" checked={confirmRights} onChange={(event) => setConfirmRights(event.target.checked)} /><span>I have permission to analyze these video files. I understand the files are temporarily processed on this Mac.</span></label>
        <button className="button dark" disabled={!files.length || !confirmRights || working || Boolean(error)}>{working ? "Studying videos locally…" : "Build my video studies"}</button>
      </form>
      {working ? <div className="local-study-status" role="status">reel-watcher is analyzing your files locally. The first run may download several GB of models and take a while. Keep this tab open.</div> : null}
      {error ? <div className="error local-study-error" role="alert">{error}{error.includes("reel-watcher is not installed") ? <p>Use the presentation demo above for a complete fictional sample, or follow the local setup instructions to enable real analysis.</p> : null}</div> : null}
      {loadingLibrary ? <div className="local-study-status" role="status">Loading your local video library…</div> : null}
      {!loadingLibrary && studies.length === 0 && !working ? <div className="empty library-empty"><div><strong>Your video study library is empty.</strong><br />Choose a local video file to get started.</div></div> : null}
      {studies.length ? <section className="batch-results" aria-live="polite">
        <div className="panel-heading"><div><h2>Your video study library</h2><p className="subtle">Showing the {studies.length === 10 ? "10 most recent saved studies" : `${studies.length} saved ${studies.length === 1 ? "study" : "studies"}`}. Results remain on this Mac in <code>signalroom-data/reel-watcher</code>.</p></div><button className="track-button" type="button" onClick={downloadStudies}>Download visible JSON</button></div>
        {studies.map((study, index) => <StudyCard key={study.code ?? index} study={study} index={index} />)}
      </section> : null}
    </div>
  </section>;
}
