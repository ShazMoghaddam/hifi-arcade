# Hi-Fi Arcade

**Simple, retro arcade games dressed as 60s and 70s hardware. Free, in your browser, on any screen.**

[![Checks](https://github.com/ShazMoghaddam/hifi-arcade/actions/workflows/checks.yml/badge.svg)](https://github.com/ShazMoghaddam/hifi-arcade/actions/workflows/checks.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-E8762C.svg)](LICENSE)
![No dependencies](https://img.shields.io/badge/dependencies-none-E3B23C.svg)
![Status](https://img.shields.io/badge/status-installable%20%26%20offline-8A5A34.svg)

**[Open Hi-Fi Arcade](https://shazmoghaddam.github.io/hifi-arcade/)**

Hi-Fi Arcade is a set of small, Atari-style games that live inside retro devices: a 70s car dashboard, a woodgrain
TV and a pocket handheld. The code is modern, but everything you see feels of its era: the device, the fonts, the
layout, the colours and the sound. You pick a game by tuning an FM dial, where every station is a game.

> **Status: v0.2.0, installable and playable offline.** Turn the key, tune to 88.1 and play Lane Runner, then add it
> to your home screen. The other three stations show title cards until their games arrive. Follow along in the
> [changelog](CHANGELOG.md).

## Install it like an app

Hi-Fi Arcade installs from the browser, with no app store:

| Device | How |
|---|---|
| **iPhone and iPad** | In Safari, tap **Share**, then **Add to Home Screen**. |
| **Android** | Open the **Glovebox** and press **Add to home screen**, or use Chrome's menu. |
| **Desktop Chrome and Edge** | The Glovebox's **Add to home screen** button, or the install icon in the address bar. |

Once installed it opens **full screen** with no browser bar, and after your first visit it **plays offline**: every
file is saved on your device. While you're playing, the screen stays awake. Each release saves its files under its
own version and clears out the old ones, so updates arrive the next time you open it with a connection.

## Lane Runner, on 88.1

Steer between three lanes and dodge the traffic as the road gets faster.

| | |
|---|---|
| **Goal** | Go as far as you can. A point for every metre, 25 for every car you pass, 250 for every lap. |
| **Lives** | Three. A crash costs one, and you flash for a moment while you recover. A green fuel can gives one back. |
| **Speed** | Starts at 100 km/h and climbs 20 km/h every 800 metres, up to 200 km/h at level 6. |
| **Fairness** | A row of traffic never fills all three lanes, and the next gap is always within one lane of the last, so there is always a way through you can reach in time. |

The dash plays along: the speedometer shows your speed, **fuel** shows your lives, **heat** shows the level, the
**lap** lamp flashes every kilometre, the **best** lamp lights while you're beating your best, and **low fuel**
lights on your last life. Game over shows your score in amber segment digits, with a chime for a new best. Every
kilometre you drive adds to the odometer.

## The dashboard: Night drive

A 70s dashboard at night, glowing amber. Everything on it works.

It's built from the materials a 70s car used: a **stitched leather** instrument hood, a **walnut veneer** fascia
with a chrome trim strip, a **brushed alloy** radio, **chrome** bezels and push buttons, and **wood-rim** steering
buttons on touch screens. All of it is drawn in CSS, so there are no image files to download.

| Part | What it does |
|---|---|
| **Ignition** | Turn the key to start. The starter whirrs, the warning lamps light for a bulb check, and the needles sweep up and back. This first tap also switches sound on, which browsers require. |
| **FM tuner** | Every station is a game. Drag the dial, scroll it, or focus it and use the arrow keys. Between stations you get static, on the screen and in the speaker. |
| **Preset buttons** | Four chrome buttons, one per game. Press one and the needle slides across with a clunk. |
| **Tune knob** | Seeks to the next station. Not every station is on a preset: there's one to find on the dial. |
| **Gauges** | Speed, fuel (your lives) and heat (the level). Needles move with a little weight and land exactly on the marks. |
| **Tape counters** | Score and best score on rolling counter drums. |
| **Warning lamps** | Blue: beating your best. Green: lap complete. Amber: paused. Red: last life. |
| **Rocker switches** | Sound, screen glow and scanlines, and the lights. Lights off gives the day look: sunlit vinyl and cream dials. |
| **Look knob** | Dash, TV and Pocket. The TV and Pocket looks are coming. |
| **Odometer and trip** | The odometer counts every kilometre you've ever driven, saved on your device. The trip counts this session. |
| **Glovebox** | Settings, looks, the trip reset, controls and credits, in a glovebox that drops open. |

### Sounds, all made in code

| When | Sound |
|---|---|
| Turning the key | Starter motor whirr, then the engine catches and idles quietly |
| Tuning | Static that clears as a station comes in |
| Preset buttons | A heavy mechanical clunk |
| Switches and knobs | Short ticks and detent clicks |
| Glovebox | A latch |
| Driving | The engine note rises with your speed |
| Crash, fuel, lap, level up | A crunch, a pickup blip, a double beep, a rising note |
| A new best, or finding the hidden station | A two-tone chime |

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

Design comes first: each look is designed and signed off before it's built.

| Version | Stage |
|---|---|
| v0.0.1 | Repo setup: holding page, standard files, CI |
| | Car dashboard design round: "Night drive", signed off |
| v0.0.2 | The Night drive dashboard, built |
| v0.1.0 | The engine and Lane Runner, the first playable game |
| v0.2.0 | Install to home screen, offline play, comfort switches, accessibility audit (this release) |
| v0.3.0 | Brick Burst and the woodgrain TV look |
| v0.4.0 | Moon Hop and the pocket handheld look |
| v1.0.0 | Chopper, a shareable high-score card, and launch |

## Built to work for everyone

- **Any screen.** The device reshapes itself to fit, from a phone held upright to a wide desktop.
- **Any controls.** Keyboard, touch buttons of at least 44 px, or a gamepad.
- **Comfortable.** Screen glow and scanlines, screen shake and vibration, and flashing each have their own switch in
  the glovebox. Reduce Motion is respected: decoration holds still and shaking stops, while the game itself plays on.
- **Readable.** Text meets WCAG AA contrast, at night and by day. The tests check the colour pairs.
- **Audited.** Every screen (ignition, dashboard night and day, glovebox, desktop and phone) passes an
  [axe-core](https://github.com/dequelabs/axe-core) audit against WCAG 2.2 AA with no issues, and every control is
  at least 44 px.
- **Private and secure.** No accounts, no cookies, no trackers, nothing loaded from other sites, and a strict Content
  Security Policy. High scores stay on your device.

## How it's made

Plain HTML, CSS and JavaScript with no framework, no build step and no dependencies. Games draw on a small canvas
that is scaled up in whole steps, so pixels stay crisp. Each look is a set of CSS variables, so switching looks needs
no new code. Sound is made in code with the Web Audio API, so there are no audio files to download.

```
index.html              the dashboard, ignition and glovebox
manifest.webmanifest    name, icons and full-screen display for installing
sw.js                   offline play: saves every file on the device
css/base.css            fonts, reset, shared helpers, footer
css/dash.css            the dashboard's parts and its phone and tablet layouts
css/themes/dash.css     Night drive colours, night and day
js/main.js              wires the dashboard together
js/audio.js             every sound, made with the Web Audio API
js/storage.js           settings and the odometer, saved on the device
js/install.js           offline, the Install button and keeping the screen awake
js/dash/                gauges, tape counters, tuner, stations and the game screen
js/engine/              input from every device, and shared drawing helpers
js/games/               one file per game (lane-runner.js)
assets/fonts/           self-hosted fonts and their licences
tests/                  checks run by npm test and CI
```

### Spacing, by rule

Every gap comes from one 8-point scale (4, 8, 12, 16, 24, 32 and 48 px), and the gap grows with the level of
grouping: a label sits 8 px from its control, controls in a group are 12 to 16 px apart, separate groups 24 px,
and the big sections of the dash 32 px. Rounded shapes inside other rounded shapes use the outer radius minus the
padding, so their curves run parallel, and the radio and the switch row share one width so their edges line up.
The rules are written at the top of `css/dash.css`.

### Controls

| Action | Keyboard | Touch or mouse | Gamepad |
|---|---|---|---|
| Start the car | Enter on the key | Tap the key | |
| Start, pause, carry on | Space, or Escape to pause | The Start button, or tap the screen | A or Start |
| Steer | Left and right arrows | Steering buttons, or tap either side of the screen | D-pad or left stick |
| Tune | Focus the dial, then arrows, Page Up and Page Down | Drag or scroll the dial | |
| Pick a game | Tab to a preset, then Enter | Press a preset | |

The game pauses by itself when you open the glovebox, switch tabs or tune away.

There are no single-letter shortcuts, so screen reader and speech users never trigger anything by accident.

## Run it

```bash
python3 -m http.server 8000   # then open http://localhost:8000
npm test                      # Node 22 or later
```

## Contributing and security

Ideas and bug reports are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem privately,
see [SECURITY.md](SECURITY.md).

## Licence

The code is [MIT licensed](LICENSE). The fonts are self-hosted under their own licences:
[Michroma](assets/fonts/OFL-michroma.txt), [Oswald](assets/fonts/OFL-oswald.txt), [VT323](assets/fonts/OFL-vt323.txt)
and [Space Mono](assets/fonts/OFL-space-mono.txt) under the SIL Open Font License, and
[Yellowtail](assets/fonts/APACHE-yellowtail.txt) under the Apache License 2.0.

---

Created by **Shaz Moghaddam** · London
[Website](https://shazmoghaddam.github.io) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam)
