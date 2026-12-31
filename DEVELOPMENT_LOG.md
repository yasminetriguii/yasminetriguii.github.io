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

## 6. Redesign

The first version filled the opening screen with yellow and a queueing model. It was hard to tell whose site it was or what the projects had found. The redesign was drafted first, then committed here in stages on the `redesign` branch and tested through a pull request.

| Decision | Reason |
|---|---|
| Off-white, charcoal and one burgundy | In a figure, burgundy always marks the part that matters |
| Introduction beside a contents list of findings | The results are readable before anything is clicked |
| Queueing model moved into the Separatrix project | It explains that project and distracted from everything else |
| Result first, guess second | A visitor who never plays still learns what was found |
| Equations as MathML, generated from LaTeX by `npm run math` | No script is needed to read them |
| Incoming position drawn with a dashed outline | It should not look like completed work |

Problems found while drafting:

- All eight preview images came out identical, because the browser reused one cached page. Each card now has its own file name.
- Greek letters fell back to another typeface. The font files only held Latin characters, so a small Greek file was added.
- The example paths in the queueing figure started outside the part now shown. They were moved.
- In one question the heading was squeezed into a single narrow column.

In the Codespace, 111 checks passed and 9 were skipped because they apply to one screen size only. Lighthouse, mobile settings:

| Page | Performance | Accessibility | Best practices | SEO |
|---|---|---|---|---|
| Home | 97 | 100 | 100 | 100 |
| Limited-angle CT | 99 | 100 | 100 | 100 |
| Separatrix | 100 | 100 | 100 | 100 |
| Résumé | 100 | 100 | 100 | 100 |

## 7. A new look and a rewrite

The off-white pages and book typeface of the redesign read like a textbook, and much of the writing was résumé facts in sentence form. Both were replaced, on the `publication` branch.

| Decision | Reason |
|---|---|
| White page, near-black ink, and a separate field of colour for each project | Contrast and variety, with each colour tied to its subject: black for X-ray images, copper for the cold plate |
| Headlines in Schibsted Grotesk, reading text in Source Serif 4 | A news typeface over a screen serif is closer to a current publication than to a journal |
| Seven covers on the front page | They replace the contents list and its hover preview |
| Case studies written as articles with their own headings | The reasoning is easier to follow than under fixed labels such as Approach and Validation |
| Opening paragraph about the work, with qualifications further down | The first screen should give a reason to keep reading |

Figures no longer hold any colours of their own. They read them from the field they stand on, so the same chart works on the home page and at the top of an article.

Problems found:

- Tabular numerals in Schibsted Grotesk left wide gaps around commas and decimal points. They were switched off.
- The degree sign broke on one preview image, because the card had no character set.
- Two articles have fewer headings than the test expected. The test now asks for at least five.
- The outline of the room was cut off at the foot of one cover, so the cover version leaves it out.

In the Codespace, 113 checks passed and 7 were skipped because they apply to one screen size only. Lighthouse, mobile settings, gave performance scores of 98 for the home page, 99 for the CT article, and 100 for Separatrix and the résumé. Accessibility, best practices and SEO were 100 on all four.

## 8. Blue, and Residuals

White pages with one accent per project still looked like a template with the colours changed. This round, on the `one-ink` branch, gives the site one colour that does the work everywhere, and adds a section for essays.

| Decision | Reason |
|---|---|
| Everything printed in one blue ink at four strengths, with no black or grey | The colour is then the structure of the site and not decoration on it |
| Orange for the one thing to look at, usually a failure, a flag or a limit | A second colour is useful when it is rare |
| Headings in Anybody, a typeface with variable width | The name can fill the screen, and long titles can narrow without shrinking |
| The queueing model runs behind the introduction | The opening paragraph describes it, so the visitor can try the claim while reading it |
| CT images shown as white on cobalt | An X-ray image is one channel of brightness, so any ink can print it |
| Counts drawn as one dot for each thing counted | 1,351 profiles with 68 flagged, more than 3,600 projects, 3,349 young people |
| Essays called Residuals | In statistics, the residual is the part a model did not explain, which is what they are about |
| Each role labelled as employment, research, education, volunteering or incoming | The reader should not have to infer it from the wording |

**Logos.** Most of these organizations do not allow their logo to be used without written permission, and federal symbols are reserved for the government. Only the Technovation logo is shown, unaltered, because its brand guide addresses mentors. `_data/logos.yml` records what each of the others needs.

**Essays.** Every number comes from a project's repository or a cited source. Subjects without public material were left out.

Problems found:

- Long code lines scrolled sideways inside their box and could not be reached from the keyboard. They now wrap.
- One wide image was allowed to exceed the page at tablet width, because a rule for wide figures also matched the image inside them.
- A table in one essay had an empty heading cell.
- On a phone the name broke in the middle of a word.
- Sky blue links on cobalt were just under the contrast limit. Links there are white.
- The first test for essay links listed the essays by hand, so publishing one would have failed the deployment. The tests now read the folder.
- The Markdown converter gives footnotes two roles that the accessibility checker rejects. The essay layout removes them.

