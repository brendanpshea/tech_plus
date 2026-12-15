# Computing Concepts

**Open lecture slides and readings for an introductory computing course, aligned to
CompTIA Tech+ (FC0-U71).** By Brendan Shea, PhD.

**Read the course:** <https://brendanpshea.github.io/tech_plus/>

The course covers all six Tech+ domains (IT concepts and terminology, infrastructure,
applications and software, software development, data and databases, and security), plus
the history, philosophy, ethics, and careers behind the technology. It's written for
students with no technical background.

## What's here

Every lecture is written once, in [Quarto](https://quarto.org), and published two ways:

| Version | File | For |
|---|---|---|
| **Slides** | `lectures/NN-<id>.html` | Class. Reveal.js slides; answers and steps appear on click. |
| **Reading** | `lectures/NN-<id>.notes.html` | Study and review. The same content as a web page, with extra detail, *Show answer* toggles, a table of contents, and references. |

The site also has a [labs, games, and calculators page](https://brendanpshea.github.io/tech_plus/calculators.html)
that collects every in-lecture lab (hands-on widgets students click through, such as sorting a
device's parts or loading a battery backup), game (replayable, scored, and different on every
play; see [`docs/games.md`](docs/games.md), which also covers the practice problems that give each
student their own numbers), and calculator (number systems, storage units,
download times, and more, each showing its work step by step).

## Repository layout

| Path | Contents |
|---|---|
| `index.qmd` | The course home page. Its lecture list is built from `curriculum/outline.yml` |
| `lectures/` | One `.qmd` per lecture; start new ones from `_template.qmd`. `plans/` holds each lecture's plan |
| `curriculum/` | The course outline mapped to the Tech+ objectives, acronyms, and sourced data for diagrams |
| `diagrams/` | Python scripts that draw the course diagrams into `images/diagrams/` |
| `images/` | Illustrations, photos (each with a `.yml` credit file), and the image style guide |
| `theme/` | Slide and reading styles, the home page style, citation style, the calculator code, the labs (`theme/labs/`), and the games (`theme/games/`) |
| `filters/` | Quarto Lua filters: course conventions (`codex.lua`), the reading-page nav bar, and the home page's lecture list |
| `tests/` | Tests for the calculators', labs', and games' logic: `node --test tests/*.test.js` |
| `tools/` | Checks and helpers, e.g. `python tools/check_outline.py` |
| `refs.bib` | Bibliography (Chicago author-date) |

## Building

Install [Quarto](https://quarto.org/docs/get-started/) (1.6 or later), then:

```bash
quarto render
```

The site is written to `_site/`. To preview while editing:

```bash
quarto preview
```

The diagrams are already rendered into `images/`, so building the site needs nothing but
Quarto. Re-run a script in `diagrams/` only when you change a diagram.

## Publishing

Every push to `main` runs `.github/workflows/publish.yml`, which renders the site and
publishes it to GitHub Pages. (In the repository's **Settings > Pages**, the source must be
set to **GitHub Actions**.) A new lecture appears on the home page automatically once its
`lectures/NN-<id>.qmd` file exists; lectures not yet written are listed as "coming soon".

## License

The course materials are licensed under the
[Creative Commons Attribution-NonCommercial 4.0 International License](https://creativecommons.org/licenses/by-nc/4.0/)
(CC BY-NC 4.0); see [LICENSE.md](LICENSE.md). You may share and adapt them for noncommercial
purposes with credit. Suggested attribution:

> *Computing Concepts* by Brendan Shea, PhD, licensed under CC BY-NC 4.0.
> https://brendanpshea.github.io/tech_plus/

Photos and other third-party material keep their own licenses, noted where they're used.

This course is independent and is not affiliated with, sponsored by, or endorsed by CompTIA.
CompTIA and Tech+ are trademarks of CompTIA, Inc. The exam objectives are not included in
this repository.
