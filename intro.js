/* Duneify intro. Plays one finished film with its sound muxed in, so picture and sound never drift:
   always this one file, never picture and audio apart. The first state is set in index.html before
   paint; this script wires the controls. */
(function () {
  'use strict';

  var root = document.documentElement;
  var video = document.getElementById('film');
  var enter = document.getElementById('enter');
  var skip = document.getElementById('skip');
  var replay = document.getElementById('replay');
  var sound = document.getElementById('sound');
  var note = document.getElementById('note');

  var DESKTOP = 'assets/film-desktop.mp4';
  var POSTER = { landscape: 'assets/poster-start.jpg', portrait: 'assets/poster-start-portrait.jpg' };
  var SEEN = 'duneify-intro-seen';
  var SOUND = 'duneify-intro-sound';
  var fade = 0;
  var still = root.classList.contains('still');

  // Storage can be blocked (private modes, strict settings); the page must still work without it.
  function load(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } }
  function save(key, value) { try { sessionStorage.setItem(key, value); } catch (e) {} }

  var soundOn = load(SOUND) !== 'off'; // default is on

  function state() { return root.getAttribute('data-state'); }

  function setState(s) {
    root.setAttribute('data-state', s);
    skip.hidden = s !== 'play';
    replay.hidden = s !== 'end';
  }

  // The name stays "Sound"; only aria-pressed changes, so a screen reader never hears the state twice.
  function showSound(on, hint) {
    sound.setAttribute('aria-pressed', on ? 'true' : 'false');
    note.hidden = !hint;
  }

  // Which film: index.html chose it before paint (html[data-film]). Without a portrait source the desktop film stays.
  var portraitSrc = video.getAttribute('data-src-portrait');
  var film = root.getAttribute('data-film') === 'portrait' && portraitSrc ? 'portrait' : 'landscape';
  root.setAttribute('data-film', film);
  video.poster = POSTER[film];

  // The end picture follows the film, not the window: a rotation must not swap it under the film.
  var endSource = document.querySelector('.screen picture source');
  if (endSource) {
    if (film === 'portrait') endSource.media = 'all';
    else endSource.remove();
  }

  function source() { return film === 'portrait' ? portraitSrc : DESKTOP; }

  // The film gets its src only here, so a returning or reduced motion visit never downloads it.
  function arm() {
    if (video.getAttribute('src')) return;
    video.preload = 'auto';
    video.src = source();
  }

  // Must run synchronously inside a click handler: browsers only allow sound with a user gesture.
  function play() {
    arm();
    cancelAnimationFrame(fade);
    video.volume = 1;
    video.muted = !soundOn;
    setState('play');
    var p = video.play();
    if (p && p.catch) p.catch(refused);
  }

  function refused(err) {
    if (state() !== 'play') return; // skipped while play() was pending: that rejection is expected
    if (err && err.name === 'NotAllowedError' && !video.muted) {
      // Sound was refused: go on silently and say so at the switch. Not saved, it was not the visitor's choice.
      soundOn = false;
      video.muted = true;
      showSound(false, true);
      var again = video.play();
      if (again && again.catch) again.catch(function () { if (state() === 'play') finish(false); });
    } else {
      finish(false);
    }
  }

  // Skip and the end share one picture: pause, then end.jpg fades over the film. No seeking,
  // so nothing has to decode a frame on demand.
  function finish(seen) {
    var wasOnSkip = document.activeElement === skip; // Skip is about to hide; hand focus on
    cancelAnimationFrame(fade);
    video.pause();
    if (still) root.classList.add('still'); // reduced motion: back to the still page with its words
    setState('end');
    if (wasOnSkip) replay.focus();
    if (seen) save(SEEN, '1');
  }

  // Unmuting mid film fades in over 300 ms so a hit on the soundtrack does not slam in.
  // (iOS ignores volume; there the switch still mutes and unmutes, only without the fade.)
  function rampUp() {
    var t0 = performance.now();
    cancelAnimationFrame(fade);
    (function step(now) {
      var k = Math.min(1, Math.max(0, (now - t0) / 300));
      video.volume = k;
      if (k < 1) fade = requestAnimationFrame(step);
    })(t0);
  }

  enter.addEventListener('click', function () {
    play();
    skip.focus(); // the Enter button is going away; keep keyboard focus on something real
  });

  skip.addEventListener('click', function () {
    finish(true);
  });

  replay.addEventListener('click', function () {
    root.classList.remove('still'); // a reduced motion visitor asked for the film, so show it
    arm();
    video.currentTime = 0;
    play();
    skip.focus();
  });

  sound.addEventListener('click', function () {
    soundOn = !soundOn;
    save(SOUND, soundOn ? 'on' : 'off');
    showSound(soundOn, false);
    if (state() !== 'play') return; // before Enter or after the end it only sets the intent
    if (soundOn) {
      video.volume = 0;
      video.muted = false;
      rampUp();
    } else {
      cancelAnimationFrame(fade);
      video.muted = true;
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && state() === 'play') finish(true);
  });

  video.addEventListener('ended', function () { finish(true); });

  // If the film cannot load, the end picture still carries every word.
  video.addEventListener('error', function () { if (state() !== 'end') finish(false); });

  showSound(soundOn, false);
  if (state() === 'start') {
    arm();
  } else {
    video.preload = 'none'; // seen this session or reduced motion: do not load until Replay
    setState('end');
  }
})();
