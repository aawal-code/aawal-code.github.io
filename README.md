<p align="center"><img src="assets/banner.png" alt="Abdulaziz Awal, Junior Software Developer and Graphic Designer" width="100%"></p>

<p align="center">
<a href="https://aawal-code.github.io"><img src="https://img.shields.io/badge/Live-aawal--code.github.io-2fd97f?style=for-the-badge&labelColor=0a0e12" alt="Live"></a>
<img src="https://img.shields.io/badge/HTML-CSS-E34F26?style=for-the-badge&logo=html5&logoColor=white&labelColor=0a0e12" alt="HTML and CSS">
<img src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black&labelColor=0a0e12" alt="JavaScript">
<img src="https://img.shields.io/badge/languages-EN_%C2%B7_AR_%C2%B7_DE-4da3ff?style=for-the-badge&labelColor=0a0e12" alt="Languages">
<img src="https://img.shields.io/badge/frameworks-none-0e5c3c?style=for-the-badge&labelColor=0a0e12" alt="No frameworks">
</p>

# aawal-code.github.io

The portfolio of Abdulaziz Awal, and this repo is the site itself. One hand-coded page, **no framework, no bundler, no build step at deploy time**. It is served straight from GitHub Pages.

**Live: [aawal-code.github.io](https://aawal-code.github.io)**

<p align="center"><img src="assets/projects/portfolio-home.png" alt="Portfolio home" width="100%"></p>

## Highlights

- **Agent build intro.** On first visit, four named cursors (design, layout, type, copy) build the real first screen live, dragging corner handles to resize each layer into place. It plays once per session (`sessionStorage`), has a skip button, and is off for `prefers-reduced-motion` and `?noagent`. There is no overlay screen: the page you see being built is the page itself (`js/agent.js`).
- **3D project cylinder.** Selected work sits on a CSS-3D ring. Each project is cloned once so six faces are always visible. The radius is computed from the card width and face count, `r = (w + 22) / 2 / tan(pi / n)`. Drag, swipe, arrows and keyboard all work, with inertia and snap-to-face. The face at the front fills the detail panel below (`js/cylinder.js`).
- **Three languages, RTL included.** English, Arabic and German. `js/lang.js` rewrites every `[data-i18n]` node from the table in `js/i18n.js`, flips the document to RTL for Arabic, swaps the page title and the typed role line, and remembers the choice in `localStorage`.
- **Live project screenshots.** A GitHub Action keeps the project cards honest (see below).
- Typed role line, scroll reveal, cursor and card spotlight in `js/main.js`.

## Projects shown

<table>
<tr>
<td width="50%"><a href="https://aawal-code.github.io/zorp/"><img src="assets/projects/zorp-home.png" alt="Zorp"></a><br><b>Zorp</b>: code-learning puzzle game, JavaScript and Python run in the browser, server-counted XP. <a href="https://github.com/aawal-code/zorp">repo</a></td>
<td width="50%"><a href="https://aawal-code.github.io/chanceclub/"><img src="assets/projects/chanceclub-home.png" alt="ChanceClub"></a><br><b>ChanceClub</b>: multiplayer game with realtime rooms (React 19, TypeScript, Vite, Laravel, Postgres, WebSockets), English, Arabic and German. <a href="https://github.com/aawal-code/chanceclub">repo</a></td>
</tr>
</table>

## How it is built

| Path | Role |
| --- | --- |
| `index.html` | The whole site. English copy lives here and is the source of truth for translations |
| `css/style.css` | Theme with custom properties, grid layout, keyframe animation (~900 lines) |
| `js/main.js` | Typing effect, reveal, cursor, spotlight, CV language menu |
| `js/agent.js` | Agent build intro |
| `js/cylinder.js` | 3D project carousel |
| `js/lang.js`, `js/i18n.js` | Language switcher and translation table |
| `build/` | Python helpers that extract the English text and generate `js/i18n.js` (`i18n_build.py`) |
| `scripts/refresh-shots.sh` | Screenshot refresher used by the workflow |
| `.github/workflows/project-shots.yml` | Scheduled screenshot job |

## Auto-refreshing screenshots

`scripts/refresh-shots.sh` fetches each project's live landing page and hashes its HTML plus every local JS and CSS file it loads. If the hash differs from the one in `assets/projects/shots.json`, it takes a fresh 1440x810 headless Chrome screenshot, replaces `assets/projects/<name>-home.png` and records the new hash. The `project-shots` workflow runs it every 30 minutes (and on `workflow_dispatch` or a `project-updated` dispatch) and commits only when something changed. So when a project's landing page changes, its card here updates by itself.

```mermaid
flowchart LR
  P["Zorp / ChanceClub<br/>landing pages (live)"] -->|"every 30 min"| A["project-shots workflow"]
  A --> H{"hash of HTML + local JS/CSS<br/>differs from shots.json?"}
  H -- "no" --> N["nothing to commit"]
  H -- "yes" --> C["headless Chrome<br/>1440x810 screenshot"]
  C --> G["commit assets/projects/*.png"]
  G --> S["Projects cylinder shows the new shot"]
```

```mermaid
flowchart LR
  E["index.html<br/>English source of truth"] --> B["build/i18n_build.py"]
  B --> T["js/i18n.js<br/>EN / AR / DE table"]
  T --> L["js/lang.js<br/>rewrites data-i18n nodes,<br/>sets RTL, saves choice"]
```

## Run it locally

No dependencies.

```bash
python3 -m http.server 8000   # or: npx serve .
```

Open `http://localhost:8000`. Add `?noagent` to skip the intro.

## Stack

HTML, modern CSS (custom properties, grid, 3D transforms, keyframes), vanilla JavaScript, [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono). Hosting is GitHub Pages and the cost is $0.

## About and contact

I'm Abdulaziz Awal, a junior software developer and graphic designer in Cairo, Egypt. I work full-stack at [Digi-Sail](https://digi-sail.com) (PHP, JavaScript, TypeScript, React.js, React Native) alongside design work in Photoshop and Illustrator.

- Email: [zizoawal@icloud.com](mailto:zizoawal@icloud.com)
- GitHub: [@aawal-code](https://github.com/aawal-code)
