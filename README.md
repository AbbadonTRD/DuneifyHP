<a href="https://duneify.com"><img src=".github/assets/banner.webp" alt="Duneify, the front door to a self-hosted home lab" width="100%"></a>

<p align="center">
  <a href="https://duneify.com"><b>Website</b></a> &nbsp;·&nbsp;
  <a href="#screenshots">Screenshots</a> &nbsp;·&nbsp;
  <a href="#run-it-locally">Run it locally</a>
</p>

<br>

Duneify is the homepage of my home lab. There is no public link to it: you only arrive because someone handed you the address, and the first thing it asks is how you found it.

Behind that door sits an amber CRT terminal with a small mascot that watches and reacts, and further down the services I run myself: Jellyfin for music and film, Immich for photos, Proxmox and Portainer for the machines and containers underneath. It is meant to feel like finding a secret, not like another dashboard of tiles.

<br>

## Screenshots

<img src=".github/assets/screens.webp" alt="The Duneify entry screen on a desktop browser and on a phone" width="100%">

<br>

## Design rules

| Rule | What it means |
| --- | --- |
| The first line is the pitch | "How did you find this site?" has to feel deliberate and a little uncanny |
| The mascot is a character | It watches, blinks and reacts instead of sitting there as a logo |
| Theatre, then utility | Delight at the door, the working dashboard further in |
| Motion is optional | With reduced motion the page shows a calm, static pose and hides nothing |

<br>

## Built with

<table>
  <tr><td><sub>FRAMEWORK</sub></td><td>React 19, TypeScript, Vite</td></tr>
  <tr><td><sub>MOTION</sub></td><td>GSAP, Framer Motion</td></tr>
  <tr><td><sub>UI</sub></td><td>Tailwind CSS, shadcn/ui</td></tr>
  <tr><td><sub>HOSTING</sub></td><td>GitHub Pages with the custom domain duneify.com, deployed by GitHub Actions</td></tr>
</table>

<br>

## Run it locally

```bash
git clone https://github.com/AbbadonTRD/DuneifyHP.git
cd DuneifyHP
npm ci
npm run dev
```

Then open `http://localhost:5173`.

<br>

<sub>Designed and built by <a href="https://github.com/AbbadonTRD">Tiago Cevallos</a> in Switzerland. The hardware lives in a 32 U rack at home.</sub>
