# Guide for whoever changes this next

This repository is a GitHub profile. The README shows a 3D city at sunset where every project is a building, plus a year of contributions as buildings. A small web page (GitHub Pages) shows the same city and reacts to the pointer. All of it is made from one text file, `content.json`, and from data fetched from GitHub.

The owner is not going to read code. Do the work, check it, show a picture of the result, and explain it in plain words.

## Where to change what

| The owner wants | Change | Then |
| :-- | :-- | :-- |
| Other wording, links, facts, certificates | `content.json` | `npm run build` |
| Another internship or job | `work` in `content.json` | text at once; the company names in the picture are redrawn |
| Other tools | `tools` in `content.json` (3 rows, up to 7 each) | picture is redrawn |
| Swap a featured project | `projects` in `content.json` (always 6) | city pictures are redrawn |
| Hide, rename or describe a repository in the table | `repositories` in `content.json` (`hide`, `written`, `show` = how many) | `npm run build` |
| Order or headings of the README | `tools/build.mjs` | `npm run build` |
| The web page: layout, colours, pointer behaviour | `site/index.html`, `site/city.js` | `npm run preview` |
| Camera, positions, picture sizes, length of loops | `scene/layout.js` | redraw what changed, by name |
| What a building looks like, its screen | `scene/buildings.js`, `scene/screens.js` | redraw what changed, by name |
| Light, materials, sky, colour grade | `scene/city.frag`, `scene/finish.frag` | redraw all |

`README.md`, `data/` and everything in `build/` and `media/` are written by the tools. Never edit them by hand.

A project's `building` is one of `face`, `brain`, `ecg`, `sound`, `flowchart`, `page`. It decides what plays on its screen. A new kind needs an entry in `STYLES` in `scene/buildings.js` and its screen in `scene/screens.js`, a height in `PROJECT_TOP` in `scene/layout.js`, and an alt text in `SHOWS` in `tools/build.mjs`.

## What runs by itself

`.github/workflows/update.yml`:

- every day: fetches the list of public repositories. A new repository joins the table once it has a description or a README. Its "live" link is the website set on the repository, and is left out while that site answers 404.
- every Monday: fetches the contribution year. If it changed, the year is drawn again.
- on a push to `main`: rebuilds, and redraws only pictures whose content changed.
- by hand (Actions, "Update profile", "Run workflow"): name pictures to force them. Needed after a change in `scene/`, because the workflow notices changed content but not changed scene code.

How it decides: `media/drawn.json` holds a fingerprint of the content inside each picture. `tools/plan.mjs` compares. A drawing that failed is therefore tried again on the next run.

Finished pictures and films are on the separate branch `media`, which is always one single commit, so the repository does not grow. The README loads them from there. The web page is published from the workflow.

**The contribution guard.** If GitHub suddenly reports less than 60% of the last total, the old year stays and the run shows a warning. This happens when "Private contributions" is switched off on the profile: the public then sees only a small part. Only the owner can switch it on. Never invent or estimate counts.

**If the updates ever stop.** GitHub pauses scheduled runs in a repository that had no commit for 60 days. Any push to one of the owner's public repositories changes `data/repositories.json` and so makes a commit here, which normally prevents it. If it happens anyway: Actions, "Update profile", "Enable workflow". Do not add empty commits to get around it.

## Commands

Needs Node 22 or newer, Chrome and ffmpeg. There is nothing to install with npm.

Get the code without the 250 MB of pictures: `git clone --single-branch https://github.com/Abhinav1296/Abhinav1296`. Pull before you start, because the daily run commits here too.

```
npm run media        once: fetch the finished pictures into media/
npm run preview      build, then open http://localhost:4180/readme  /readme-light  /page/
npm run check        everything fits together? run before every push
npm run refresh      fetch repositories and contributions now
npm run plan         which pictures are out of date

node tools/render.mjs --try work 40     one frame into build/try/, look at it first
node tools/render.mjs work work-phone   all frames (a third of a second each with a graphics card)
node tools/finish.mjs work work-phone   frames into the final pictures and films
```

Pictures, all listed in `PICTURES` in `scene/layout.js`: `flight`, `overview`, `year`, `year-over`, `work`, `tools`, each also with `-phone`; `close0` to `close5` (one project each); and only for the web page `lift`, `year-lift`, `dive0` to `dive5`. A dive also gives `rise0` to `rise5`, the same film backwards.

## How it is made

`content.json` + `data/` → `scene/` (a path tracer in WebGL2, one page in headless Chrome) → `tools/render.mjs` frames → `tools/finish.mjs` AVIF, WebP, JPG, MP4 → `tools/build.mjs` README and page.

- The scene is drawn from the time `t` between 0 and 1 and must look the same at both ends, or the loop jumps.
- `tools/lib/geo.mjs` computes with the same camera where buildings are on screen. So pointer areas and month names follow by themselves when a camera moves.
- GitHub removes `style`, `class`, scripts and image maps from a README. What works: `<details>`, `<picture>`, links. That is why the pointer effects are on the web page.
- Pictures must stay under 10 MB. `finish.mjs` takes care of WebP, `check.mjs` checks all.
- People who turned animations off get still pictures. Keep that.

## The look, as the owner approved it

- Charcoal black with warm gold light. Not wanted: sapphire, navy with cream and amber, green or mint.
- Professional and glossy. Nothing toy-like, no rows of identical boxes, no icons, no emoji, no badges, no photo.
- Short page. The long parts are folded.
- Plain sentences, sentence case, no slogans, no em dashes.
- Look at every changed picture at full size, and at the page in dark, light and phone width, before saying it is done.
- Never publish the owner's phone number, or anything internal about an employer. Ask before pushing.
