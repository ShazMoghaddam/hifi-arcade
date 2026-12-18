# Hi-Fi Arcade

**Simple, retro arcade games dressed as 60s and 70s hardware. Free, in your browser, on any screen.**

[![Checks](https://github.com/ShazMoghaddam/hifi-arcade/actions/workflows/checks.yml/badge.svg)](https://github.com/ShazMoghaddam/hifi-arcade/actions/workflows/checks.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-E8762C.svg)](LICENSE)
![No dependencies](https://img.shields.io/badge/dependencies-none-E3B23C.svg)
![Status](https://img.shields.io/badge/status-tuning%20in-8A5A34.svg)

**[Open Hi-Fi Arcade](https://shazmoghaddam.github.io/hifi-arcade/)**

Hi-Fi Arcade is a set of small, Atari-style games that live inside retro devices: a 70s car dashboard, a woodgrain
TV and a pocket handheld. The code is modern, but everything you see feels of its era: the device, the fonts, the
layout, the colours and the sound. You pick a game by tuning an FM dial, where every station is a game.

> **Status: v0.0.1, the repo is set up.** The live page is a holding screen in the car dashboard look. The first
> game, Lane Runner, is being built next. Follow along in the [changelog](CHANGELOG.md).

## The plan

### Three looks

Players can switch looks at any time, and every game plays in every look. Phones start in the pocket handheld.

| Look | Colours | Signature details |
|---|---|---|
| **Car dashboard** | Amber glow on dark brown | Score gauge, FM tuner game picker, LCD readouts, chunky dash buttons |
| **Woodgrain TV** | Avocado green with woodgrain | Channel and volume knobs, cartridge label, silver toggle switches |
| **Pocket handheld** | Cream with orange stripes | D-pad, A and B buttons, speaker grille |

### Four games

Every game needs one or two inputs, so it plays the same with keys, touch or a gamepad. Names are working titles.

| Station | Game | What you do |
|---|---|---|
| 88.1 | **Lane Runner** | Steer between lanes and dodge oncoming cars |
| 94.6 | **Brick Burst** | Bounce the ball and clear the wall |
| 101.3 | **Moon Hop** | Thrust gently and land on the pad before the fuel runs out |
| 107.9 | **Chopper** | Fly a helicopter and dodge incoming missiles |

### Build stages

| Version | Stage |
|---|---|
| v0.0.1 | Repo setup: holding page, standard files, CI (this release) |
| | Engine: game loop, pixel-sharp scaling, keyboard, touch and gamepad, sound, saved scores |
| | Car dashboard look: device shell, working tuner, gauges, phone layout |
| v0.1.0 | Lane Runner, the first playable game |
| v0.2.0 | Install to home screen, offline play, comfort switches, accessibility check |
| v0.3.0 | Brick Burst and the woodgrain TV look |
| v0.4.0 | Moon Hop and the pocket handheld look |
| v1.0.0 | Chopper, a shareable high-score card, and launch |

## Built to work for everyone

- **Any screen.** The device reshapes itself to fit, from a phone held upright to a wide desktop.
- **Any controls.** Keyboard, touch buttons of at least 44 px, or a gamepad.
- **Comfortable.** CRT glow, scanlines, screen shake and flashing can each be switched off, and Reduce Motion is
  respected.
- **Readable.** Text meets WCAG AA contrast in every look. The tests check the main colour pairs.
- **Private and secure.** No accounts, no cookies, no trackers, nothing loaded from other sites, and a strict Content
  Security Policy. High scores stay on your device.

## How it's made

Plain HTML, CSS and JavaScript with no framework, no build step and no dependencies. Games draw on a small canvas
that is scaled up in whole steps, so pixels stay crisp. Each look is a set of CSS variables, so switching looks needs
no new code. Sound is made in code with the Web Audio API, so there are no audio files to download.

```
index.html            the device shell
css/base.css          layout, type and shared parts
css/themes/           one file per look
assets/fonts/         self-hosted fonts and their licences
assets/icons/         favicon and app icons
tests/                checks run by npm test and CI
```

## Run it

```bash
python3 -m http.server 8000   # then open http://localhost:8000
npm test                      # Node 22 or later
```

## Contributing and security

Ideas and bug reports are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem privately,
see [SECURITY.md](SECURITY.md).

## Licence

The code is [MIT licensed](LICENSE). The fonts are under the SIL Open Font License:
[Righteous](assets/fonts/OFL-righteous.txt), [VT323](assets/fonts/OFL-vt323.txt) and
[Space Mono](assets/fonts/OFL-space-mono.txt).

---

Created by **Shaz Moghaddam** · London
[Website](https://shazmoghaddam.github.io) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam)
