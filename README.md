<a href="https://duneify.com"><img src=".github/assets/banner.webp" alt="Duneify: a site about owning your data, opened by a film made in Blender" width="100%"></a>

<p align="center">
  <a href="https://duneify.com"><b>Website</b></a> &nbsp;·&nbsp;
  <a href="#before-and-after">Before and after</a> &nbsp;·&nbsp;
  <a href="#the-plan">The plan</a> &nbsp;·&nbsp;
  <a href="#how-the-film-is-made">How the film is made</a> &nbsp;·&nbsp;
  <a href="#thanks">Thanks</a> &nbsp;·&nbsp;
  <a href="#run-it-locally">Run it locally</a>
</p>

<br>

Duneify is the home of my self-hosted home lab. There is no public link to it: you arrive because someone handed you the address.

The site is being rebuilt around one idea. The internet is a dead desert, the data is the sand, and everyone with a harvester wants it. Duneify is the place where one person harvests their own, and builds things for other people that take nothing from them. The line the film ends on is the whole argument: **Own your data. Don't let it be reaped.**

Today, [duneify.com](https://duneify.com) shows a transition page while the real site is built. It is one 20 second film of an old computer with a "NO SIGNAL" screen, rendered in Blender. A click on Enter starts it with sound, and Skip is on screen while it plays.

<br>

## Before and after

<img src=".github/assets/before-after.webp" alt="Before: the first Duneify gate, a particle cloud with the question How did you find this site. Now: the transition page, a Blender film of a retro computer showing NO SIGNAL." width="100%">

The first version was a particle cloud that asked "How did you find this site?". It is still in the `main` branch as a React app. The transition page replaces it on the live domain and is served from the branch `uebergang`: one film, three small files, nothing else.

<details>
<summary>The first version on a desktop and a phone</summary>
<br>
<img src=".github/assets/screens.webp" alt="The first Duneify gate on a desktop browser and on a phone" width="100%">
</details>

<br>

## The film in four frames

<img src=".github/assets/filmstrip.webp" alt="Four frames of the film: the computer coming out of the dark, the NO SIGNAL screen, the title Site currently rebuilding, and the last card" width="100%">

The film starts in the dark and zooms toward a retro computer. Two short glitches cut the picture, first into "SITE CURRENTLY REBUILDING", then into "OWN YOUR DATA. DON'T LET IT BE REAPED." Two small lines are typed out at the foot of the last card.

<br>

## The plan

| Step | What | State |
| --- | --- | --- |
| 1. Transition page | One film, sound on a click, a Skip button, no third-party requests | Live |
| 2. The scroll story | One continuous flight told in chapters, from an old television alone in the dark to a sunrise with no reaping of data | Draft: outline and opening written, not built into the site |

Phones get their own cut. A screen that is taller than wide plays a portrait film (1080 by 1920, same story and sound, rendered again from the same camera in its own 9:16 frame, so nothing is stretched or cropped to fit). Everything else plays the landscape film. Adding `?film=landscape` or `?film=portrait` to the address forces one, so both stay online side by side.

### Rules the site keeps

| Rule | What it means |
| --- | --- |
| Nothing from third parties | No CDN, no analytics, no external fonts. The page loads only its own files. |
| Sound only on request | Browsers block autoplay with sound, so Enter is a real click that starts picture and sound together. |
| A way out | Skip is on screen while the film plays. |
| Smooth playback | The film is held back until it can run through without stopping. On a slow line the page shows Loading instead of a stuttering film. |
| Dark stays dark | The film keeps its grain through the encode. Smooth black turns into blocks. |

<br>

## How the film is made

<table>
  <tr><td><sub>MODEL AND RENDER</sub></td><td>Blender 5.2 with Cycles. The retro computer is described in a file of measurements and built from it in code. Six zoom levels, each 3584 by 2000, joined into one continuous zoom.</td></tr>
  <tr><td><sub>LOOK</sub></td><td>Python with NumPy and Pillow: the CRT screen, the glitches, film grain and the typed lines.</td></tr>
  <tr><td><sub>SOUND</sub></td><td>CC0 samples (Kenney, unicaegames) plus sounds synthesised with NumPy, timed to the frame where the picture changes.</td></tr>
  <tr><td><sub>ENCODE</sub></td><td>ffmpeg, x264 with <code>-tune grain</code> and CRF 19, encoded from a lossless render, the first 4.6 seconds at a fixed QP of 17. 20.5 s at 24 fps. Landscape 1792 by 1000, 30.2 MB. Portrait 1080 by 1920, 34.7 MB, H.264 level 4.1 so older phones play it.</td></tr>
  <tr><td><sub>PAGE</sub></td><td>Static HTML, CSS and JavaScript. No build step, no libraries.</td></tr>
  <tr><td><sub>HOSTING</sub></td><td>GitHub Pages with the custom domain duneify.com.</td></tr>
</table>

A near-black film breaks first. At a normal bitrate the encoder takes the film grain for noise and smooths it away, and the black turns into visible blocks. The film is encoded from the lossless render to keep the grain, and the opening, where the light is lowest, gets extra bits. The previous version of the film is kept under the tag `film-v1-grain-zone-q15`.

<br>

## Thanks

Thank you to Kenney and unicaegames. Their free CC0 sounds are in the film. CC0 asks for no credit, and they get it anyway.

- **Kenney**: [Impact Sounds](https://kenney.nl/assets/impact-sounds) for the heavy hits under both titles, and [Interface Sounds](https://kenney.nl/assets/interface-sounds) for the grains inside the two glitches.
- **unicaegames**: [Keyboard Soundpack #1](https://opengameart.org/content/keyboard-soundpack-1-typing-and-single-keystrokes) for the key presses while the lines are typed.

Everything else you hear is synthesised in the build.

<br>

## Run it locally

The transition page needs a static server that answers range requests with 206. nginx and Caddy do. `python -m http.server` does not, and Safari then refuses to play the film.

```bash
git clone --branch uebergang https://github.com/AbbadonTRD/DuneifyHP.git duneify-transition
cd duneify-transition
caddy file-server --listen :8080
```

Then open `http://localhost:8080`.

The first version, from the `main` branch:

```bash
git clone https://github.com/AbbadonTRD/DuneifyHP.git
cd DuneifyHP
npm ci
npm run dev
```

Then open `http://localhost:5173`.

<br>

<sub>Designed and built by <a href="https://github.com/AbbadonTRD">Tiago Cevallos</a> in Switzerland. The hardware lives in a 32 U rack at home.</sub>
