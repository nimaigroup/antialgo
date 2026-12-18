export function initAudioPlayers(root = document) {
  const players = Array.from(root.querySelectorAll("[data-audio-player]"));
  if (!players.length) return;

  const entries = players.map((player) => {
    const audio = player.querySelector("audio");
    const button = player.querySelector(".aa-audio-player__toggle");
    const titleEl = player.querySelector(".aa-audio-player__title");
    const fillEl = player.querySelector("[data-audio-progress]");
    const baseTitle = titleEl ? titleEl.textContent.trim() : "Audio Clip";

    const setProgress = (ratio) => {
      if (!fillEl) return;
      const clamped = Math.max(0, Math.min(1, ratio || 0));
      fillEl.style.transform = `scaleX(${clamped})`;
    };

    const syncPausedUI = (isError = false) => {
      player.dataset.state = isError ? "error" : "paused";
      if (button) {
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-label", `Play ${baseTitle}`);
      }
    };

    const syncPlayingUI = () => {
      player.dataset.state = "playing";
      if (button) {
        button.setAttribute("aria-pressed", "true");
        button.setAttribute("aria-label", `Pause ${baseTitle}`);
      }
    };

    return { audio, button, setProgress, syncPausedUI, syncPlayingUI };
  });

  const pauseOthers = (currentAudio) => {
    entries.forEach(({ audio, syncPausedUI }) => {
      if (audio && audio !== currentAudio && !audio.paused) {
        audio.pause();
        syncPausedUI(false);
      }
    });
  };

  entries.forEach(({ audio, button, setProgress, syncPausedUI, syncPlayingUI }) => {
    if (!audio || !button) return;

    button.addEventListener("click", () => {
      if (audio.paused) {
        pauseOthers(audio);
        audio.play().catch(() => {
          syncPausedUI(true);
        });
      } else {
        audio.pause();
      }
    });

    audio.addEventListener("play", () => {
      pauseOthers(audio);
      syncPlayingUI();
    });

    audio.addEventListener("pause", () => {
      syncPausedUI(false);
    });

    audio.addEventListener("timeupdate", () => {
      if (!audio.duration || !Number.isFinite(audio.duration)) return;
      setProgress(audio.currentTime / audio.duration);
    });

    audio.addEventListener("ended", () => {
      setProgress(0);
      syncPausedUI(false);
    });

    audio.addEventListener("error", () => {
      setProgress(0);
      syncPausedUI(true);
    });
  });
}