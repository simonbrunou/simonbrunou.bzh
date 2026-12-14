# Replace Iris with a recruiter-first, product-led design

[ADR 0003](0003-workbench-homepage.md) supersedes the Bands layout on the homepage and the single colour mode on the homepage and 404.

Iris, the purple-to-pink design approved in May 2026 (`docs/superpowers/specs/2026-05-16-engineering-elegant-redesign-design.md`), reads as AI-generated: its palette, gradient text, gradient washes, glow shadows, Inter body text, uppercase mono section labels and card grids are the defaults AI site generators produce. We replace it on all three surfaces (homepage, 404 page, CV) with a design built for the Visitor, a recruiter or client skimming for about 30 seconds. The featured projects (Diversif and Cinder) lead the homepage, followed by experience, a compact facts block and contact. Each surface commits to one colour mode with no theme toggle, Brittany appears as text only, and the Iris patterns above are banned.

Unlike the Iris spec, this is also a content change: the EN and FR copy is rewritten in first person, with facts instead of self-praise and French written as French, while dates, employers and stacks stay as they are.

## Considered options

- **Polish Iris.** Rejected: the AI look comes from the brief itself, so refining it keeps the look.
- **Brittany as the visual motif** (flag, triskell, granite and sea imagery). Rejected: regional symbols read as souvenir branding. The identity comes from the featured projects and from restraint instead.
- **Climbing-guidebook topo** (career drawn as one route up a crag). Built and reviewed as a prototype, and rejected by Simon in favour of Bands. It is kept on the `prototype/replace-iris` branch.

## Chosen direction

Of the four prototypes (Rail, Bands, Document, Topo), Simon chose **Bands**. Each featured project fills a full-width band in its own app's colours (Diversif peach and sage, Cinder near-black and ember orange), with oversized screenshots bleeding off the edge. Names and headings are set in Big Shoulders Display, on a stone-grey ground, with an ink-black contact block at the end. Experience, facts and contact are redesigned to the same standard as the project bands, and the text face is replaced because the first pairing read as stock.
