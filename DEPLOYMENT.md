# Deployment Guide (GitHub Pages)

This site builds to a pure static directory (`dist/`) with zero backend, database, or paid API requirements.

## Option A — Root User Site (`https://bakhomounir.github.io/`)

1. Create or open the GitHub repository named **`BakhoMounir.github.io`** (matching your GitHub username).
2. Initialize git locally (if not already initialized), commit the project including `package-lock.json`, and push to `main`:
   ```bash
   git init
   git branch -M main
   git add .
   git commit -m "Initial production release of personal academic website"
   git remote add origin https://github.com/BakhoMounir/BakhoMounir.github.io.git
   git push -u origin main
   ```
3. In GitHub: **Settings → Pages → Build and deployment → Source**, select **GitHub Actions**.
4. The workflow `.github/workflows/deploy.yml` runs automatically on push to `main`, executes `npm run check && npm run test && npm run build`, and deploys `dist/` to `https://bakhomounir.github.io/`.

## Option B — Repository Subpath Deployment (e.g., `https://bakhomounir.github.io/personal-website/`)

All internal links, assets, PDF downloads, and search index paths use centralized `BASE_PATH` resolution (`src/utils/url.ts` + `astro.config.mjs`).

1. Push the repository to `https://github.com/BakhoMounir/<repo-name>`.
2. In GitHub: **Settings → Secrets and variables → Actions → Variables**, add:
   - `SITE_URL`: `https://bakhomounir.github.io`
   - `BASE_PATH`: `/<repo-name>`
3. In **Settings → Pages**, set Source to **GitHub Actions** and trigger the **Deploy to GitHub Pages** workflow.

## Local Production Preview

```bash
npm ci
npm run build
npm run preview
```

Then open `http://localhost:4321/` in your browser.
