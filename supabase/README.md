# Legacy Supabase schema

The current Signalroom app is local-first and does not use Supabase. The
migration in `migrations/` is retained as historical material for installations
of the previous YouTube-tracking version; it is not required for reel-watcher.

If you deployed the previous `snapshot-youtube` Edge Function or scheduled
collector, disable the schedule and remove its function and secrets in your
Supabase project. Removing local source files does not change remote resources.
