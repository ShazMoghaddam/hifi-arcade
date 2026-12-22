# Changelog

All notable changes to Hi-Fi Arcade are listed here. Versions follow [semantic versioning](https://semver.org/).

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
