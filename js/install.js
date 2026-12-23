// Installing and offline play: registers the service worker, offers an Install button where the
// browser allows it, and keeps the screen awake while a game is being played.

/** Save the arcade for offline play. Only on https or this computer, as browsers require. */
export function registerOffline() {
  const secure = location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  if (!("serviceWorker" in navigator) || !secure) return;
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

/** Running from the home screen, rather than in a browser tab. */
export const installed = () =>
  matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;

/**
 * Wire the glovebox's Install button. Android and desktop Chrome and Edge offer an install
 * prompt we can show from the button; iPhone and iPad install from Safari's Share menu instead,
 * so there the glovebox explains how.
 */
export function setupInstall({ button, note }) {
  let prompt = null;
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function show() {
    if (installed()) {
      button.hidden = true;
      note.textContent = "Installed. Hi-Fi Arcade opens full screen from your home screen and plays offline.";
    } else if (prompt) {
      button.hidden = false;
      note.textContent = "Add it to your home screen: it opens full screen, like an app, and plays offline.";
    } else if (ios) {
      button.hidden = true;
      note.textContent = "On iPhone or iPad: tap Share in Safari, then Add to Home Screen. It opens full screen and plays offline.";
    } else {
      button.hidden = true;
      note.textContent = "Your browser can add Hi-Fi Arcade to your home screen or apps from its menu. Once visited, it plays offline.";
    }
  }

  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); prompt = e; show(); });
  addEventListener("appinstalled", () => { prompt = null; show(); });
  button.addEventListener("click", async () => {
    if (!prompt) return;
    prompt.prompt();
    await prompt.userChoice.catch(() => null);
    prompt = null;
    show();
  });
  show();
}

/** Keep the screen awake while you play, and let it sleep again when you stop. */
export function createWakeLock() {
  let lock = null;
  let wanted = false;
  async function take() {
    if (!wanted || lock || document.hidden || !navigator.wakeLock) return;
    try {
      lock = await navigator.wakeLock.request("screen");
      lock.addEventListener("release", () => { lock = null; });
    } catch {
      lock = null; // Not allowed here, for example on low battery: the game carries on.
    }
  }
  document.addEventListener("visibilitychange", take);
  return {
    set(on) {
      wanted = on;
      if (on) take();
      else if (lock) { lock.release().catch(() => {}); lock = null; }
    },
  };
}
