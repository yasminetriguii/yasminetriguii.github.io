# yasminetriguii.github.io

Source of [yasminetriguii.github.io](https://yasminetriguii.github.io), the portfolio of Yasmine Trigui.

The site is written as a small publication. The front page opens with a short essay and seven covers, one for each technical project, and every project states its result before giving the visitor something to try. The figures are drawn from the data in each project's repository.

## How it is built

Plain HTML, CSS and JavaScript modules, assembled by the version of Jekyll that GitHub Pages runs. There are no third-party scripts, trackers or front-end frameworks.

Every push to `main` runs the [workflow](.github/workflows/site.yml): build, test, deploy, then the same tests again on the live site. A failing test stops the deployment.

| Path | Contents |
|---|---|
| `index.html` | Home page |
| `_work/` | One Markdown file per case study |
| `_data/timeline.yml` | Experience, with dates |
| `_data/skills.yml`, `_data/refs.yml` | Skills index and the places it points to |
| `resume/index.html` | Résumé page, also the source of the PDF |
| `_layouts/`, `_includes/` | Page templates and shared parts |
| `_includes/figures/` | Generated SVG figures |
| `_includes/math/`, `data/equations.json` | Equations as MathML, and their LaTeX source |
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

## Common edits

All of these can be done in GitHub's web editor.

- **Add a job or role:** copy an entry in `_data/timeline.yml`. `from` and `to` are percentages of the axis, which runs from January 2024 to April 2030.
- **Add a skill:** add it to `_data/skills.yml` with the keys of the places it was used.
- **Edit a case study:** change its file in `_work/`.
- **Change an equation:** edit `data/equations.json` and run `npm run math`.
- **Refresh the social previews:** run `npm run build && npm run share`.
- **Update the résumé:** edit `resume/index.html`, then run `npm run build && npm run resume` in a Codespace to print the PDF again.

## Colour

The page is white. Each project has its own field of colour, defined once in `assets/css/site.css` under "Fields" and used by its cover, its figures and its article. The covers are standalone SVG files, so `scripts/make_figures.py` repeats those colours.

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

Code is under the MIT License. Text and résumé are not licensed for reuse. Schibsted Grotesk, Source Serif 4 and STIX Two Math are under the SIL Open Font License, included in `assets/fonts/`. CT images derive from the [Helsinki Tomography Challenge 2022 dataset](https://doi.org/10.5281/zenodo.8041800), CC BY 4.0.
