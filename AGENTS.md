# Guide for whoever changes this next

This repository is a GitHub profile. The README opens with a film, once, 18 seconds: a city rises out of the dark, then the name in gold, then the camera flies over six towers, one for each project, and stops. Below it the project street: the six buildings close up, side by side, their screens running, mirrored in wet ground. A click on a building plays the drone shot of it. Then a road that passes every job, the contribution year as towers that rise day by day, and a long skyline of the same year to scroll back, month by month. A small web page (GitHub Pages) shows the same city, and there the buildings react to the pointer. All of it is made from one text file, `content.json`, and from data fetched from GitHub.

The owner is not going to read code. Do the work, check it, show a picture of the result, and explain it in plain words.

## Where to change what

| The owner wants | Change | Then |
| :-- | :-- | :-- |
| Other wording, links, facts, certificates | `content.json` | `npm run build` |
| Another internship or job | `work` in `content.json`, newest first (up to 5) | text at once; the road film is redrawn |
| More or other tools | `tools` in `content.json` (up to 40 names in all, they become lit signs on towers) | `tools` and `tools-phone` are redrawn |
| Swap a featured project, its number or live demo | `projects` in `content.json` (always 6). `number` is lit up on the building, `demo` is the live link | a new `demo` needs no drawing; name and number redraw the city |
| Hide, rename or describe a repository in the table | `repositories` in `content.json` (`hide`, `written`, `show` = how many) | `npm run build` |
| Order or headings of the README | `tools/build.mjs` | `npm run build` |
| The web page: layout, colours, pointer behaviour | `site/index.html`, `site/city.js` | `npm run preview` |
| Camera, positions, picture sizes, length of loops, height of a day | `scene/layout.js` | redraw what changed, by name |
| What a building looks like, its screen | `scene/buildings.js`, `scene/screens.js` | redraw what changed, by name |
| Light, materials, sky, colour grade | `scene/city.frag`, `scene/finish.frag` | redraw all |

`README.md`, `data/` and everything in `build/` and `media/` are written by the tools. Never edit them by hand.

A `number` must be true and findable in the project's repository or confirmed by the owner. Leave it out rather than guess.

A project's `building` is one of `face`, `brain`, `ecg`, `sound`, `flowchart`, `page`. It decides what plays on its screen. A new kind needs an entry in `STYLES` in `scene/buildings.js` and its screen in `scene/screens.js`, a height in `PROJECT_TOP` in `scene/layout.js`, and a sentence in `SHOWS` in `tools/build.mjs`.

## What runs by itself

`.github/workflows/update.yml`:

- every hour, started by `clock.yml` (below): fetches the contribution year, draws it again if it changed (`year`, `year-phone`, `year-strip`), and fetches the list of public repositories. A new repository joins the table once it has a description or a README. Its "live" link is the website set on the repository, and is left out while that site answers 404.
- on a push to `main`: rebuilds, and redraws only pictures whose content changed.
- by hand (Actions, "Update profile", "Run workflow"): name pictures to force them. Needed after a change in `scene/`, because the workflow notices changed content but not changed scene code.

Without a graphics card one frame takes one to several minutes. The year is fine that way: about an hour, on 14 computers at once, so that jobs of the other repositories do not have to wait. The whole city (over 2000 frames) takes GitHub about half a day; with a graphics card it takes under an hour. So after a change of project names or numbers, draw on the owner's computer and push `media` before `main`; then the workflow finds nothing left to draw.

**The clock.** GitHub leaves out most timed runs (about 3 of 15 a day come), so `.github/workflows/clock.yml` is a chain instead: a run waits an hour, starts the update, and starts the next run of itself. The hour is the wait timer of the environment `one-hour` (Settings, Environments), and waiting uses no computer. Every update looks whether the clock still runs and starts it if not, and GitHub's own timer stays as a spare for that. A drawing that takes longer than the hour is not disturbed: the next update waits its turn.

How it decides: `media/drawn.json` holds a fingerprint of the content inside each picture. `tools/plan.mjs` compares. A drawing that failed is therefore tried again on the next run.

Finished pictures and films are on the separate branch `media`, which is always one single commit, so the repository does not grow. The README loads them from there. The web page is published from the workflow.

**The contribution guard.** If GitHub suddenly reports less than 60% of the last total, the old year stays and the run shows a warning. This happens when "Private contributions" is switched off on the profile: the public then sees only a small part. Only the owner can switch it on. Never invent or estimate counts.

**If the updates ever stop.** GitHub pauses scheduled runs in a repository that had no commit for 60 days. Any push to one of the owner's public repositories changes `data/repositories.json` and so makes a commit here, which normally prevents it. If it happens anyway: Actions, "Update profile", "Enable workflow". Do not add empty commits to get around it.

## Commands

Needs Node 22 or newer, Chrome and ffmpeg. There is nothing to install with npm.

Get the code without the 250 MB of pictures: `git clone --single-branch https://github.com/Abhinav1296/Abhinav1296`. Pull before you start, because the automatic update commits here too.

