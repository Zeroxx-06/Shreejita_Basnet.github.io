/* ============================================================================
   CINEMATIC VIDEO INTRO
   ----------------------------------------------------------------------------
   - The supplied birthday video IS the opening of the website.
   - Tries autoplay WITH sound; if the browser blocks it, falls back to
     muted autoplay and shows an elegant "Enable sound" control.
   - When the video truly ends, it fades out cinematically (soft blur +
     fade) and reveals the website underneath — no click required.
   - Never loops, never replays while navigating (single-page site).
   - If the video file is missing or cannot play, the intro is skipped
     gracefully and the website is revealed instead.
   ============================================================================ */

window.IntroFlow = (function () {
  "use strict";

  const overlay   = document.getElementById("intro");
  const front     = document.getElementById("intro-video");
  const back      = document.getElementById("intro-video-back");
  const skipBtn   = document.getElementById("intro-skip");
  const soundBtn  = document.getElementById("intro-sound");
  const loading   = document.getElementById("intro-loading");

  let done = false;
  let startedPlaying = false;
  let watchdog = 0;

  function encodePath(p) {
    if (!p) return "";
    return encodeURI(p).replace(/#/g, "%23");
  }

  function isDone() { return done; }

  /* Cinematic exit: soften the video, fade the overlay, unlock the page */
  function finish() {
    if (done) return;
    done = true;
    clearTimeout(watchdog);

    try { front.pause(); back.pause(); } catch (e) { /* noop */ }

    document.body.classList.add("entered");
    document.body.classList.remove("intro-lock");
    overlay.classList.add("fading");

    if (window.Butterflies) window.Butterflies.start();

    setTimeout(function () {
      overlay.style.display = "none";
    }, 1700);

    document.dispatchEvent(new CustomEvent("intro:done"));
  }

  function onPlaying() {
    startedPlaying = true;
    if (done) return;
    if (loading) loading.classList.add("done");
    if (skipBtn) skipBtn.hidden = false;
  }

  function fallbackMuted() {
    if (done) return;
    front.muted = true;
    back.muted = true;
    const p = front.play();
    if (p && p.catch) {
      p.then(onPlaying).catch(function () {
        // Autoplay entirely unavailable — reveal the website gracefully.
        finish();
      });
    }
    if (soundBtn && front.muted) soundBtn.hidden = false;
  }

  function tryPlay() {
    const p = front.play();
    if (p && p.catch) p.then(onPlaying).catch(fallbackMuted);
    else onPlaying();
    const pb = back.play();
    if (pb && pb.catch) pb.catch(function () { /* backdrop is decorative */ });
  }

  function init() {
    if (!overlay || !front) return;

    if (!SITE.introVideo) { finish(); return; }

    const src = encodePath(SITE.introVideo);
    front.src = src;
    back.src = src;
    overlay.classList.add("active");

    front.addEventListener("playing", onPlaying);
    front.addEventListener("loadeddata", function () {
      if (loading) loading.classList.add("seen");
    });
    front.addEventListener("ended", finish);
    front.addEventListener("error", finish);

    // Watchdog — if the video cannot start within 8s, reveal the site.
    watchdog = setTimeout(function () {
      if (front.readyState < 3 && !done) finish();
    }, 8000);

    // Start as soon as the browser has enough data.
    front.addEventListener("canplay", function started() {
      front.removeEventListener("canplay", started);
      tryPlay();
    });
  }

  /* Controls */
  if (skipBtn) {
    skipBtn.addEventListener("click", function () {
      finish();
    });
  }

  if (soundBtn) {
    soundBtn.addEventListener("click", function () {
      front.muted = false;
      back.muted = false;
      soundBtn.hidden = true;
      const p = front.play();
      if (p && p.catch) p.catch(function () {
        front.muted = true;
        soundBtn.hidden = false;
      });
    });
  }

  /* Keyboard escape hatch */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && overlay.classList.contains("active") && !done) {
      finish();
    }
  });

  /* Final safety net — never trap the visitor behind a stalled intro.
     Only fires when the video never actually started playing. */
  window.addEventListener("load", function () {
    setTimeout(function () {
      if (!done && !startedPlaying) finish();
    }, 4000);
  });

  return { init, finish, isDone };
})();

IntroFlow.init();
