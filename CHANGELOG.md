# Changelog

All notable changes to Hi-Fi Arcade are listed here. Versions follow [semantic versioning](https://semver.org/).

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