In the Codespace, 185 checks passed and 7 were skipped because they apply to one screen size only. Lighthouse, mobile settings, gave performance scores of 100 for the home page, 100 for Residuals, 100 for the first essay and 99 for the CT article. Accessibility, best practices and SEO were 100 on all four.

On the live site one test clicked a figure before its script had arrived, and passed on its second try. The tests now wait for the network to settle.

On a wide window the last letter of the name was cut off. The section hides its overflow, so the test for sideways scrolling could not see it. The name is now sized from the space between the margins, and a test measures it at seven widths.

## 9. Restraint

The blue version was loud. The headings were stretched, whole screens were cobalt, and the home page opened with a paragraph about cloud outages where an introduction should have been. This round, on the `restraint` branch, replaced the stylesheet and the structure of the home page.

Four openings were drawn with real content before any page was changed:

| Direction | Verdict |
|---|---|
| Geist and Source Serif 4 on white, with a figure standing free on the page | Chosen. The figure and the name carry the screen without any ground behind them |
| Manrope and Source Serif 4, figure in a pale box | Close, but the box made the figure look like an inserted picture |
| IBM Plex Sans and Newsreader, figure on ink blue | Strong, though half the screen was dark again |
| Instrument Sans with the name in Newsreader | Elegant, and closer to a fashion magazine than to technical work |

| Decision | Reason |
|---|---|
| The opening figure is a CT reconstruction from one of the projects | It shows the common thread, an answer drawn from incomplete data, and it is a real result |
| Five organizations and roles directly under the introduction | A visitor learns where the work was done before scrolling |
| Experiments moved from the home page to the top of each project page | The home page went from about 25,000 pixels tall to under 10,000, and each experiment now sits beside its explanation |
| Job descriptions shortened, the longest from about 600 words to 200 | The details are in the résumé and the case studies |
| Rust used only in figures | It always means something failed, was flagged or was lost |
| Five new diagrams in the essays and case studies | The retry loop, the spacing of 8-bit numbers, a log line taken apart, disagreement between doctor and model, and the clipped scan |

Sentences in the essays that described feelings no source supported were taken out.

Problems found while drafting:

- Diagonal lines in the opening figure ran under its caption. Each ray now stops at the ring.
- The scan comparison collapsed to a few pixels, because its box took its width from an image that has none of its own.
- Several captions still named colours from two designs ago.

In the Codespace, 188 checks passed and 7 were skipped because they apply to one screen size only. Lighthouse, mobile settings, gave 100 for performance, accessibility, best practices and SEO on the home page, Residuals, the first essay and the CT project.

## 10. Somewhere to explore

The site presented seven projects well, and gave nobody a reason to come back. This round, on the `explore` branch, turned it into a publication, a laboratory and a map, with the professional pages kept and moved to one address.

| Decision | Reason |
|---|---|
| Every essay rewritten, and three added | The old ones explained a project. Each now starts from something that would interest a person who has never heard of the project: an outage at Amazon, a stock index that lost half its value to rounding, a physicist asked to X-ray a mountain |
| Residuals has its own front page, headline face and mark | It should be readable as a publication by itself. The mark is a real residual plot, of what physicians predicted against what happened |
| Models kept apart from drawing in `assets/js/lab/` | The mathematics can be tested in Node without a page |
| Each experiment states what is simulated and what was measured | A simulation that looks good is easily mistaken for a result |
| Problem and experiment of the week chosen from the date | Nothing has to be published on a schedule, and nothing pretends to have been |
| The notebook holds only dated work | An empty month will show as an empty month |
| Bookmarks and progress stay in the browser | No accounts, no server and nothing to protect |
| Professional material moved to `/profile/` | The front page serves the curious and the profile serves the evaluators. Old links such as `/#phac` are redirected |

A new count was made for the first essay. Of 7,472 estimates by physicians in the SUPPORT data, 74% are multiples of ten, and 26 of the 157 patients given a 100% chance of living six months had died by then. The script is `scripts/essays/fifty.py`.

Problems found:

- The calibration slope in the forecaster experiment became "NaN" when confidence was turned all the way up. The fitting started from a guess that was too far away. It now starts from zero.
- The same forecaster was overconfident even when set to be honest, because it ignored what it didn't know about each patient. An honest forecast is now pulled towards one half by the right amount.
- The CT experiment first drew blurred grey holes, which contradicted the essay about clean edges. It was missing the term that pushes each pixel to solid or air.
- The hall started at 37,977 metres and not at the 42,460 in the report. The page is right, since it has already given each server its best place. The text now says so.
- A class called `work` was used both for project cards and for a number in the archive experiment, so the number inherited the layout of a card.
- On a phone, racks ten pixels wide could not be dragged. A tap now chooses one and a second tap sends it somewhere.
