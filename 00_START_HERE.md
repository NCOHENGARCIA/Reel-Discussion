# Signalroom — start here

Signalroom is a local interface for [reel-watcher](https://github.com/jakeb144/reel-watcher).
It analyzes video files you provide on an Apple Silicon Mac.

1. Follow [README.md](README.md) to install `uv` and `ffmpeg`, clone
   reel-watcher into `tools/reel-watcher`, and run `uv sync`.
2. Run `npm install`, then `npm run dev`.
3. Open [http://localhost:3000](http://localhost:3000), select MP4, MOV, or M4V
   video files, and start a local study.

No YouTube API key, Apify account, social-platform login, or per-run API fee is
required. The first analysis downloads local AI models; allow several GB of
disk space. The reel-study endpoint is disabled in production.

For a GitHub Pages presentation, publish the repository's `docs/` folder. That
static companion imports the JSON exported by the local app; it cannot run
video analysis itself. See [DEPLOYMENT.md](DEPLOYMENT.md).
