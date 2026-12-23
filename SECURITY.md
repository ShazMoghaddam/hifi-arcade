# Security policy

Hi-Fi Arcade is a static web page with no server, no accounts and no data collection. High scores and settings are
kept only in your browser.

## Supported versions

Only the latest version on the `main` branch, which is what's live at
[shazmoghaddam.github.io/hifi-arcade](https://shazmoghaddam.github.io/hifi-arcade/), is supported.

## Reporting a vulnerability

Please report it privately, not in a public issue.

1. Open the [Security tab](https://github.com/ShazMoghaddam/hifi-arcade/security) and press **Report a vulnerability**, or go straight to [a new advisory](https://github.com/ShazMoghaddam/hifi-arcade/security/advisories/new).
2. Describe the problem and the steps that show it.

You'll get a reply within 7 days. Once the problem is confirmed, I'll agree a fix and a disclosure date with you, and
credit you in the advisory and the changelog unless you'd rather stay anonymous.

## Scope

In scope:

- The app in `index.html`, `sw.js`, `manifest.webmanifest`, `css/`, `js/` and `assets/`, for example anything that could run script from outside the
  page, or anything that sends data off the device.
- The workflows in `.github/workflows/`.

Out of scope:

- GitHub Pages itself. Please report problems there to GitHub.
- Editing your own high scores in your browser's storage. They never leave your device, so there's nothing to protect.
- A game glitch. That isn't a security issue, but please
  [report it here](https://github.com/ShazMoghaddam/hifi-arcade/issues/new?template=bug.yml).

---

Created by **Shaz Moghaddam** · London
[Website](https://shazmoghaddam.github.io) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam)
