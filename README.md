# vccorg.github.io

Keel's site moved to https://keel-agents.github.io/ (repository keel-agents/keel-agents.github.io).
Every page here only redirects to the same page there, so old links keep working.
The site's source and history now live in that repository.

`site/` holds the redirect pages: one per old page, plus `404.html`, which sends any
other path to the same path on the new address. `.github/workflows/deploy.yml`
publishes `site/` to GitHub Pages on every push to main, with no build step, so the
Pages source stays "GitHub Actions".
