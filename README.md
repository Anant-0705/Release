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

## AI generation

Create a Gemini API key at https://aistudio.google.com/apikey and enter it in **Settings**. Keys entered in the UI are encrypted in an authenticated HttpOnly cookie that expires after 24 hours. They are never saved in localStorage or included in exports. Hosted project keys live in Vercel's secret environment variables.

For persistent configuration, copy `.env.example` to `.env`, fill `GEMINI_API_KEY`, and restart. Never commit `.env`. `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite` and can be changed to a compatible model available in your account.

Existing Google Application Default Credentials can be used instead: set `USE_VERTEX_AI=true`, `GOOGLE_CLOUD_PROJECT`, and `GOOGLE_CLOUD_LOCATION`. Existing `GOOGLE_VERTEX_PROJECT` / `GOOGLE_VERTEX_LOCATION` environment variables are also supported. No cloud credentials are included in the repository.

AI responses use a JSON schema and server-side Zod validation. Title refinement changes only title options. The server preserves a supplied official name in every suggested title. If a thumbnail is present, its image is sent alongside the brief so the visual explanation can refer to the actual artwork. Generated copy still requires review.

Video analysis accepts a clip of up to **20 MB** and sends it to the configured AI provider when **Analyze video with AI** is checked and Generate is clicked. The local preview and frame capture do not require an AI connection. Videos for publication can be up to **100 MB**. Hosted videos go directly to private Vercel Blob storage, with session-scoped paths, and are deleted after successful processing. Unused uploads expire after one day. Local uploads use memory. Original videos are not included in exports.

## Live title and hashtag research

Enable **YouTube Data API v3** in a Google Cloud project, create an API key, and enter it in Settings or `YOUTUBE_API_KEY` in `.env`. A connected YouTube account can also authorize research.

Research checks up to 15 similar-title search results, and up to 15 related videos from the last 90 days. It links the original videos and counts hashtags found in the sampled descriptions. The report records its query, sample size, and timestamp. A title change requires a new check.

This is **not** an exhaustive title-availability check, a legal name clearance, a platform-wide trend ranking, or a prediction of reach. Titles do not have to be unique on YouTube. The report separates editorial advice from observed source data. Hashtags are distinct from YouTube's hidden video tags.

