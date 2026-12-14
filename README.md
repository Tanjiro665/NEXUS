# NEXUS — Portable Web Desktop

NEXUS is a responsive, installable Progressive Web App (PWA) that simulates a compact desktop environment on phones and computers.

## Included features
- Responsive desktop-style home screen and app launcher
- Files workspace: add local files for the current session and download them
- Notes with automatic local saving
- Simulated terminal with safe built-in commands
- Calculator
- Settings and app information
- Install prompt support and offline app shell through a service worker

## Run locally
A PWA must be served from `localhost` or a secure HTTPS origin for installation and service workers. Opening `index.html` directly is preview mode only.

For local development, use a static server such as VS Code Live Server, or:
```bash
python -m http.server 8000
```
Then open `http://localhost:8000`.

## Publish free with GitHub Pages
1. Create a GitHub repository and upload the contents of this folder.
2. In repository Settings → Pages, deploy from the `main` branch and `/root`.
3. Open the HTTPS Pages URL on your phone or PC.
4. Chrome/Edge: use the install icon in the address bar or menu → Install app.
5. Android Chrome: menu → Install app / Add to Home screen.

## Important limitations
NEXUS is a browser-based simulated desktop, not a real operating system. Browser security means it cannot inspect Windows processes, access arbitrary system folders, or run native shell commands. Files added in the Files app are held for the current page session; the Notes app persists text locally in the browser.
