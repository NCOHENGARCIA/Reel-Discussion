# Signalroom

Signalroom is a local video-research workspace for independent musicians,
powered by [reel-watcher](https://github.com/jakeb144/reel-watcher). Provide
video files you have permission to analyze, then inspect their hooks,
transcripts, structure, editing choices, and calls to action.

The repository also includes a static GitHub Pages library in [`docs/`](docs/).
It imports and stores JSON studies in the current browser; it cannot run the
local reel-watcher video analysis.

The optional Instagram source finder uses [Agent-Reach](https://github.com/Panniantong/Agent-Reach)
to retrieve recent post references for one username at a time. It does not
download video. Video analysis uses reel-watcher's `--local` mode: your
uploaded video is temporarily processed on this Mac, while OCR, transcription,
and analysis run locally on Apple Silicon. Study JSON and the index are saved
on this Mac.

## Run locally

Requirements: Apple Silicon Mac, [Homebrew](https://brew.sh/), and
[uv](https://docs.astral.sh/uv/).

1. Install the local tool and its system dependencies:

   ```bash
   brew install ffmpeg uv
   git clone https://github.com/jakeb144/reel-watcher.git tools/reel-watcher
   cd tools/reel-watcher
   uv sync
   cd ../..
   ```

2. Optionally create `.env.local` in the Signalroom project root to set the
   upstream tool and output paths:

   ```dotenv
   REEL_WATCHER_DIR=tools/reel-watcher
   REEL_WATCHER_OUT_DIR=signalroom-data/reel-watcher
   ```

   Both paths default to these values if omitted. `REEL_WATCHER_CONTEXT` is
   optional and can describe your creative goals, for example
   `independent musician studying short-form promotion`.

3. Install and start Signalroom:

   ```bash
   npm install
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000), choose MP4, MOV, or
   M4V files, confirm you have permission to study them, and start the batch.
   The interface accepts up to 10 videos and 250 MB total per batch.

No API token or per-run fetch charge is needed. The first run downloads local
AI models (roughly 6 GB on Macs under 32 GB RAM, or about 20 GB on Macs with 32
GB or more); allow several minutes per video. The tool and interface are
intended for local development on Apple Silicon and are disabled in production.

To present the output format without installing reel-watcher, open
**Show complete demo report** in the local video workspace. It uses the
fictional `DEMO-001` study from `docs/example-study.json`; none of its findings
come from your selected file or Complex Pop. Use **Download demo JSON** to
import the sample into the GitHub Pages library.

## Optional Instagram discovery

Install Agent-Reach from its official GitHub release, then configure its
Instagram channel:

```bash
uv tool install https://github.com/Panniantong/Agent-Reach/releases/latest/download/agent-reach.zip
agent-reach add instagram
agent-reach login instagram
```

The login command opens Agent-Reach's browser; sign in there yourself. Do this
before the first Instagram search: otherwise Agent-Reach may automatically
copy Instagram-only cookies from a connected local browser into its own
browser. Signalroom never reads browser cookies or asks for or receives your
Instagram password. Do not use Agent-Reach's `--import-existing` option unless
you specifically intend to copy a local Instagram session.

Restart Signalroom after installation. If Agent-Reach is installed outside
`~/.local/bin` and is not on the app's `PATH`, set `AGENT_REACH_BIN` in
`.env.local` to the full path of the executable. The local interface lets you
enter one username and requests at most 10 recent posts. Agent-Reach is
experimental for Instagram, and Instagram may limit or change access at any
time.

Post references and text are returned to the local Signalroom page only; they
are not saved to the study library. Agent-Reach does not provide reel video
files. To analyze a post, use an original or otherwise authorized video file
in the local video workspace. The static GitHub Pages library does not use
Agent-Reach.

## Publish the GitHub Pages library

The `docs/` folder is a separate, static companion site. GitHub Pages cannot run
the reel-watcher CLI, so use the local app above to analyze videos, download
the study JSON, then import that JSON into the Pages library. The static site
can browse, search, remove, and export imported studies; it never uploads video
or sends study data to an API.

To publish it, push this project to GitHub, then open the repository's
**Settings → Pages**. Select **Deploy from a branch**, choose your publishing
branch, set the folder to **`/docs`**, and save. GitHub will show the published
URL in the Pages settings when deployment finishes.

The Pages library uses IndexedDB in the visitor's browser. Imported studies
remain in that browser and are not shared with other visitors. Export the
library JSON before clearing browser data or switching browsers.

## Data and privacy

- Signalroom does not retrieve videos from URLs. You select local files.
- The optional Agent-Reach integration sends a username query from this Mac
  to Instagram and receives post references and text. Sign in manually
  through Agent-Reach before the first search to prevent its automatic
  local-session reuse behavior. Review Agent-Reach's behavior and policies
  before using it.
- The server uses a temporary copy during analysis and removes it when the run
  finishes.
- reel-watcher study JSON and its index are retained locally under
  `signalroom-data/reel-watcher`. This folder is git-ignored; remove it when you
  want to delete the saved studies.
- Analysis does not send video to an external API. Local AI model files are
  downloaded during setup/first use.

Use only files you are entitled to analyze. Respect creators' rights and do
not redistribute their videos or present their work as your own. Automated
analysis is an estimate, not a verified fact or performance guarantee.

## Upstream tool

Signalroom wraps the [reel-watcher CLI](https://github.com/jakeb144/reel-watcher)
and uses its local-file mode and JSON study output. Hardware support, models,
and upstream usage details are documented in that repository's README.

[Agent-Reach](https://github.com/Panniantong/Agent-Reach) can discover some
Instagram users and recent posts, but it does not download reels for this
local-analysis workflow. It is an optional dependency.
