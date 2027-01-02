# Project guidance

- Keep changes limited to the requested behavior; inspect the relevant code before editing.
- Preserve production data: never replace or delete `public/uploads/`, `src/data/*.json`, `.env*`, or database backups during deploys.
- For deploy changes, keep the active release intact until the new build passes its health check; verify the GitHub Actions run and live route before reporting success.
- Prefer small, direct fixes over new abstractions. Avoid repeating repository context already visible in nearby code or docs.
- Run only checks relevant to the changed files and report any check that could not be completed.
