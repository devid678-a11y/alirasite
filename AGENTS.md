# Project guidance

- Keep changes limited to the requested behavior; inspect the relevant code before editing.
- Preserve production data: never replace or delete `public/uploads/`, `src/data/*.json`, `.env*`, or database backups during deploys.
- For deploy changes, keep the active release intact until the new build passes its health check; verify the GitHub Actions run and live route before reporting success.
- Prefer small, direct fixes over new abstractions. Avoid repeating repository context already visible in nearby code or docs.
- Run only checks relevant to the changed files and report any check that could not be completed.

## Keep tool output small

- Search with `rg` and inspect only relevant files or focused line ranges; avoid dumping whole directories, large JSON files, or full logs.
- For long, bounded, noninteractive build, lint, test, and Git commands, use the local Token-Saver wrapper when available:
  `python "$env:USERPROFILE\.codex\tools\token-saver\scripts\wrap.py" '<original command>'`
- Keep the original command as one quoted argument. Do not wrap exact file reads/edits, interactive commands, redirections, or complex pipelines. Preserve exit status and follow failures with focused diagnostics.
- Token-Saver is opt-in in Codex and only compresses supported command output; it does not intercept every tool call.
