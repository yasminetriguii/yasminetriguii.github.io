# Development log

All work was done on 30 December 2026. The first version was drafted before the first commit, so the opening commits group that draft by part. Everything after "Add browser and accessibility tests" is a change made in this repository, in the order it happened.

## 1. Idea and look

Each project here answers one question with a measured number. Asking the visitor to guess first gives a reason to read the result. A button shows every result at once for anyone in a hurry, and results are plain text when JavaScript is off.

Yellow, white and black come from yellow mathematics textbooks. Red is kept for failing states. Archivo is used wide for headings and STIX Two Text, a typeface made for scientific publishing, for reading.

The opening figure is the model from the Separatrix project, solved in the browser from wherever the visitor clicks.

## 2. Problems solved in the draft

| Problem | Cause | Change |
|---|---|---|
| Racks sat half a rack away from the gaps left for columns | The schedule gives each rack's lower left corner and the drawing used it as the centre | Offset by half a rack, checked against the original drawing |
| Figure script failed on matplotlib 3.11 | Stream lines now come back whole and no longer as single steps | Script accepts both forms |
| The surge chart gave its answer away | The slider ran to 60 seconds and the chart stopped at 10 | Both now run to 30 |
| Recovering paths stopped short of the resting point | Drawing ended as soon as recovery was certain | The path now continues to rest |
| Some charts came before their question on phones | Desktop column order carried over | Reordered below 960 pixels |
| Chart labels were too small on phones | SVG text shrinks with the figure | Larger label sizes on narrow screens |

## 3. First test run

82 of 83 tests passed. The link check failed because the resume download did not exist in the repository. The PDF is now printed from the resume page by `scripts/make_resume_pdf.js`, so the two always say the same thing.

## 4. Performance

Lighthouse, mobile settings, run in a Codespace:

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Home | 98 | 100 | 100 | 100 |
| Limited-angle CT | 97 | 100 | 100 | 100 |
| Separatrix | 99 | 100 | 100 | 100 |

It reported scan images larger than small screens need. Smaller versions cut them from 252 KB to 111 KB there.

## 5. First deployment

The first workflow run passed, deployed the site and repeated the tests on the live address. Every external link answered, apart from LinkedIn, which refuses automated requests and was checked by hand.

Looking at the live site in a browser turned up things that the tests could not:

- On a laptop the rack drawing filled the screen before its question appeared, and it moved out of sight after a guess. The question now comes first, with the drawing directly below it.
- On a phone the cable count wrapped with a stray indent.
- The headline almost touched the opening figure.

The run also gave two warnings. The action versions were out of date. The Pages build action could not use the versions in `Gemfile.lock`, so the workflow now builds with the same locked gems as the Codespace. Those gems are cached inside the project folder, so `vendor` is excluded from the site.