```
npm run media        once: fetch the finished pictures into media/
npm run preview      build, then open http://localhost:4180/readme  /readme-light  /page/
npm run check        everything fits together? run before every push
npm run refresh      fetch repositories and contributions now
npm run plan         which pictures are out of date

node tools/render.mjs --try work 40     one frame into build/try/, look at it first
node tools/render.mjs work work-phone   all frames (one to two seconds each with a graphics card)
node tools/finish.mjs work work-phone   frames into the final pictures and films
```

Pictures, all listed in `PICTURES` in `scene/layout.js`:

| Name | What | In the README | On the web page |
| :-- | :-- | :-- | :-- |
| `opening` | city, name, drone shot, final view | film, plays once | film, plays once |
| `hop0` to `hop5` | flight from the previous project's building | first part of `fly0` to `fly5` | |
| `loop0` to `loop5` | round one building, endless | second part of `fly0` to `fly5` | film, loops |
| `street0`, `street1` | the project street, three buildings in a row | cut into `tower0` to `tower5`, loops | |
| `street0-phone` to `street2-phone` | the same, two in a row | `tower0-phone` to `tower5-phone` | |
| `dive0` to `dive5` | from the final view to one building | | film, also backwards as `rise` |
| `work` | the road past every job | film, plays once | |
| `year` | the days rise | film, plays once | film, plays once |
| `year-strip` | the whole year as one skyline, a long still | picture to scroll | picture to scroll |
| `tools` | towers with the tool names | film, loops | |

`opening`, `work`, `year` and `tools` also exist with `-phone`. `outputs()` in `tools/lib/data.mjs` says which files each gives.

## How it is made

`content.json` + `data/` → `scene/` (a path tracer in WebGL2, one page in headless Chrome) → `tools/render.mjs` frames → `tools/finish.mjs` AVIF, WebP, JPG, MP4 → `tools/build.mjs` README and page.

- `loop`, `street` and `tools` must look the same at `t` = 0 and 1, or the loop jumps. Everything else plays once and ends on its best picture, because that one stays.
- On Windows the drawing goes through Vulkan: with Direct3D 11 the page stayed white. `--software` draws without a graphics card (that is what GitHub does).
- `scene/street.js` is the project street, `scene/strip.js` the long year. Both use `wet` (mirror ground), the strip also `broom` and `fan` (see `STRIP` in `scene/layout.js`). Up to 14 solid gold words fit in one picture (`setWords`).
- A frame knows from which code and content it was drawn (`stamp.txt`). After any change in `scene/` the old frames count as out of date and are deleted by the next `render.mjs`. So finish a picture before changing code for another one.
- `tools/lib/geo.mjs` computes with the same camera where buildings are on screen. So pointer areas follow by themselves when a camera moves.
- GitHub removes `style`, `class`, scripts, hover and image maps from a README. What works, tested with GitHub's own renderer:
  - `<details name="city">`: opening one project closes the others. The film inside starts at that moment, from the beginning. All six sit in one more folded `<details>` below the street.
  - The street is one picture cut into links: six `<a><picture>` with nothing between them, not even a space, `align="top"` and a width of a third (half on a phone). The cuts must fall into the gaps between the buildings, so look at them after moving the camera of the street. A building links to its film, and the browser opens both folds.
  - "Previous" and "Next" are plain links to a place inside another closed `<details>`; the browser opens it. GitHub puts `user-content-` before every id, so the link is `#user-content-fly-swara` for `id="fly-swara"`. The id sits on an empty `<div>` in front of the film: on an inline `<a>` the page would stop below the film.
  - AVIF and WebP with a loop count of 1 play once and stay on the last frame.
  - The strip that scrolls is a table with `dir="rtl"`: it starts at its right end, today. The line of words and invisible wide spaces under the picture is as long as the picture; shorter and GitHub squeezes the picture, longer and there is a hole beside January. It is measured for the profile page, where GitHub sets the text at 14 pixels; the page of the repository uses 16, so there the hole is normal.
  - A picture alone in a `<details>` gets a link from GitHub, so always put it in an `<a>`.
- Pictures must stay under 10 MB. `finish.mjs` takes care of it, `check.mjs` checks all.
- People who turned animations off get still pictures. Keep that.

## The look, as the owner approved it

- Black and gold, sunset, strong contrast. Not wanted: sapphire, navy with cream and amber, green or mint.
- Heavy and real: glass, reflections, detailed buildings, dust, light rays. The name breaks out of the ground, word by word, and the ground shakes.
- The opening plays once and freezes on the final view with the name and all six buildings. It must impress in the first three seconds.
- Professional and glossy. Nothing toy-like, no rows of identical boxes, no icons, no emoji, no badges, no photo.
- Short page: city, about, work, year. Tools, certificates and the other repositories are folded.
- Plain sentences, sentence case, no slogans, no em dashes.
- Look at every changed picture at full size, and at the page in dark, light and phone width, before saying it is done.
- Never publish the owner's phone number, or anything internal about an employer. Ask before pushing.
