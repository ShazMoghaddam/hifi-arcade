# Changelog

All notable changes to Hi-Fi Arcade are listed here. Versions follow [semantic versioning](https://semver.org/).

## v1.0.3 (2026-12-23)

**The launch kit: link previews, a banner and screenshots.**

- **Link previews.** Sharing the link in WhatsApp, iMessage, Slack, LinkedIn or X now shows a proper card: a
  1200 by 630 picture of all three looks under the line "Bring back the 70s. Flares optional.", with a title and
  description, instead of a bare link.
- **README banner and GitHub social preview.** The same artwork at 1280 by 640 heads the README and is ready to
  upload as the repo's social preview.
- **Screenshots.** A new "The three looks" section in the README shows each look mid-game on a phone, with the
  desktop versions in a fold-out. All of them are real captures of the app.
- **Install screenshots.** On Android and desktop Chrome, the install sheet now shows screenshots of the three
  looks, wide on desktop and upright on phones.
- **Descriptions.** The app's description, for installing and for link previews, now names all three looks rather
  than only the car dash.
- **Release badge.** The README's version badge now follows the latest GitHub release by itself, instead of being
  stuck at 1.0.0.
- **Also by Shaz.** A short note at the end of the README points to Hunchy and Mathling, two more free web apps.
- **Behind the scenes.** The screenshots and artwork can be retaken in two commands (`media/src/capture.py` and
  `media/src/render.py`), and new tests check that the preview images are the sizes the tags and the manifest say.
  The pictures live in `media/`, outside the app's offline files, so they add nothing to what a player downloads.

## v1.0.2 (2026-12-23)

**The handheld's Glow switch.**

- The slide on the handheld's case used to show the power state but did nothing when pressed. It's now the
  **Glow** switch, labelled GLOW with OFF and ON: it switches the glass sheen and the film grain, in step with the
  setting in the Battery hatch, as the car's Screen glow rocker and the TV's Picture toggle do. The red light beside
  it is still the power light.

## v1.0.1 (2026-12-23)

**Polish: light, wear and grain, and a round of visual fixes.**

- **Light:** each look now has one warm light source, up and to the left, with shadows falling down and to the
  right, so every device sits in a lit room.
- **Wear:** faint scratches in the walnut and on the handheld's glass, a few specks of rust on the radio's chrome and
  the TV's switch-plate screws, scuffs round the ignition lock, a sun-faded cartridge label, a mug ring on the TV,
  slightly yellowed handheld plastic, and thumb-polished favourite buttons.
- **Film grain** over the whole page, like an old photograph. It switches off with Screen glow.
- **The TV room:** the dotted wallpaper, the legs and the floor strip are gone. The set now stands against an
  espresso leather wall with real pebble grain, lit by the den lamp; lamp off darkens the room.
- **The TV's switch-on screen:** a proper power knob on a walnut plate, with a pilot lamp that lights as you pull.
- **The car's hood:** saddle stitching drawn as real thread (longer, thicker stitches with needle holes) all the way
  round, a richer leather grain, and the same rounded corners at the top as at the bottom.
- **The ignition key:** a wider chrome ring, so OFF, ACC, ON and START all sit clear of the lock and the rim.
- **The radio dial:** every station name is centred under its station, so the names are evenly spaced and the needle
  always sits over the middle of the name, Chopper's included.
- **The handheld's A and B buttons** have equal room on every side of their well.
- **Footers:** a bolder colour triangle and a coloured top line in each look: amber for the car, harvest gold and
  avocado for the TV, sunset orange and mustard for the handheld.

## v1.0.0 (2026-12-23)

**Launch: Chopper, and the shareable score card.** All four games, in all three looks.

- **Chopper:** fly a helicopter through a cave that narrows as you go, on 107.9 FM, TV channel 9 and the
  handheld's game 4. Hold to climb, let go to sink, and dodge the missiles. Three lives, fuel cans that give one
  back, and six levels that narrow the cave and speed it up. The cave never bends faster than you can climb or sink.
- **The score card:** after any game, Share makes a 1080 by 1350 picture of your score in the look you played in:
  rolling drums for the car, split-flap for the TV, LCD digits for the handheld. A phone's share sheet opens; on a
  computer the picture is saved. It's drawn on your device, and nothing is uploaded.
- **The Look knob** in the car now clicks through Dash, TV and Pocket, and the look changes when you stop turning.
- **Climb anywhere:** in Chopper, a finger anywhere on the screen climbs; the centre button reads Climb while you fly.
- **Sound:** Chopper's rotor whups faster as you climb, and a whoosh as each missile flies past.
- **Polish:** the handheld no longer shows the score twice (the LCD strip has it); the handheld's speaker slots sit
  clear of the stripes; messages for stations and channels without a game now point to all four games.
- **Narrow phones:** on phones down to 360 px wide, the car's steering row fits with Share beside Start.
- **A safety net:** a new test checks every script in the app parses, so a typo in any file is caught before it
  can stop the app loading.
- **Checks:** Chopper's rules are tested, including a pilot that flies ten caves for two minutes each without
  touching a wall. Every screen in all three looks, including game over with Share, passes axe-core against WCAG 2.2
  AA with no issues, on desktop and on phones.

## v0.4.0 (2026-12-23)

**Moon Hop, and the pocket handheld.** The third game, and the third and last look.

- **Moon Hop:** land the lander gently on a pad on 101.3 FM and TV channel 7. Hold the thruster to slow your fall
  and drift left and right. Three pads on every ground (x1, x2 and x3, the smaller the better), a bonus for a very
  soft landing, fuel that carries over with a top-up after each landing, three landers, and gravity that grows a
  little with each new ground.
- **The Sunset stripe handheld:** a cream pocket handheld from about 1979, with orange, mustard and toffee stripes.
  Landscape on desktops and tablets, upright on phones.
- **Reflective LCD:** every game turns into dark ink on pale grey-green glass, with the score in seven-segment LCD
  digits that show their unlit segments.
- **Slide to switch on,** with a click, a three-note jingle and an LCD that darkens in.
- **GAME button** with an LCD marker that moves along the printed game list; **D-pad, A and B**; a volume wheel; and
  the **Battery hatch** for settings.
- **Piezo sound:** in the handheld, every sound goes through a thin, buzzy filter, and the buttons give a soft
  rubber-dome click.
- **Phones open in the handheld** on a first visit. After that, every device opens on the look you used last.
- **Moon Hop in every look:** in the car and on the TV, the centre button reads Thrust while you fly. On a touch
  screen, hold the middle of the screen to thrust. In the car, the speedometer shows the lander's speed, fuel shows
  landers left and heat shows the level.
- **Gamepads now match the handheld:** A starts, launches and holds the thruster but never pauses; B pauses; Start
  does both. The up arrow holds the thruster on a keyboard.
- **Checks:** Moon Hop's rules are tested, including an autopilot that lands on 30 different grounds, so every
  ground can be landed on. The handheld's colour pairs are tested for WCAG AA, and every screen in all three looks
  passes axe-core against WCAG 2.2 AA with no issues.

## v0.3.0 (2026-12-23)

**Brick Burst, and the woodgrain TV.** A second game, and a second look to play it in.

- **Brick Burst:** the classic wall game on 94.6 FM and TV channel 4. Three balls, six wall patterns, higher rows
  scoring more, and a ball that speeds up as you go. Aim by where the ball lands on the paddle. No power-ups.
- **The Avocado den TV:** a walnut console set from about 1974, with an avocado surround and a curved chrome-rimmed
  tube. It stands on tapered legs on desktops, sits on the floor on tablets, and becomes a portable with a carry
  handle on phones.
- **Pull to switch on:** a thunk, then the picture opens out from a bright line as the tube warms up.
- **Channel knob:** channels 2 to 13, with the games on 2, 4, 7 and 9. Tap it to click round to the next game, drag
  it, or use the arrow keys. One channel hides a secret.
- **Split-flap score and best**, styled after the split-flap world clock, flipping leaf by leaf with a soft clatter.
- **Cartridge slot, alloy toggles and the den lamp:** the cartridge shows which game is in; the toggles switch sound,
  picture and the lamp, and lamp off turns the room dusky.
- **The Drawer:** the TV's settings panel, a walnut drawer lined with cream felt.
- **Switch looks mid-game:** the car's Look knob, or the Look section of the glovebox or drawer. Your game comes with
  you, paused, on the matching station or channel. Your look is remembered.
- **In the car, Brick Burst plays along too:** the ball's speed on the speedometer, balls left on the fuel gauge,
  the level on the heat gauge.
- **A best score for each game.** Your Lane Runner best from earlier versions carries over.
- **Hold to move:** holding an arrow key, an arrow button, a gamepad direction or either side of the screen keeps
  the paddle sliding. Lane Runner still moves one lane per press.
- **Sounds:** the TV's power-on, channel clicks, cartridge clunk and flap clatter, and square-wave blips for Brick
  Burst, all made in code.
- **Fonts:** Jost for the TV's labels and Bebas Neue for its flaps and cartridge, self-hosted.
- **Under the hood:** one core now owns the games, controls, settings and sound, and each look plugs into it.
  The game screen moved to `js/engine/screen.js`.
- **Checks:** Brick Burst's rules are tested, including a five-minute game that never lets the ball escape the
  walls. The TV's colour pairs are tested for WCAG AA with the lamp on and off, and every screen in both looks passes
  axe-core against WCAG 2.2 AA with no issues.

## v0.2.0 (2026-12-23)

**Install it like an app, and play offline.**

- **Installable:** a name, a full-screen display and a new app icon (a chrome-ringed gauge with the Hi-Fi script).
  Add it to your home screen from Safari's Share menu, Chrome's menu, or the glovebox's new Install button.
- **Offline play:** after your first visit every file is saved on your device. Each release saves its files under
  its own version and clears out the old ones. A test checks the saved file list against the repo.
- **Screen stays awake** while you're playing, and sleeps again when you pause or stop.
- **Comfort switches:** screen shake (and vibration on a crash, on Android) and flashing each have their own switch
  in the glovebox. With flashing off, text holds steady and the car dims instead of blinking after a crash.
- **Accessibility audit:** every screen passes axe-core against WCAG 2.2 AA with no issues. The ignition screen is
  now a named region, and the skip link is a full 44 px tall.
- **Favicon:** redrawn as the new gauge icon.

## v0.1.0 (2026-12-23)

**Lane Runner is playable.** The first game is on 88.1, and the whole dashboard plays along.

- **Lane Runner:** steer between three lanes and dodge the traffic. Three lives, fuel cans that give one back, laps
  every kilometre, and six levels from 100 to 200 km/h.
- **Fair by design:** traffic never fills all three lanes, and each new gap is within one lane of the last, so
  there is always a way through you can reach.
- **The dash plays along:** speed on the speedometer, lives on the fuel gauge, the level on the heat gauge, and the
  lap, best and low fuel lamps. The odometer counts the distance you really drive.
- **Game over and new best** in amber segment digits, with a chime for a new best. Your best is saved on your device.
- **Engine:** the rules run in fixed 60th-of-a-second steps, so the game plays the same on every screen.
- **Every way to play:** arrow keys, Space and Escape; the steering and Start buttons; tapping either side of the
  screen; and gamepads.
- **Pauses by itself** when you open the glovebox, switch tabs or tune away.
- **Sound:** an engine note that rises with your speed, plus crash, fuel, lap and level sounds.
- **Layout:** the steering row now sits right under the screen on every size, and phones show Score and Best side
  by side, so everything you need while playing fits on one phone screen.
- **Tests:** the game's rules are tested with a seeded random generator, including the fairness rules.

## v0.0.2 (2026-12-22)

**The Night drive dashboard, built.** The holding page is replaced by a working 70s car dashboard.

- **Ignition:** turn the key to start, with a starter whirr, a bulb check of the warning lamps and a needle sweep.
- **FM tuner:** drag, scroll or use the arrow keys. Static fills the screen and the speaker between stations.
  Four chrome preset buttons, a seek knob, and one hidden station to find.
- **Instruments:** speed, fuel and heat gauges whose needles land exactly on the marks, rolling tape counters for
  the score and best, and four warning lamps.
- **Switches:** sound, screen glow and scanlines, and the lights. Lights off gives a sunlit day look.
- **Odometer and trip meter:** the odometer is saved on your device; the trip counts this session.
- **Glovebox:** settings, looks, trip reset, controls and credits, in a glovebox that drops open.
- **Sound made in code:** starter, idle, static, clunks, ticks, a latch and a chime. No audio files.
- **Every screen:** full dash on desktop, a tighter dash on tablets, and on phones the screen on top with big
  steering buttons below.
- **Real materials:** a stitched leather instrument hood, a walnut veneer fascia with a chrome trim strip, a
  leather-lined glovebox with a walnut lid, and wood-rim steering buttons. All drawn in CSS, no images.
- **Spacing by rule:** one 8-point scale, gaps that grow with the level of grouping, corners that run parallel,
  and the radio and switch row aligned to one width.
- **Demo screen:** each station shows a demo or title card until its game arrives.
- **Accessible:** the tuner is a real slider for screen readers, switches report their state, Reduce Motion is
  respected, and both the night and day colours pass WCAG AA. The tests check them.
- **Fonts:** Michroma, Oswald and Yellowtail added; Righteous removed.

## v0.0.1 (2026-12-18)

**The repo is set up, with a holding page live in the car dashboard look.**

- **Holding page** with the FM game tuner, the four stations to come and the two-tone diagonal footer. It fits any
  screen from a phone to a wide desktop.
- **Self-hosted fonts:** Righteous for titles, VT323 for screens and readouts, and Space Mono for small print, all
  under the SIL Open Font License.
- **Security from day one:** a strict Content Security Policy, nothing loaded from other sites, no cookies.
- **Checks on every pull request:** the standard files are present, the page has no outside or inline scripts, the
  car dashboard colours pass WCAG AA, and the version matches this changelog.
- **Repo standards:** README, MIT licence, security policy, contributing guide, issue and pull request templates,
  and Dependabot for GitHub Actions.
