# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The Visitor: a recruiter or prospective client who already has Simon Brunou's name or CV, often from an email or a LinkedIn message. They skim the homepage for about 30 seconds, then either email Simon or download the CV. Secondary: people arriving from Diversif, Cinder or Tisanerie.

## Product Purpose

simonbrunou.bzh is Simon's personal site: a homepage, a 404 page and a downloadable CV, all generated from one shared data file (`data.js`). It exists to make the Visitor want to get in touch, and to hand them the CV. Success is an email or a CV download after a short visit.

## Positioning

Two things another fullstack developer could not easily claim together:

- **He stays and maintains.** Eight years on one product line at BYSTAMP (2017 to 2025), across every layer of the software around a connected signing stamp, while training apprentices.
- **He ships whole products alone.** In 2026 he built and shipped Diversif, Cinder and Tisanerie himself, from data model to interface to self-hosted deployment.

## Operating Context

- The Visitor often has the CV PDF open in another tab and compares the two.
- Language: English and French, switchable on the homepage. The CV PDF is French only.
- Simon lives in Saint-Nolff, near Vannes, in Brittany.

## Capabilities and Constraints

- Static site served by a small Node/Hono server with a per-request CSP nonce (`script-src` allows only the nonce). Vanilla HTML, CSS and JS, no bundler. `npm test` checks the server's responses in-process, and the shape of `data.js` and the rules derived from it. The server serves every `images/*.webp` and `fonts/*.woff2` it finds at boot, plus a named list of root files, and refuses to boot when `data.js` or the stylesheet names a file it does not serve.
- The CV PDF is rendered at build time from `pdf-template/` with Puppeteer and committed.
- Cloudflare Rocket Loader and Auto Minify must stay off (they break the CSP).

## Brand Commitments

- Voice: first person, short plain sentences, facts instead of self-praise ("committed", "motivated" and "passionate" are out), no exclamation marks, no em dashes. French is written as French, not translated line by line.
- Brittany appears as text only (place names), never as symbols or imagery.
- The Iris patterns listed in `docs/adr/0001-replace-iris.md` are banned.
- The homepage and 404 follow the Visitor's system colour preference. The French CV keeps its print palette.

## Evidence on Hand

- `data.js`: experience (Medaviz since June 2026, BYSTAMP 2017 to 2025 with its internship first, a 2025 startup contract), education, skills, spoken languages, interests (homelab, coffee, cycling, climbing).
- Diversif: live at https://diversif.app (interface in French), source at https://github.com/simonbrunou/diversif.
- Cinder: public GPLv3 repo at https://github.com/simonbrunou/cinder, v3.0, over 1,100 commits since June 2026. No public demo.
- Tisanerie: live at https://tisanerie.app.
- The four screenshots in `images/` were captured on 2026-12-14. Diversif's home page and allergen guide come from the live site. Cinder's Series tab and admin dashboard come from a local build with sample data and email addresses hidden. The JSON files beside the WebPs record the sources.
- `photo.png` is 76×76 px. No larger photo is available yet.
- The computer and three spot drawings are generated illustrations. The WebP sidecars record their origin.
- No testimonials, client names or metrics exist. Do not invent any.

## Product Principles

1. The Visitor's 30 seconds decide everything: the email and the CV are always one step away.
2. Show shipped work, not adjectives: the projects and the years carry the claims.
3. Every fact matches `data.js` and the project repos.
4. English and French are equals.
