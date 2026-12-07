# Deployment

Signalroom has two intentionally separate modes:

- The Next.js app runs locally and can invoke reel-watcher for video analysis
  and Agent-Reach for optional Instagram post discovery. Neither is a hosted
  service; follow [README.md](README.md) to install and run the local app.
- The static site in `docs/` can be published on GitHub Pages. It imports the
  JSON studies produced by the local app and stores them in the current
  browser's IndexedDB. Pages cannot run the reel-watcher CLI or analyze videos.

## GitHub Pages

1. Push the project to a GitHub repository.
2. In **Settings → Pages**, choose **Deploy from a branch**.
3. Select the publishing branch and the **`/docs`** folder, then save.
4. Open the URL GitHub Pages displays after deployment completes.

The published site is self-contained and makes no external API calls. Imported
studies are browser-local, so each visitor has a separate library. Export the
library JSON to back it up or move it to another browser.

The previous YouTube discovery and snapshot setup is no longer part of the
Signalroom workflow. If you previously deployed the Supabase YouTube snapshot
function, disable its scheduled job and remove its API credentials separately
in Supabase and Google Cloud; changing this local project cannot revoke or
remove resources already deployed.
