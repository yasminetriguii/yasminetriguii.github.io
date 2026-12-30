# yasminetriguii.github.io

Source of [yasminetriguii.github.io](https://yasminetriguii.github.io), the portfolio of Yasmine Trigui.

The site is written as a small publication. The front page opens with a live queueing model and seven covers, one for each technical project, and every project states its result before giving the visitor something to try. Longer essays are collected in [Residuals](https://yasminetriguii.github.io/residuals/). The figures are drawn from the data in each project's repository.

## How it is built

Plain HTML, CSS and JavaScript modules, assembled by the version of Jekyll that GitHub Pages runs. There are no third-party scripts, trackers or front-end frameworks.

Every push to `main` runs the [workflow](.github/workflows/site.yml): build, test, deploy, then the same tests again on the live site. A failing test stops the deployment.

| Path | Contents |
|---|---|
| `index.html` | Home page |
| `_residuals/` | One Markdown file per essay |
| `_work/` | One Markdown file per case study |
| `_data/timeline.yml` | Experience, with dates |
| `_data/logos.yml` | Official logos and the permission each one needs |
| `_data/skills.yml`, `_data/refs.yml` | Skills index and the places it points to |
| `resume/index.html` | Résumé page, also the source of the PDF |
| `_layouts/`, `_includes/` | Page templates and shared parts |
| `_includes/figures/` | Generated SVG figures |
| `_includes/math/`, `data/equations.json` | Equations as MathML, and their LaTeX source |
| `_includes/fig/`, `assets/js/essays.js` | Figures inside the essays |
| `assets/js/hero.js` | Opening figure on the home page |
| `assets/js/phase.js` | Queueing model behind the Separatrix figure |
| `assets/js/questions.js` | Guesses, results and figure controls |
| `assets/js/nav.js` | Top bar, menu and current section |
| `scripts/make_figures.py`, `data/` | Figure generator and its input data |
| `tests/` | Playwright and axe tests |
| `DEVELOPMENT_LOG.md` | Decisions, bugs and fixes, in order |

## Running and testing it

In a Codespace on this repository:

```
bundle install && npm install
npx playwright install --with-deps chromium
npm run build && npm test
```

The tests cover three screen sizes. They check for console errors, broken links, sideways scrolling, accessibility violations found by axe, page weight, and every interaction on the home page.

## Publish an essay

1. On GitHub, open `_residuals/`, choose **Add file**, then **Create new file**. The file name becomes the address, so `my-next-essay.md` is published at `/residuals/my-next-essay/`.
2. Paste this at the top and fill it in. Keep the quotation marks.

```
---
title: "A title"
deck: "One or two sentences shown under the title and in lists."
summary: "A sentence of at least 50 characters for search engines."
date: 2027-01-15
order: 8
field: "cobalt"
project: "separatrix"
thumb: "/assets/img/plates/phase.svg"
topics: "Queueing theory"
---
```

3. Write the essay in Markdown underneath and commit to `main`. It joins the list, the feed and the sitemap when the workflow finishes.

`field` is the colour of the opening: `cobalt`, `night`, `sky` or `ice`. `order` sets its place in the list, lowest first. `project` is the key of a project in `_work/`; leave the line out if there isn't one. The word count and reading time are automatic.

| To add | Write |
|---|---|
| A section | `## Heading` |
| A reference | `[^1]` in the text, and `[^1]: Author, title, year.` at the end |
| Code | A block between lines of three backticks |
| A picture | Put the file in `assets/img/evidence/` and copy a `<figure>` from another essay |
| An equation | Add its LaTeX to `data/equations.json`, run `npm run math`, then `{% include math/name.html %}` |

Links shared on social media show the general preview image until `npm run build && npm run share` has been run in a Codespace. The tests pick up new essays by themselves.

## Common edits

All of these can be done in GitHub's web editor.

- **Add a job or role:** copy an entry in `_data/timeline.yml`. `from` and `to` are percentages of the axis, which runs from January 2024 to April 2030.
- **Add a skill:** add it to `_data/skills.yml` with the keys of the places it was used.
- **Edit a case study:** change its file in `_work/`.
- **Change an equation:** edit `data/equations.json` and run `npm run math`.
- **Refresh the social previews:** run `npm run build && npm run share`.
- **Update the résumé:** edit `resume/index.html`, then run `npm run build && npm run resume` in a Codespace to print the PDF again.

## Colour and type

Everything is printed in one ink, blue, at four strengths: cobalt `#1238e0`, night `#070d3a`, sky `#9cbdff` and ice `#e3ebff`, with white paper. There is no black or grey. The only other colour is orange, kept for the thing to look at, which is usually a failure, a flag or a limit. The fields are defined once in `assets/css/site.css`. The covers are standalone SVG files, so `scripts/make_figures.py` repeats those colours.

Headings use Anybody, a variable typeface that can change width. Labels use Schibsted Grotesk and reading text uses Source Serif 4.

## Logos

`_data/logos.yml` holds one entry per organization, with the permission each logo needs. Adding a file name to an entry shows the logo beside the matching role. Logos stay in their official colours on white.

## Figures

```
pip install numpy scipy matplotlib
python scripts/make_figures.py
```

| Figure | Data |
|---|---|
| Phase portrait, surge experiments | [separatrix](https://github.com/yasminetriguii/separatrix) |
| Rack layout | [gpu-hall-layout](https://github.com/yasminetriguii/gpu-hall-layout) |
| Calibration | [prognosis-judgment-spss](https://github.com/yasminetriguii/prognosis-judgment-spss) |
| Sum of 4,096 ones | Computed in the script, matching the simulation in [fp8-exact-dot](https://github.com/yasminetriguii/fp8-exact-dot) |

## Accessibility

Every interaction works from the keyboard, results are readable without JavaScript, and motion is switched off for visitors who ask for less of it.

## Licences

Code is under the MIT License. Text and résumé are not licensed for reuse. Anybody, Schibsted Grotesk, Source Serif 4 and STIX Two Math are under the SIL Open Font License, included in `assets/fonts/`. CT images derive from the [Helsinki Tomography Challenge 2022 dataset](https://doi.org/10.5281/zenodo.8041800), CC BY 4.0. The Technovation logo belongs to Technovation and is used unaltered under its brand guide.
