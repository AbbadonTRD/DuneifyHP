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
  var loading = document.getElementById('loading');
  var bar = document.getElementById('bar');
  // GitHub Pages lets browsers keep a page for 10 minutes: an older index.html may meet this script, so a missing
  // element must not break it.
  var slow = document.getElementById('slow') || document.createElement('span');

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
    skip.hidden = s !== 'play' && s !== 'wait'; // a way out while the film is held back, too
    replay.hidden = s !== 'end';
    if (s !== 'wait') showLoading(false);
  }

  // The quiet "Loading" with its bar. Where a share of the film is known (the load gate) the bar fills; where it is
  // not (nothing has arrived yet, or a film that was told to play does not move) a light sweeps across it instead of
  // an empty bar standing there. After NOTE_AFTER ms of this the page says why it takes so long and what helps.
  var NOTE_AFTER = 20000;
  function showLoading(on, plain, long) {
    loading.hidden = !on;
    loading.classList.toggle('plain', !!plain);
    if (plain) bar.style.transform = '';
    slow.hidden = !(on && long);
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

  // ---- Load gate ----------------------------------------------------------------------------------------------
  // The films are heavy (12 to 14 Mbit/s on average), more than many lines deliver. Played the moment they arrive
  // they stop and start again. So the film is held back (data-state="wait") until what is loaded, plus what keeps
  // arriving at the speed measured so far, stays ahead of what the playhead needs; then it runs through. If the line
  // is too slow even for a sensible wait, Skip is on screen. Nothing is sent anywhere: the speed is read from the
  // video element's own buffered ranges.
  //
  // Share of the file needed to play up to second n (ffprobe on the shipped films). The data rate is far from flat:
  // about 2 Mbit/s for the first 3 s, up to 34 Mbit/s around second 4, about 5 at the end. So buffered seconds alone
  // would mislead; shares of the file do not. Another film length makes the table useless: then a flat rate is assumed.
  var BYTES = {
    landscape: [0, .006, .013, .032, .117, .258, .337, .412, .483, .543, .596, .646, .726, .775, .799, .821, .889, .925, .948, .969, .99],
    portrait: [0, .007, .013, .032, .121, .262, .34, .415, .486, .552, .612, .667, .738, .784, .807, .83, .894, .922, .945, .968, .99]
  };
  var PROFILE_LEN = 20.5;
  var duration = 0;
  var meter = 0;       // timer: reads the loading speed
  var gate = 0;        // timer: decides when the held film may start
  var samples = [];    // [ms, share of the file loaded] over the last few seconds
  var giveUp = false;  // the browser stopped fetching while held: it plays on its own, as it did before this gate
  var heldAt = 0, lastGrowth = 0, lastEnd = 0, progress = 0;
  var since = 0;       // when the current stretch of waiting began (the note after NOTE_AFTER counts from here); 0 = not waiting
  var lastRate = null; // share of the file per second, last measured while data was arriving

  function share(t) {
    if (!(duration > 0)) return 0;
    t = Math.max(0, Math.min(duration, t));
    if (Math.abs(duration - PROFILE_LEN) > 0.3) return t / duration;
    var tab = BYTES[film], i = Math.floor(t);
    if (i >= 20) return tab[20] + (1 - tab[20]) * Math.min(1, (t - 20) / (duration - 20));
    return tab[i] + (tab[i + 1] - tab[i]) * (t - i);
  }

  // What "loaded up to second t" means depends on the engine. Chromium spreads the bytes it has received evenly
  // over the film's length (measured against the bytes a test server sent: 14.5 % of the bytes is reported as
  // 14.5 % of the time, 34 % as 34 %, whatever the picture needs). Other engines map bytes to time through the
  // film's index, so for them the table above holds. Not tested outside Chromium.
  var BLINK = /Chrome\//.test(navigator.userAgent);
  // iPhone and iPad: Replay loads the film afresh there (see fresh). The gate runs there too, but Safari there often
  // loads nothing while the film is held, and that was not tested on a device. So the gate waits a little longer
  // than elsewhere for the first data; if none comes it lets the film play on its own, as it did before the gate,
  // and the start watch below is the safety net.
  var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var STUCK_AFTER = IOS ? 8000 : 3000; // held, and no growth for this long: the browser has stopped fetching
  function loadedShare(t) { return BLINK ? Math.max(0, Math.min(1, t / duration)) : share(t); }

  // End (in seconds of film) of the loaded stretch that holds the playhead; 0 when the playhead is outside any.
  function loadedTo() {
    var b = video.buffered, t = video.currentTime;
    for (var i = 0; i < b.length; i++) if (b.start(i) <= t + 0.25 && b.end(i) >= t) return b.end(i);
    return 0;
  }

  function measure() {
    var b = video.buffered;
    if (!(duration > 0) || !b.length) return;
    var end = b.end(b.length - 1), now = performance.now();
    samples.push([now, loadedShare(end)]);
    while (samples.length > 2 && now - samples[0][0] > 5000) samples.shift();
    rate(); // keep the last rate current, also once the browser has stopped fetching
    if (end >= duration - 0.1) { clearInterval(meter); meter = 0; } // all there: nothing left to measure
  }

  // Share of the file arriving per second over the last 5 s while it was arriving; null until about a second has
  // been seen. A stretch at the end where nothing arrived is left out: the browser may simply have stopped
  // fetching (Chromium does once about half the file is in while the film is paused), which says nothing about the
  // line. The last rate seen while data was coming is kept.
  function rate() {
    var n = samples.length;
    if (n < 2) return lastRate;
    var last = n - 1;
    while (last > 0 && samples[last][1] <= samples[last - 1][1] + 1e-6) last--;
    var dt = (samples[last][0] - samples[0][0]) / 1000, gain = samples[last][1] - samples[0][1];
    if (dt >= 1.2) lastRate = Math.max(0, gain / dt);
    else if (gain >= 0.15) lastRate = gain / Math.max(dt, 0.5); // a burst too short to time: plainly fast enough
    return lastRate;
  }

  // 1 when the film can run to the end without stopping, else how far it is (0 to 1). For every second still to
  // play it asks: does the share loaded by then (loaded now plus the measured rate, a tenth less to be safe) cover
  // the share the playhead needs a second later? What the playhead needs is always counted in real bytes.
  function readiness() {
    if (!(duration > 0)) return 0;
    var cur = video.currentTime, end = loadedTo();
    if (end >= duration - 0.1) return 1;
    var rf = rate();
    if (rf === null) return 0;
    var have = loadedShare(end), eff = rf * 0.9, worst = 0;
    for (var t = 0; t <= duration - cur; t += 0.25) worst = Math.max(worst, share(cur + t + 1) - eff * t);
    return worst <= have ? 1 : Math.max(0, have / worst);
  }

  function stopGate() { clearInterval(gate); gate = 0; }

  function go() {
    video.volume = 1;
    video.muted = !soundOn;
    setState('play');
    var p = video.play();
    if (p && p.catch) p.catch(refused);
    watchStart();
  }

  // ---- Start watch --------------------------------------------------------------------------------------------
  // A film that was told to play must never leave a dead black screen. When the playhead does not move for a second
  // and a half the page says Loading (the bar sweeps); after 20 s it adds what helps; after 6 s a film of which
  // nothing at all has arrived is loaded afresh and told to play again (one that is arriving is left alone: starting
  // over would throw the download away); after a minute the page gives up and shows the end picture, where Replay is.
  // The playhead is only judged while the page is visible: a locked phone pauses the film, and the clock starts again
  // when the page comes back.
  var STALL_SHOW = 1500, STALL_RETRY = 6000, STALL_GIVE_UP = 60000;
  var watch = 0, lastT = 0, lastMove = 0, retried = false;

  function stopWatch() { clearInterval(watch); watch = 0; }

  function watchStart() {
    stopWatch();
    lastT = video.currentTime;
    lastMove = performance.now();
    retried = false;
    watch = setInterval(tick, 500);
  }

  function tick() {
    if (state() !== 'play') { stopWatch(); return; }
    var now = performance.now(), t = video.currentTime;
    if (document.visibilityState === 'hidden') { lastMove = now; return; }
    if (Math.abs(t - lastT) > 0.01) { // it moves
      lastT = t;
      lastMove = now;
      since = 0;
      if (!loading.hidden) showLoading(false);
      return;
    }
    var idle = now - lastMove;
    if (!since) since = lastMove;
    if (idle > STALL_SHOW) showLoading(true, true, now - since > NOTE_AFTER);
    if (idle > STALL_RETRY && !retried) {
      retried = true;
      if (t < 0.5 && !video.buffered.length) fresh(); // nothing arrived at all: start over from a clean element
      video.volume = 1;
      video.muted = !soundOn;
      var p = video.play();
      if (p && p.catch) p.catch(refused);
    }
    if (idle > STALL_GIVE_UP) finish(false);
  }

  document.addEventListener('visibilitychange', function () { lastMove = performance.now(); });

  // Back to a clean element: it starts at 0 and fetches again, like on the first visit. On iPhones an element that
  // has played and is then seeked back to 0 shows nothing or stalls (WebKit bug 225963 and relatives, still seen on
  // iOS 17); a fresh load does not. It also lets Replay try again after an error.
  function fresh() {
    video.pause();
    video.load();
    samples = [[performance.now(), 0]];
    lastRate = null;
    if (!meter) meter = setInterval(measure, 250);
  }

  function check() {
    if (state() !== 'wait') { stopGate(); return; }
    var now = performance.now(), end = loadedTo(), ready = readiness();
    if (end > lastEnd + 0.05) { lastEnd = end; lastGrowth = now; }
    // The browser stopped fetching while paused (Chromium does at about half the file), or the wait is absurd:
    // let it play on its own, as before the gate. Loading goes on once it plays.
    // While the browser says it is still fetching (networkState 2) a gap in growth is the line, not a browser that gave
    // up: keep waiting, up to 30 s without any growth, and in any case 90 s.
    var fetching = video.networkState === 2;
    var stuck = (now - heldAt > STUCK_AFTER && now - lastGrowth > STUCK_AFTER && !fetching) ||
      now - lastGrowth > 30000 || now - heldAt > 90000;
    if (ready >= 1 || stuck) {
      if (ready < 1) giveUp = true;
      stopGate();
      go();
      return;
    }
    progress = Math.max(progress, ready);
    bar.style.transform = 'scaleX(' + progress.toFixed(3) + ')';
    // A short wait shows nothing. Until the first share is known the bar sweeps instead of standing empty.
    if (now - heldAt > 800) showLoading(true, progress < 0.015, now - since > NOTE_AFTER);
  }

  function hold() {
    stopGate();
    stopWatch();
    setState('wait');
    heldAt = lastGrowth = performance.now();
    if (!since) since = heldAt;
    lastEnd = loadedTo();
    progress = 0;
    bar.style.transform = 'scaleX(0)';
    gate = setInterval(check, 250);
    check();
  }

  // Starts the film now if it can run through, otherwise holds it back. Runs inside the click handler.
  function begin() {
    stopGate();
    if (readiness() >= 1) { go(); return; }
    // One play() inside the click, stopped at once, so the later play() is still allowed with sound.
    var unlock = video.play();
    video.pause();
    if (unlock && unlock.catch) unlock.catch(function () {});
    hold();
  }

  video.addEventListener('loadedmetadata', function () {
    if (video.duration > 0 && isFinite(video.duration)) duration = video.duration;
  });

  // Starved while playing (the line slowed down): stop and refill once, instead of stop and go again and again.
  video.addEventListener('waiting', function () {
    if (state() !== 'play' || giveUp || video.ended || video.seeking) return;
    video.pause();
    hold();
  });

  // The film gets its src only here, so a returning or reduced motion visit never downloads it.
  function arm() {
    if (video.getAttribute('src')) return;
    video.preload = 'auto';
    video.src = source();
    samples = [[performance.now(), 0]]; // nothing loaded at the start, so even a burst shows as a rise
    lastRate = null;
    if (!meter) meter = setInterval(measure, 250);
  }

  // Must run synchronously inside a click handler: browsers only allow sound with a user gesture.
  function play() {
    arm();
    since = 0;
    cancelAnimationFrame(fade);
    video.volume = 1;
    video.muted = !soundOn;
    giveUp = false;
    begin();
  }

  function refused(err) {
    if (state() !== 'play') return; // skipped while play() was pending: that rejection is expected
    if (err && err.name === 'AbortError') return; // our own load() or pause() cut it short: the next play() carries on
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
    stopGate();
    stopWatch();
    since = 0;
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
    var loaded = !!video.getAttribute('src');
    arm();
    // Seeking an element that has played back to 0 is instant from the buffer, except on iPhones (see fresh).
    if (loaded) { if (IOS || video.error) fresh(); else video.currentTime = 0; }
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
    if ((e.key === 'Escape' || e.key === 'Esc') && (state() === 'play' || state() === 'wait')) finish(true);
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
