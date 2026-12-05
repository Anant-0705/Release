# Release

A small YouTube release desk for independent film and music studios. Describe a release or add a short video, generate multilingual copy, edit a thumbnail, check live sources, and export a release package. Optional channel connection supports reviewed uploads and scheduled publication.

Live demo: https://release-studio-beta.vercel.app

## Run locally

Requires Node.js 22+. On Windows, double-click **START-RELEASE.cmd**. Or:

```sh
npm install
npm run build
npm start
```

Open http://localhost:4318. The server binds to this computer only. The editable **The Last Train** example works without any credentials; it is clearly labeled as example content. AI generation and live research never silently fall back to example results.

For development, run `npm run server` and `npm run dev` in separate terminals. Vite proxies API requests to the local server.

