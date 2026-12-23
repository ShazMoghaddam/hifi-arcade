# Contributing to Hi-Fi Arcade

Thanks for helping. Hi-Fi Arcade aims for games that are simple, fun and properly retro, and that work for everyone
on any screen.

## Ways to help

- **Spotted a glitch** or something that looks wrong on your screen?
  [Report it](https://github.com/ShazMoghaddam/hifi-arcade/issues/new?template=bug.yml).
- **Have an idea** for a game or a look? [Share it](https://github.com/ShazMoghaddam/hifi-arcade/issues/new?template=idea.yml).
- **Want to change the code?** Open a pull request. The checks below run on it automatically.

## House rules

- **Retro all the way through.** Fonts, layouts, colours and sounds all belong to the 60s and 70s. No modern UI
  patterns showing through.
- **Simple controls.** One or two inputs per game, working the same with keys, touch and a gamepad.
- **Accessible.** Text at least 4.5:1 contrast, buttons at least 44 px, menus work with a keyboard, and every
  flashing or moving effect can be switched off.
- **No dependencies, no tracking, nothing loaded from other sites.**
- **No emojis and no em dashes.** Icons are drawn as SVG.

## How a game or a look plugs in

- **A game** lives in `js/games/`, with its rules (`update`) kept apart from its picture (`draw`) so the rules can
  be tested in Node. It exposes `state`, `update(dt, presses, held)`, `draw(g, options)`, `pause()` and `kmh` (for
  the car's speedometer), and gets a station in `js/dash/stations.js`, a channel in `js/tv/channels.js` and a
  place in `GAME_IDS` in `js/storage.js` (the handheld's game list). Presses are `start`, `fire` (starts and
  resumes but never pauses), `pause`, `left` and `right`; held is `left`, `right` and `thrust`. A game that
  wants the centre button held while playing (as Moon Hop and Chopper do) exposes `holdsStart`, and one that
  climbs from a touch anywhere on the screen (Chopper) exposes `screenClimbs`. Games take a `score` draw option,
  false in the handheld, which shows the score on its own LCD strip.
- **A look** lives in `js/looks/` and plugs into the core in `js/main.js`. It gives the core its root element, its
  switch-on screen, the place the game screen sits, and `enter`, `leave`, `follow` and `frame`. Buttons marked
  `data-action`, `data-hold`, `data-setting`, `data-volume`, `data-open-panel`, `data-power-on` and `data-share`
  are wired up by the core. A new look also needs a score card in `js/share/card.js`.
- **Screenshots and artwork.** If a change alters how a look appears, retake the screenshots and redraw the banner
  and link preview: serve the app on port 8123, then run `python3 media/src/capture.py` and
  `python3 media/src/render.py` (see "Banner, link preview and screenshots" in the README).

## Running it

```bash
python3 -m http.server 8000   # then open http://localhost:8000
npm test                      # Node 22 or later
```

## Pull requests

- Branch from `main`, and keep each pull request to one change.
- Fill in the checklist in the pull request template.
- For a release, add an entry to `CHANGELOG.md` and bump the version in `package.json` and in `sw.js` to match. The
  tests check that all three agree.
- Adding a file the app loads? Add it to the `FILES` list in `sw.js` too, so it works offline. The tests will
  remind you if you forget.

---

Created by **Shaz Moghaddam** · London
[Website](https://shazmoghaddam.github.io) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam)
