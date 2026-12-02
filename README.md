# Project page: Mixture of Policies (BEHAVIOR-1K 2026)

A static project page for the Ambarella technical report. It needs no build step: plain HTML, CSS and JS, with
no external dependencies.

## Preview locally

```bash
cd githubio-page
python3 -m http.server 8000   # then open http://localhost:8000
```

Opening `index.html` directly also works. The data is loaded from `static/data/data.js`, not fetched.

## Deploy to amba-b1k2026.github.io

Copy the contents of this folder (including `.nojekyll`) to the root of the `amba-b1k2026/amba-b1k2026.github.io`
repository and push to the default branch. The total size is about 64 MB, and the largest file is under 5 MB.

## Before publishing

Search `index.html` for `TODO`:
- the **Code** button, once the code repository is public.

## Layout

```
index.html
static/css/style.css
static/js/main.js                 ladder, routing bar, RSI table, galleries, 100-task explorer
static/data/data.js               window.TASKS (per-task routing + 1,000 per-rollout outcomes), window.GALLERY
static/data/{tasks,gallery}.json  same data as JSON
static/images/                    report figures (rendered from the report's vector PDFs), overview.svg, vm_arch.svg
static/videos/v_*.mp4             6 curated rollouts (from the slides)
static/videos/g_*.mp4             18 successful + 3 failed submitted rollouts, sped up 4–20x
```

Sources: `tech-report/b1k2026-amba/` (text, figures, tables),
`git-release/final_solution/` (per-task routing and per-rollout metrics),
`official-submission/HF-upload*/behavior-1k-2026-videos/` (rollout videos), and
`tech-report/slides/media/` (curated clips).
