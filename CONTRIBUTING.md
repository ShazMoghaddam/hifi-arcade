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
