# AGENTS.md

> Agent-focused context for working on the **Red Circle Games** Jekyll blog.  
> For human-readable project info see [README.md](README.md).

---

## Project Overview

**Red Circle Games** ([redcirclegames.co.uk](https://redcirclegames.co.uk)) is a personal hobby blog built with **Jekyll 4.3** and hosted on **GitHub Pages**. It covers tabletop Role Playing Games (RPG) and Live Action Role Play (L(A)RP) — design musings, event write-ups, game mechanics, and technology in gaming.

- **Stack**: Ruby · Jekyll 4.3 · Bundler 2.5.23 · kramdown · jekyll-feed
- **Theme**: minima (customised via `_layouts/` and `_includes/`)
- **Branch**: `main` holds everything — posts, layouts, config, CI and agent config
- **Deploy**: the `Site` GitHub Actions workflow builds and deploys `main` to GitHub Pages

---

## Branch Strategy

There is one long-lived branch: **`main`**. Everything lives there, and every push to `main`
deploys the site.

- Work on a short-lived branch (`posts/<slug>`, `fix/<topic>`, `chore/<topic>`) and open a pull
  request into `main`
- The `Site` workflow must pass on the pull request before merging
- Branches are deleted automatically after merge

`gh-pages` is the old publishing branch. It is kept read-only for history and is no longer
deployed; do not target it.

---

## Setup Commands

```bash
# Install the pinned Bundler version
make bootstrap
# or manually:
gem install bundler -v 2.5.23 --no-document

# Install gems
bundle _2.5.23_ install
```

Ruby version is set via `RUBY_VERSION` in the `Gemfile`. Use the version already active in the environment unless changing it intentionally.

---

## Development Workflow

```bash
# Build the site to _site/
make build
# or: bundle _2.5.23_ exec jekyll build

# Serve locally with live reload (http://localhost:4000)
make serve
# or: bundle _2.5.23_ exec jekyll serve --livereload

# Remove generated artefacts
make clean
# removes: _site/ .jekyll-metadata

# Validate Makefile workflow (help + build)
make test
```

> Always prefix Jekyll and gem commands with `bundle exec` (or `bundle _2.5.23_ exec`) to use the locked gem versions.

---

## Writing Blog Posts

### File location and naming

- **Published posts** → `_posts/YYYY-MM-DD-slug-with-hyphens.md`
- **Draft posts** → `_drafts/slug-with-hyphens.md` (no date prefix; not published automatically)

### Required front matter

```yaml
---
layout: post
title: "Your Post Title"
description: "One or two sentence summary."
category: posts
tags: ["ttrpg", "game-design"]   # quoted, lowercase, hyphenated; see Tag vocabulary
image:
  feature:
  credit:
  creditlink:
comments: false
share: true
---
```

- `tags` must be lowercase and hyphenated (e.g. `game-design`, not `Game Design`)
- Pick tags from `_data/tags.yml`; only add a new tag there when a second post is likely to share it

### Tag vocabulary

Tags drive the [/tags/](https://redcirclegames.co.uk/tags/) page, which groups posts by
`slugify`-ed tag name. Spelling variants (`LARP`, `LaRP`, `larp`) collapse to the same anchor
and break the page, so every post must use the canonical spellings below.

Every post gets **one format tag**, then **one or more subject tags**, plus any
system/setting or series tag that applies. Aim for 3–8 tags.

The allowed tags, grouped by kind, are listed in **[`_data/tags.yml`](_data/tags.yml)**. That file is the
single source of truth, and `scripts/check_posts.rb` rejects any tag not in it. To add a tag, add it
to the right group in the same pull request as the post that uses it.

Canonical spellings to use instead of common variants:

- `ttrpg` — not `rpg`, `RPG`, `TTRPG`, `TTPRG`
- `larp` — not `LRP`, `LARP`, `LaRP`, `l(a)rp` (keep L(A)RP in prose; parentheses make poor anchors)
- `dungeons-and-dragons` — not `dnd`, `DnD`, `D&D`, `5e`, `dungeonsanddragons`
- `game-mastering` — not `GM`, `DM`, `GameMaster`
- `ai` — not `AI`, `LLM`, `agents`, `ai-tools`, `bots`
- `adventure-design` — not `scenario-design`, `campaign-design`
- `self-publishing` — not `publishing`, `crowdfunding`
- `horror` — not `gothic-horror`, `folk-horror`
- `review` — not `session-review`
- `session-zero` — not `session0`, `intro`
- `play-by-mail` — not `pbm`
- Tags must be a YAML list. A bare string such as `tags: a, b, c` is split on whitespace by
  Jekyll and produces broken tags like `a,`
- `category` is always `posts` (singular key, unquoted) — it is part of the post URL:
  `/posts/YYYY/MM/DD/slug.html`. Posts published before categories were standardised carry
  an explicit `permalink:` to keep their original `/YYYY/MM/DD/slug.html` URL; never remove it
- When linking to another post, use Jekyll's `post_url` tag with the post's filename (minus
  `.md`), or copy the URL from the built site; the URL uses the front-matter `date`, which can
  differ from the filename
- Never put live Liquid tags in repository docs such as this file: GitHub Pages renders
  front-matter-less Markdown, so a Liquid example here can break the production build
- `image.feature` is optional; leave blank if no hero image
- `comments: false` is the site default

### Writing style

- **Voice**: personal, first-person, informal but thoughtful. The author is
  **Northern, English (UK)**, and the humour is **slightly self-deprecating**:
  the joke is more often on him than on anyone else. This blog is the softer,
  more reflective of his two, so keep the warmth and curiosity and let the
  jokes sit lightly
- **Energy**: use animated, conversational language rather than dry or formal
  report prose; vary sentence rhythm and make room for personality
- **Humour**: use light humour, gentle sarcasm, illustrative comparisons, and
  natural British colloquialisms where they clarify the point
- **No forced dialect**: natural, modern Northern English only. Never "nowt",
  "summat", "owt" or anything like them: he's Northern and English, not an
  1800s peasant
- **Never invent the author's experiences**: no made-up sessions, events,
  players, conversations, opinions, memories or relatives. Write only what he
  said or did; if a line needs a personal detail you don't have, ask, or leave
  it out
- **Use his own words**: when he's described something in the session, use
  his phrasing over a polished one of your own
- **Reference voice**: read several older posts on the same subject before
  drafting; match their openings, rhetorical questions, concrete imagery, and
  self-aware asides rather than imposing a generic editorial style
- **Reader relationship**: write as a curious hobbyist sharing the workbench,
  not as a publisher issuing a press release; keep technical explanations
  grounded in what happened at the table or during the making
- **English**: British spelling — `colour`, `organisation`, `licence`, `practise` (verb)
- Avoid marketing or academic tone
- Expand acronyms on first use: `Live Action Role Play (L(A)RP)`
- Cross-link to `/glossary/` when introducing specialist terminology
- Do not invent facts about real game systems — mark opinion/speculation clearly

### Key terminology (use consistently)

| Term | Meaning |
|------|---------|
| `L(A)RP` | Live (Action) Role Play — **RCG preferred form** |
| `LRP` | Live Role Play — British convention |
| `LARP` | Live Action Role Play — North American convention |
| `RPG` | Role Playing Game |
| `NPC` | Non Player Character |
| `DPC` | Directed Player Character |
| `GM` | Game Master / Referee |
| `Session Zero` | Pre-campaign setup session |
| `MVP` | Minimum Viable Product (used in game design context) |

---

## Site Configuration

- **`_config.yml`** — site-wide settings (title, URL, plugins). Restart `jekyll serve` after changes.
- **`_layouts/`** — page layout templates (`default`, `home`, `page`, `post`)
- **`_includes/`** — reusable HTML fragments (header, footer, head, comments, analytics)
- **`_sass/`** — stylesheet source files
- **`assets/`**, **`css/`**, **`js/`**, **`fonts/`**, **`font-awesome/`** — static assets
- **`glossary.md`** — glossary page at `/glossary/` — update when adding new terminology
- **Search** — `search.json` builds a post index that `js/search.js` reads for the navbar search box and the `/search/` page (`search.html`); posts are indexed automatically
- **`CNAME`** — custom domain (`www.redcirclegames.co.uk`) — do not modify

---

## Build and Deployment

The site is built and deployed by the **`Site`** workflow (`.github/workflows/site.yml`):

- **Pull requests:** check posts (`scripts/check_posts.rb`), build with Jekyll from the
  `Gemfile`, and check internal links and images with html-proofer
- **Push to `main`:** the same checks, then deploy to GitHub Pages
- Local builds and production use the same Jekyll version and plugins (from `Gemfile.lock`),
  and the same Ruby (from `.ruby-version`)
- Build output goes to `_site/` — **never commit this directory**
- `.jekyll-cache/` is also gitignored — do not commit

---

## What NOT to Commit

The following are gitignored and must not be committed:

```
_site/
.jekyll-cache/
.jekyll-metadata
.bundle/
vendor/bundle
node_modules/
.env
tmp/
```

---

## Testing

Run the same checks as CI before opening a pull request:

```bash
make check   # build, then check front matter, tags and internal links
make serve   # visually inspect at http://localhost:4000
```

To run the workflow itself locally, use [act](https://github.com/nektos/act):

```bash
act pull_request -W .github/workflows/site.yml -j build -P ubuntu-latest=catthehacker/ubuntu:act-latest
```

`scripts/check_posts.rb` fails on:

- Invalid YAML front matter or a filename not in `YYYY-MM-DD-slug.md` form
- A `category` other than `posts`, or the plural `categories:` key
- Tags that are missing, not a list, or not in `_data/tags.yml`
- Liquid in a Markdown file that has no front matter and is not excluded in `_config.yml`

html-proofer fails on broken internal links, missing `#anchors` and images without `alt` text.

Also check for:
- No broken internal links (use relative URLs via `{{ '/path/' | relative_url }}`)

---

## Pull Request Guidelines

- Target branch for all changes: `main`
- One topic per pull request; the `Site` check must pass
- Pull requests are squash-merged, so the PR title becomes the commit message — use the
  conventional-commit format for it
- Commit message format: `type(scope): short description` (conventional commits)
- Run `make check` locally before opening a PR
- Do not include `_site/` or lock file changes unrelated to gem updates

---

## Common Gotchas

- `_config.yml` changes require restarting `jekyll serve` — live reload does not pick them up
- Post dates in filenames must match the `date:` front matter field, or the post may sort incorrectly
- The `permalink` in `glossary.md` and `about.md` is explicitly set — don't change it without updating cross-links
- September 31 does not exist — `_posts/2017-09-31-suitable-props.md` uses a non-calendar date intentionally (historical post, leave as-is)
- Tags with spaces will break tag pages — always use hyphens
- Every page carries `<meta http-equiv="X-Clacks-Overhead" content="GNU Terry Pratchett">` from `_layouts/default.html` ([why](https://xclacksoverhead.org/home/about)). New layouts must use `layout: default` (or a layout built on it) so the clacks keep running; do not remove the tag
