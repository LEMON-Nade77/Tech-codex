# Sunloop — SIP PV-T Rooftop Concept & Simulator

A simple, mobile-responsive static website for **Sunloop**, a proposed photovoltaic–thermal (PV-T) rooftop system by **Team Tech CodeX** under the **Social Innovation Program (SIP Lite)**.

The site is built around an **interactive software simulation of the prototype we have not physically built yet**. It explains the concept, lets visitors explore the modeled system, and presents the SIP research, field visit, SDG 7 alignment, and team behind it — with clear, honest labelling of what is and isn't validated.

Built with plain **HTML, CSS, and JavaScript**. No frameworks, no build step, no external dependencies, no backend.

---

## 1. What's included

```text
techcodex-website/
├── index.html                          # Single-page Sunloop SIP website + simulator markup
├── css/
│   └── styles.css                      # Sunloop visual system & responsive rules
├── js/
│   ├── simulator.js                    # Interactive PV-T model (from Sunloop_PVT_Simulator.html)
│   └── main.js                         # Mobile menu, active nav, header state
├── assets/
│   ├── favicon.svg
│   ├── docs/
│   │   └── Tech_CodeX_FinalReport.pdf  # Original 13-page SIP Lite report
│   ├── fonts/
│   │   ├── inter-latin.woff2           # Self-hosted Inter variable font
│   │   └── OFL-Inter.txt               # SIL Open Font License 1.1
│   └── images/
│       ├── field-visit-team.jpg        # Photo from the field visit
│       ├── cad-solar-office.jpg        # Photo from the field visit
│       └── og-cover.png                # Social sharing preview image
├── .nojekyll                           # Tells GitHub Pages to serve files as-is
└── README.md
```

### Website sections

1. **Hero** — “One rooftop. Two useful outputs.” plus a clear concept-stage status card.
2. **Sunloop PV–T Simulator** — weather presets, four sliders (sunlight, air temperature, loop flow, hot-water use), animated dual schematic (desktop + mobile versions), play/step/hour/reset clock, live power and tank temperature outputs, pump status, cumulative energy totals, and expandable model assumptions.
3. **How it works / Try the prototype** — three-step explanation and three guided experiments.
4. **Prototype status** — design-thinking roadmap, what the simulation shows, and what it does not establish.
5. **The SIP story** — problem framing, root cause, “How might we” statement, design targets, CAD Solar Systems field visit photos, and the stakeholder power/interest map.
6. **SDG 7** — official UN wording for Targets 7.2 and 7.3 and how the concept maps to them.
7. **Team & report CTA** — six team members, institution, mentors, and a download link to the full PDF report.

### About the simulator

The simulation logic is preserved from `Sunloop_PVT_Simulator.html`: 12 m² PV-T aperture, 150 L mixed tank, 20 °C inlet, 60 °C modeled cap with hysteresis, 45 W pump draw, and illustrative PV/thermal coefficients. **All numbers are teaching assumptions, not measured hardware performance.** The physical prototype has not been built yet; the next SIP step is to build and test one.

---

## 2. Preview locally

Because the site uses relative paths and JavaScript, open it through a small local server rather than double-clicking `index.html`:

```bash
cd techcodex-website
python3 -m http.server 8000
```

Then visit **http://localhost:8000**.

---

## 3. Publish on GitHub Pages

1. Create a new **public** GitHub repository.
2. Upload the **contents** of `techcodex-website/` so `index.html` sits at the repository root.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch → `main` → `/ (root)`** and save.
5. Your site will be live at `https://<your-github-username>.github.io/<repository-name>/`.

Alternatively, from the command line (with [Git](https://git-scm.com/) installed):

```bash
cd techcodex-website
git init
git add .
git commit -m "Publish Sunloop SIP website"
git branch -M main
git remote add origin https://github.com/<your-github-username>/<repository-name>.git
git push -u origin main
```

Then enable Pages in the repository settings as above.

All links and asset paths are relative, so the site also works inside a repository subpath.

> **Optional after publishing:** some social platforms prefer an absolute URL for the preview image. Once you know your live URL, update the `og:image` and `twitter:image` links in `index.html` from `assets/images/og-cover.png` to `https://<your-github-username>.github.io/<repository-name>/assets/images/og-cover.png`.

---

## 4. Editing the site

- **Text and section order:** `index.html`
- **Colours, spacing, responsive layout:** `css/styles.css` (colours are variables at the top)
- **Simulator behaviour and assumptions:** `js/simulator.js` (constants and `model()` at the top)
- **Mobile menu and navigation highlight:** `js/main.js`
- **Project report:** replace `assets/docs/Tech_CodeX_FinalReport.pdf` (keep the filename or update the links in `index.html`)

---

## 5. Credits

- **Team Tech CodeX** — Adiksh Shetty, Anshika H, Arpita Arun Tamse, Aryan Pai, Rakshita Shankar Palankar, Siddharth Satish Nagekar
- **Institution** — Sahyadri College of Engineering & Management (Autonomous), CI · Semester 1
- **Mentors / facilitators** — Shreyas K M, Sushma Mendon, Nandesh
- **Programme** — Social Innovation Program (SIP Lite)
- **Font** — [Inter](https://rsms.me/inter/), licensed under the SIL Open Font License 1.1 (`assets/fonts/OFL-Inter.txt`)
- **Background reading** — U.S. Department of Energy (PV-T systems) and Pacific Northwest National Laboratory (solar water heating), linked in the site's model notes
