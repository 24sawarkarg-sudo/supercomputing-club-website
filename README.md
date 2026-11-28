# Supercomputing Club RBU — UH PCS-inspired website

A six-page responsive website for Supercomputing Club RBU, using the information architecture and restrained terminal-inspired visual language of the UH Parallel Computing Society website as a reference. This is an original implementation; it does not use UH PCS source code, name, assets or university-specific content.

## Pages

- `index.html` — Home, mission, activity cards, RBU compute infrastructure and calls to action
- `about.html` — Club introduction, focus areas and editable leadership roles
- `events.html` — Program list with category filters; proposed tracks are explicitly marked as date TBA
- `projects.html` — Project starter tracks with category filters; these are not represented as completed projects
- `membership.html` — Benefits, onboarding steps and interest-form UI
- `sponsor.html` — Partner opportunities and collaboration framework

## Run locally

No install or build process is required. Use Python 3 in this folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy for free with Cloudflare Pages

1. Create a GitHub repository and upload the contents of this folder to its root.
2. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git**.
3. Select the repository.
4. Select **None** as the framework preset. Leave the build command empty and set the output directory to `/` (repository root).
5. Deploy. Cloudflare will provide a `*.pages.dev` URL and HTTPS.

This is a static site; it does not require a server, Node.js, a paid theme or a paid animation library. Google Fonts are loaded externally, but the site falls back to system fonts.

## Before public launch — important

- Replace the temporary `SC//` mark with the club's approved logo and official wordmark.
- Add verified club social links, official contact email and the correct application/onboarding link.
- Confirm the current club leadership names, titles and photographs before filling them into `about.html`.
- Replace the date-TBA program concepts in `events.html` with approved dates, venues and registration URLs.
- Replace project starter tracks with actual approved repositories and demos as students complete work.
- Connect the membership form in `membership.html` to an approved form provider (e.g. a university-approved form or a configured form service). The current form only validates input in the browser; it does not submit, email or store applications.
- Confirm university wording and policies for the DGX B200. The homepage describes access as subject to university authorization and availability. Do not imply that the club owns the system or has an official NVIDIA partnership.
- Have the university approve branding, photography, facility references and any sponsor logos before launch.

## Editing guide

- Global colors, typography, layout, responsive behavior and components: `styles.css`
- Shared navigation, reveal animations, code-tab interactions, filters and demo-form validation: `app.js`
- Homepage background uses a real NVIDIA Blackwell B200 GPU package product image (remote image hosted by The Verge; image credited to NVIDIA). The photo has a subtle CSS float effect; it is not a fabricated 3D model.
- Page content: edit the corresponding `.html` page
- Favicon / temporary monogram: `favicon.svg`

## Technical notes

- No personal information is sent anywhere by the demo membership form.
- Animations respect `prefers-reduced-motion`.
- The homepage hero loads the actual NVIDIA Blackwell B200 package image from The Verge image CDN. The image is remotely hosted, so it requires internet access. Credit/source link is shown in the hero. Before publishing widely, confirm image reuse permissions or replace it with a club-owned/licensed copy. The site does not claim this is an interactive 3D CAD model.
- The site includes mobile navigation, keyboard focus indicators, responsive layouts, category filters and semantic page headings.
- No UH PCS assets, source code or official university materials are included.
