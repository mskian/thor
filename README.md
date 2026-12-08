# ThorName

An unofficial Thor-inspired poster and mobile wallpaper studio. Create personalized cinematic artwork directly in your browser using Vite, TypeScript, Tailwind CSS 4 and HTML Canvas. No backend, account, analytics or image uploads.

## Features

- Three Thor artwork presets and ten cinematic atmospheres inspired by Asgard, lightning, Bifrost and Ragnarok.
- Ten artwork fonts: Geist Mono, Fira Code, Poppins, Roboto, Roboto Condensed, Anek Tamil, Anek Telugu, Anek Malayalam, Anek Kannada and Anek Bangla. Noto Sans Devanagari provides Hindi fallback.
- Independent name and subtitle size, weight, opacity (0–100%) and drag positioning; keyboard adjustments and position reset.
- Optional artwork and corner borders; no fixed year or watermark.
- Full-resolution PNG export with randomized filenames.
- LocalStorage persistence and cross-tab synchronization.
- Responsive interface, three-second notifications, asynchronous font loading and cached backgrounds.

## Formats

| Preset | Pixels |
| --- | --- |
| Instagram portrait | 1080 × 1350 |
| Square | 1080 × 1080 |
| Story / Reel cover | 1080 × 1920 |
| Landscape | 1920 × 1080 |
| Social link | 1200 × 630 |
| Wallpaper | 1080 × 2400 |
| Wallpaper | 1290 × 2796 |
| Wallpaper | 1080 × 1920 |
| Wallpaper | 1080 × 2340 |
| Wallpaper | 1440 × 3120 |

## Local development

Requires Node.js 22.12+ and pnpm.

```sh
npm install -g pnpm
pnpm install
pnpm dev
```

Open the local URL printed by Vite. Commit the generated `pnpm-lock.yaml` to make subsequent CI installs reproducible.

## Usage

1. Enter a name (up to 30 visible characters, including spaces) and optional subtitle.
2. Choose a format, atmosphere, artwork and font.
3. Adjust each text size and weight independently. Drag either text region on the preview or focus it and use arrow keys; hold Shift for larger steps.
4. Toggle artwork and corner borders as desired. Use Reset positions to restore automatic placement.
5. Wait for the selected fonts and artwork to load, then select Export PNG. The image is generated locally at the selected resolution.

## Build

```sh
pnpm check
pnpm build
pnpm preview
pnpm audit
```

The static production files are written to `dist/`. Vite uses a relative base (`./`) for repository subpaths and custom domains.

## GitHub Pages

1. Create a GitHub repository and upload the project contents, including hidden files and `.github/workflows/pages.yml`.
2. Use the `main` branch (or adjust the workflow branch filters).
3. In repository Settings → Pages → Build and deployment, choose **GitHub Actions** as the source.
4. Push to `main` or run **Build and deploy to GitHub Pages** from the Actions tab.
5. Open the deployment URL shown in the workflow environment or Pages settings.

The workflow checks TypeScript, builds the project and uploads only `dist/`. Pull requests build but do not deploy. Deployment uses GitHub's built-in token and OIDC; no personal access token is needed. If a lockfile is present, CI uses a frozen install; otherwise the first build resolves dependencies without a lockfile.

## Performance and privacy

Preview resolution is capped at 720 pixels, background effects are cached, and rendering is scheduled only when needed. Full-resolution export uses a separate canvas with a 4.5 megapixel allocation limit. Font loading uses Google Fonts with preconnect, caching and readiness checks. Internet access is required for uncached fonts. Font requests do not include the entered text. Settings remain in browser storage.

## Security

User text is rendered on Canvas, not injected as HTML. Settings and resolution presets are validated. Use HTTPS and audit dependencies before release. `public/_headers` provides CSP and other headers on compatible hosts such as Netlify and Cloudflare Pages. GitHub Pages does not apply this file as HTTP headers; use a hosting proxy or another host if custom security headers are required.

## License and credits

Original project code and documentation are licensed under the [MIT License](LICENSE)

The MIT grant does not cover third-party artwork, character designs, trademarks, fonts or icons. Thor and Avengers are associated with Marvel; this project is unofficial and not affiliated with Marvel or Disney. Obtain permission to redistribute the supplied artwork before publishing it publicly. Fonts are distributed by Google Fonts under their respective licenses. Icons are based on [Lucide](https://lucide.dev/license) (ISC and applicable upstream notices). 

