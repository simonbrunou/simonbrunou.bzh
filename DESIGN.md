---
name: simonbrunou.bzh
description: Simon Brunou’s bilingual portfolio. A cobalt desktop computer on warm paper introduces a compact index of his projects.
colors:
  paper: "#faf9f4"
  ink: "#171922"
  cobalt: "#143fe1"
  secondary: "#494b54"
  rule: "#cecec7"
typography:
  display:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "min(6.6vw, 96px)"
    fontWeight: 735
    lineHeight: 1.05
    letterSpacing: "-0.065em"
  headline:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "clamp(34px, 3.2vw, 48px)"
    fontWeight: 680
    lineHeight: 1.05
  body:
    fontFamily: "DM Sans, sans-serif"
    fontSize: "17px"
    lineHeight: 1.55
rounded:
  control: "9px"
spacing:
  max-width: "1240px"
  section: "96px"
components:
  button-solid:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "13px 22px"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "13px 22px"
---

# Workbench

[ADR 0003](docs/adr/0003-workbench-homepage.md) records the choice of
Workbench. The Visitor has about 30 seconds. Give them Simon’s name,
location, role and contact options before they start exploring.

## Homepage

- Use the self-hosted DM Sans variable face. Set the name tightly in ink.
  The blue stop, signature and underline echo the ink of the computer.
  Keep headings in sentence case and skills in their official casing.
- Keep the header and main column aligned, up to 1240px wide. At 700px
  and below the computer follows the introduction and actions. Keep the
  email and French CV together and repeat both in the footer.
- Use hairline rules between rows. The project name and one short caption
  identify each project. Put the summary, stack, links and any screenshots
  inside the disclosure. Each screenshot opens in a dialog.
- Give each employer a row with dates and summary. Expand it to see the
  positions, oldest first. Place the photo beside the longer biography.
  Group skills, education and languages in the last disclosure.
- Use brief feedback on hover and disclosure. Disable transitions when
  reduced motion is requested. Keep visible focus, both languages and the
  restrictions on Iris patterns in ADR 0001.
- Follow the system colour preference. In dark mode use charcoal
  (`#14161d`), warm white (`#f5f4ed`) and blue (`#8caaff`). Blend the
  light strokes of the drawings into the dark page with `screen`. Keep
  the photo and app screenshots in their original colours.

## Adding work

Add the bilingual caption and summary, year, stack and links to the project
in `data.js`. For a Featured project add details, the CV strip palette
(`ground`, `text`, `accent`) and screenshots with dimensions and English and
French alt text. Keep WebP files in `images/` with provenance sidecars.
List new routes in `test/site.test.js`. The current three spot drawings
share `projects.webp`. Their positions in `styles.css` follow project IDs.
A new row can start without a drawing.

## CV and 404

These retain Big Shoulders Display and Besley. The 404 uses stone in light
mode and ink in dark mode, with a dark footer in both. Each Featured
project has a strip in its own colours on the French CV. The Main job
has the slate strip. Keep the
three A4 pages in order (profile and projects, experience, then skills,
education, languages and interests). Move content between pages if the
render check reports overflow. Keep the type sizes.
