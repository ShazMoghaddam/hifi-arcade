![Hi-Fi Arcade: bring back the 70s. Retro arcade games in a car dash, a woodgrain TV and a pocket handheld](media/social-preview.jpg)

# Hi-Fi Arcade

**Simple, retro arcade games dressed as 60s and 70s hardware. Free, in your browser, on any screen.**

[![Checks](https://github.com/ShazMoghaddam/hifi-arcade/actions/workflows/checks.yml/badge.svg)](https://github.com/ShazMoghaddam/hifi-arcade/actions/workflows/checks.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-E8762C.svg)](LICENSE)
![No dependencies](https://img.shields.io/badge/dependencies-none-E3B23C.svg)
[![Latest release](https://img.shields.io/github/v/release/ShazMoghaddam/hifi-arcade?label=release&color=8A5A34)](https://github.com/ShazMoghaddam/hifi-arcade/releases/latest)

**[Open Hi-Fi Arcade](https://shazmoghaddam.github.io/hifi-arcade/)**

Hi-Fi Arcade is a set of small, Atari-style games that live inside retro devices: a 70s car dashboard, a woodgrain
TV and a pocket handheld. The code is modern, but everything you see feels of its era: the device, the fonts, the
layout, the colours and the sound. In the car you pick a game by tuning the FM radio; on the TV, by turning the
channel knob; on the handheld, with the GAME button.

> **Four games, three looks.** Play Lane Runner, Brick Burst, Moon Hop and Chopper in the Night drive car
> dash, the Avocado den TV or the Sunset stripe pocket handheld, switch looks mid-game, and share your score as a
> card in the look you played in. See the [changelog](CHANGELOG.md) for how it was built, one release at a time.

## See it in a minute

A one-minute film about Hi-Fi Arcade, made in code with [Bezel Film](https://github.com/ShazMoghaddam/bezel-film),
my open-source toolkit for short films. It's drawn in Bezel Film's 1950s cartoon style, with real footage of the app.

https://github.com/user-attachments/assets/d2c9d188-23e3-475f-bfc0-07ce67933d5f

## The three looks

| Night drive: car dash | Avocado den: woodgrain TV | Sunset stripe: pocket handheld |
|:---:|:---:|:---:|
| ![Lane Runner in the Night drive car dashboard, on a phone](media/screens/dash-phone.jpg) | ![Brick Burst on the Avocado den woodgrain TV, on a phone](media/screens/tv-phone.jpg) | ![Moon Hop on the Sunset stripe pocket handheld, on a phone](media/screens/pocket-phone.jpg) |
| Tune the FM radio to pick a game | Turn the channel knob | Press GAME |

<details>
<summary>The same three looks on a desktop</summary>

![Lane Runner in the Night drive car dashboard, on a desktop](media/screens/dash-desktop.jpg)
![Brick Burst on the Avocado den woodgrain TV, on a desktop](media/screens/tv-desktop.jpg)
![Moon Hop on the Sunset stripe pocket handheld, on a desktop](media/screens/pocket-desktop.jpg)

</details>

## Install it like an app

Hi-Fi Arcade installs from the browser, with no app store:

| Device | How |
|---|---|
| **iPhone and iPad** | In Safari, tap **Share**, then **Add to Home Screen**. |
| **Android** | Open the **Glovebox** (the TV's **Drawer**, the handheld's **Battery hatch**) and press **Add to home screen**, or use Chrome's menu. |
| **Desktop Chrome and Edge** | The **Add to home screen** button in the settings panel, or the install icon in the address bar. |

Once installed it opens **full screen** with no browser bar, and after your first visit it **plays offline**: every
file is saved on your device. While you're playing, the screen stays awake. Each release saves its files under its
own version and clears out the old ones, so updates arrive the next time you open it with a connection.

## The games

### Lane Runner: 88.1 FM, channel 2

Steer between three lanes and dodge the traffic as the road gets faster.

| | |
|---|---|
| **Goal** | Go as far as you can. A point for every metre, 25 for every car you pass, 250 for every lap. |
| **Lives** | Three. A crash costs one, and you flash for a moment while you recover. A green fuel can gives one back. |
| **Speed** | Starts at 100 km/h and climbs 20 km/h every 800 metres, up to 200 km/h at level 6. |
| **Fairness** | A row of traffic never fills all three lanes, and the next gap is always within one lane of the last, so there is always a way through you can reach in time. |

In the car, the dash plays along: the speedometer shows your speed, **fuel** shows your lives, **heat** shows the level, the
**lap** lamp flashes every kilometre, the **best** lamp lights while you're beating your best, and **low fuel**
lights on your last life. Game over shows your score in amber segment digits, with a chime for a new best. Every
kilometre you drive adds to the odometer.

### Brick Burst: 94.6 FM, channel 4

Keep the ball in play with the paddle and clear the wall. The classic game, with no power-ups.

| | |
|---|---|
| **Goal** | Clear every wall. The higher rows score more: 60 points for the top red row down to 10 for the purple. Clearing a wall adds 100 times the level. |
| **Balls** | Three. Each waits on your paddle until you press Start, or launches by itself after three seconds. |
| **Aim** | Where the ball lands on the paddle sets the angle it leaves at, up to 60 degrees from straight up. |
| **Speed** | The ball gets quicker after 4 hits and again after 12, and each level starts a little faster. |
| **Walls** | Six patterns (full, chequered, pyramid, pillars, a box, staggered), then they repeat at the new speed. |

Hold a direction to slide the paddle. In the car the speedometer shows the ball's speed, fuel shows your balls left
and heat the level.

### Moon Hop: 101.3 FM, channel 7

Land the lander gently on a flat pad before the fuel runs out. Hold the thruster to slow your fall, and drift left
and right.

| | |
|---|---|
| **Goal** | Land on a pad. Each landing scores 50 times the pad's multiplier, and a very soft landing adds a bonus of 25 times. |
| **Pads** | Three on every ground: a wide x1, a middle x2 and a narrow x3. |
| **Safe landing** | Both feet on the pad, coming down slowly and not sliding sideways. Anything else is a crash. |
| **Fuel** | The main thruster burns fuel fast and the side thrusters slowly. Fuel carries over, with a top-up after every landing. |
| **Landers** | Three. A crash costs one, and a new lander always starts with enough fuel for a fair try. |
| **Levels** | Every landing brings new ground and slightly stronger gravity. |

Hold the up arrow, the handheld's A button or D-pad up, or the centre button in the car and on the TV (it reads
**Thrust** while you fly). On a touch screen you can also hold the middle of the screen to thrust, and either side to
drift. A test flies an autopilot onto 30 different grounds, to prove every ground can be landed on.

### Chopper: 107.9 FM, channel 9

Fly a helicopter through a cave that narrows as you go, and dodge the missiles. Hold to climb, let go to sink.

| | |
|---|---|
| **Goal** | Fly as far as you can. A point for every metre, 25 for every missile that flies past, and 100 for a fuel can when your tank is full. |
| **Lives** | Three. Hitting the roof, the floor or a missile costs one; you flash for a moment and the cave can't hurt you while you recover. A green fuel can gives one back. |
| **The cave** | Its gap narrows from 150 to about 90 pixels over six levels, and it scrolls faster each level. |
| **Fairness** | The cave never bends faster than the helicopter can climb or sink, and missiles always fly inside the gap. A test flies ten caves for two minutes each without touching a wall. |

Hold the up arrow, A, D-pad up, the centre button (it reads **Climb** while you fly), or a finger anywhere on the
screen.

## The finish: light, wear and grain

What makes each look feel like a real object rather than a drawing:

- **One warm light.** Each look is lit from one place, up and to the left: the street lights on a night drive, the
  den lamp beside the TV, a window over the bedspread. Highlights sit on that side, and shadows fall down and to
  the right.
- **Used and loved.** Fine scratches in the walnut lacquer and on the handheld's glass, a few specks of rust on the
  radio's chrome and around the TV's switch-plate screws, scuffs round the ignition lock, a cartridge label faded by
  the sun, a mug ring on the TV, the handheld's case a little yellowed at the edges, and the most-pressed buttons
  (preset 1, the handheld's A) polished by thumbs. All of it is faint: character, not damage.
- **Film grain.** A fine, still grain over the whole page, like an old photograph. It switches off with Screen glow.

## Share your score

After any game, a **Share** button appears. It makes a 1080 by 1350 picture of your score in the style of the look
you played in: rolling drums on dark vinyl for the car, split-flap counters on walnut for the TV, and LCD digits on
cream for the handheld. Each card shows the game, the station or channel, a line of stats, a "New best" badge when
you beat your best, the date and the address.

On a phone, Share opens your phone's own share sheet; on a computer, the picture is saved as a file. The card is
drawn on your device and nothing is uploaded.

## The dashboard: Night drive

A 70s dashboard at night, glowing amber. Everything on it works.

It's built from the materials a 70s car used: a pebble-grain **leather** instrument hood with tan saddle stitching all
the way round, a **walnut veneer** fascia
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
| **Look knob** | Click it through Dash, TV and Pocket, a stop per click; the look changes when you stop turning. Your game comes with you, paused. |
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

## The woodgrain TV: Avocado den

A walnut console set from about 1974, against an espresso **leather** wall lit by the den lamp: avocado green,
harvest gold, burnt orange and cream. On desktops and tablets it's the full console; on a phone it becomes a
**portable**, with a chrome carry handle and the knob and speaker at the bottom.

| Part | What it does |
|---|---|
| **Power knob** | On a walnut plate with a pilot lamp. Pull it towards you to switch on: a thunk, the lamp lights, and the picture opens out from a bright line as the tube warms up. |
| **Channel knob** | Channels 2 to 13, as on a VHF dial. The games are on 2, 4, 7 and 9 in bold, the others are static, and one channel hides a secret. Tap the knob to click round to the next game, drag it, or focus it and use the arrow keys. |
| **Cartridge slot** | Shows which game is in. A new cartridge drops in with a clunk. |
| **Split-flap counters** | Score and best, styled after my [split-flap world clock](https://github.com/ShazMoghaddam/split-flap-world-clock). Each digit flips forward leaf by leaf, with a soft clatter. |
| **Toggle switches** | Sound, picture (glow and scanlines) and the den lamp. Lamp off darkens the room, so the set glows. |
| **Volume knob** | Mutes and unmutes. |
| **Drawer** | The same settings as the glovebox, in a walnut drawer lined with cream felt. |

### TV sounds

| When | Sound |
|---|---|
| Switching on | A deep thunk, then the faint whine of the tube warming up |
| Turning the knob | A heavy detent click at each channel, and static between games |
| A new cartridge | A plastic clunk |
| Scoring | Split-flap clatter as the digits turn |
| Brick Burst | Square-wave blips: low off the paddle, and higher for each row of brick |

## The pocket handheld: Sunset stripe

A cream pocket handheld from about 1979, with orange, mustard and toffee stripes, lying on a brown corduroy
bedspread. On desktops and tablets it lies landscape, like the wide handhelds of the time; on phones it stands
upright, with the controls at thumb height. **Phones open in the handheld on a first visit.**

| Part | What it does |
|---|---|
| **Power slide** | On the switch-on screen: slide to ON. A click and a three-note jingle, then the liquid crystal darkens in, and the red power light on the case comes on. |
| **Glow slide** | On the case: switches the glass sheen and the film grain, like the car's Screen glow rocker and the TV's Picture toggle. |
| **Reflective LCD** | Every game turns into dark ink on pale grey-green glass, so Brick Burst's rainbow becomes six shades of ink, as on a real handheld. |
| **LCD score strip** | Your score and best in seven-segment digits, with the unlit segments faintly showing. |
| **GAME button** | Steps through the games. A small LCD marker moves along the list printed under the screen. |
| **D-pad, A and B** | Left and right move; up and A hold Moon Hop's thruster. A starts, launches and resumes but never pauses; B and START pause. |
| **Volume wheel** | Mutes and unmutes. |
| **Battery hatch** | The settings, behind a snap-open hatch. |

Every sound goes through a thin, buzzy filter, like the piezo speaker in a real handheld, and the buttons give a
soft rubber-dome click.

## The plan

### Three looks

Players can switch looks at any time, and every game plays in every look. Switching keeps your game where it was,
paused. Phones start in the pocket handheld on a first visit.

| Look | Colours | Signature details |
|---|---|---|
| **Car dashboard** (built) | Amber glow on dark brown | Gauges, FM tuner game picker, drum counters, chunky dash buttons |
| **Woodgrain TV** (built) | Avocado green with woodgrain | Channel and volume knobs, cartridge label, alloy toggle switches, split-flap counters |
| **Pocket handheld** (built) | Cream with orange stripes | Reflective LCD, LCD score digits, D-pad, A and B buttons, power slide, speaker grille |

### Four games

Every game needs one or two inputs, so it plays the same with keys, touch or a gamepad. Names are working titles.

| Radio | TV | Game | What you do |
|---|---|---|---|
| 88.1 | 2 | **Lane Runner** (playable) | Steer between lanes and dodge oncoming cars |
| 94.6 | 4 | **Brick Burst** (playable) | Bounce the ball and clear the wall |
| 101.3 | 7 | **Moon Hop** (playable) | Thrust gently and land on the pad before the fuel runs out |
| 107.9 | 9 | **Chopper** (playable) | Fly a helicopter through a narrowing cave and dodge the missiles |

### Build stages

Design comes first: each look is designed and signed off before it's built.

| Version | Stage |
|---|---|
| v0.0.1 | Repo setup: holding page, standard files, CI |
| | Car dashboard design round: "Night drive", signed off |
| v0.0.2 | The Night drive dashboard, built |
| v0.1.0 | The engine and Lane Runner, the first playable game |
| v0.2.0 | Install to home screen, offline play, comfort switches, accessibility audit |
| | Woodgrain TV design round: "Avocado den", signed off |
| v0.3.0 | Brick Burst and the woodgrain TV look |
| | Pocket handheld design round: "Sunset stripe", signed off |
| v0.4.0 | Moon Hop and the pocket handheld look |
| | Score card design round: one card per look, signed off |
| v1.0.0 | Chopper, the shareable score card, and launch (this release) |

## Built to work for everyone

- **Any screen.** The device reshapes itself to fit, from a phone held upright to a wide desktop.
- **Any controls.** Keyboard, touch buttons of at least 44 px, or a gamepad.
- **Comfortable.** Screen glow and scanlines, screen shake and vibration, and flashing each have their own switch in
  the glovebox. Reduce Motion is respected: decoration holds still and shaking stops, while the game itself plays on.
- **Readable.** Text meets WCAG AA contrast in every look: the dash at night and by day, the TV with the lamp on
  and off, and the handheld's case, bezel and LCD. The tests check the colour pairs.
- **Audited.** Every screen in all three looks (switch-on screens, the device itself, and the glovebox, drawer and
  battery hatch, on desktop and phone) passes an
  [axe-core](https://github.com/dequelabs/axe-core) audit against WCAG 2.2 AA with no issues, and every control is
  at least 44 px.
- **Private and secure.** No accounts, no cookies, no trackers, nothing loaded from other sites, and a strict Content
  Security Policy. High scores stay on your device.

## How it's made

Plain HTML, CSS and JavaScript with no framework, no build step and no dependencies. Games draw on a small canvas
that is scaled up in whole steps, so pixels stay crisp. One core owns the games, the controls, the settings and the
sound, and hands the game screen to whichever look is showing, so a game carries on in the same state when you
switch. Sound is made in code with the Web Audio API, so there are no audio files to download.

```
index.html              both looks, their switch-on screens, and the glovebox or drawer
manifest.webmanifest    name, icons, install screenshots and full-screen display for installing
sw.js                   offline play: saves every file on the device
css/base.css            fonts, reset, shared helpers, footer
css/dash.css            the dashboard's parts and its phone and tablet layouts
css/tv.css              the TV's parts, and its tablet set and phone portable
css/pocket.css          the handheld's parts, landscape and upright, and the LCD effect
css/themes/dash.css     Night drive colours, night and day
css/themes/tv.css       Avocado den colours, lamp on and off
css/themes/pocket.css   Sunset stripe colours
js/main.js              the core: games, controls, settings and switching looks
js/audio.js             every sound, made with the Web Audio API
js/storage.js           settings and the odometer, saved on the device
js/install.js           offline, the Install button and keeping the screen awake
js/looks/               one file per look (dash.js, tv.js, pocket.js), each plugged into the core
js/dash/                the car's gauges, drum counters, tuner and stations
js/tv/                  the TV's channels, channel knob and split-flap counters
js/pocket/              the handheld's LCD digits
js/share/               the score card, drawn on the device, and sharing it
js/engine/              the game screen, input from every device, and drawing helpers
js/games/               one file per game (lane-runner.js, brick-burst.js, moon-hop.js, chopper.js)
assets/fonts/           self-hosted fonts and their licences
tests/                  checks run by npm test and CI
media/                  the banner, the link preview and the screenshots (not part of the app or its offline files)
media/src/              the scripts and page that take the screenshots and draw the artwork
```

### Banner, link preview and screenshots

The README banner (also the repo's GitHub social preview, 1280 by 640), the link preview that chat apps and social
sites show when someone shares the link (1200 by 630), and the install screenshots are all real captures of the
app, not mock-ups. To redo them after a visual change, serve the app on port 8123, then run
`python3 media/src/capture.py` to retake the six screenshots (each look mid-game, on a desktop and on a phone) and
`python3 media/src/render.py` to redraw the artwork from them. Both need Playwright, and the capture needs Pillow.
The link preview's tags in `index.html` point at the full address of `media/og-preview.jpg`, because chat apps
can't follow a relative path. After you push, the GitHub social preview is uploaded by hand under the repo's
**Settings**, in **Social preview**.

### Spacing, by rule

Every gap comes from one 8-point scale (4, 8, 12, 16, 24, 32 and 48 px), and the gap grows with the level of
grouping: a label sits 8 px from its control, controls in a group are 12 to 16 px apart, separate groups 24 px,
and the big sections of the dash 32 px. Rounded shapes inside other rounded shapes use the outer radius minus the
padding, so their curves run parallel, and the radio and the switch row share one width so their edges line up.
The rules are written at the top of `css/dash.css`, and the TV follows the same ones (`css/tv.css`): its cabinet,
avocado surround, chrome rim and tube all curve in parallel.

### Controls

| Action | Keyboard | Touch or mouse | Gamepad |
|---|---|---|---|
| Switch on | Enter on the key, the pull knob or the power slide | Tap the key, the pull knob or the power slide | |
| Start, pause, carry on | Space, or Escape to pause | The Start button, or tap the screen; on the handheld, A starts and B pauses | A starts, B pauses, Start does both |
| Launch the ball (Brick Burst) | Space | The Launch button, or A on the handheld | A |
| Steer, move the paddle, drift | Left and right arrows (hold to keep moving) | The arrow buttons or D-pad, or touch and hold either side of the screen | D-pad or left stick |
| Thrust (Moon Hop) | Hold the up arrow | Hold Thrust, A or D-pad up, or the middle of the screen | Hold A, D-pad up or stick up |
| Climb (Chopper) | Hold the up arrow | Hold Climb, A or D-pad up, or anywhere on the screen | Hold A, D-pad up or stick up |
| Share your score | Tab to Share after a game, then Enter | Press Share | |
| Pick a game on the handheld | Tab to GAME, then Enter | Press GAME | |
| Tune the radio | Focus the dial, then arrows, Page Up and Page Down | Drag or scroll the dial | |
| Change channel | Focus the knob, then arrows, Home, End and Page Up | Tap the knob for the next game, or drag it | |
| Pick a game in the car | Tab to a preset, then Enter | Press a preset | |
| Switch look | The Look knob, or the Look section of the glovebox or drawer | The same | |

The game pauses by itself when you open the settings panel, switch tabs, change the game or switch looks.

There are no single-letter shortcuts, so screen reader and speech users never trigger anything by accident.

## Run it

```bash
python3 -m http.server 8000   # then open http://localhost:8000
npm test                      # Node 22 or later
```

## Contributing and security

Ideas and bug reports are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem privately,
see [SECURITY.md](SECURITY.md).

## Also by Shaz

**Enjoying Hi-Fi Arcade?** Try [Hunchy](https://shazmoghaddam.github.io/hunchy/), a free quiz for any get-together
with 2,300+ questions, or [Mathling](https://shazmoghaddam.github.io/mathling/), free maths practice for Key Stage 2,
Years 3 to 6, that explains every mistake. Both are free web apps, with their code on GitHub:
[Hunchy](https://github.com/ShazMoghaddam/hunchy) and [Mathling](https://github.com/ShazMoghaddam/mathling).

## Licence

The code is [MIT licensed](LICENSE). The fonts are self-hosted under their own licences:
[Michroma](assets/fonts/OFL-michroma.txt), [Oswald](assets/fonts/OFL-oswald.txt), [Jost](assets/fonts/OFL-jost.txt),
[Bebas Neue](assets/fonts/OFL-bebas-neue.txt), [VT323](assets/fonts/OFL-vt323.txt) and
[Space Mono](assets/fonts/OFL-space-mono.txt) under the SIL Open Font License, and
[Yellowtail](assets/fonts/APACHE-yellowtail.txt) under the Apache License 2.0.

---

Created by **Shaz Moghaddam** · London
[Website](https://shazmoghaddam.github.io) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam)
