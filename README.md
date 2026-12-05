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

## Connect a channel and publish

1. In the same Google Cloud project, enable YouTube Data API v3.
2. Configure the Google OAuth consent screen. For a development app, add the Google accounts that will test it as **test users**.
3. Create an OAuth client of type **Web application**.
4. Add this exact authorized redirect URI: `http://localhost:4318/api/youtube/callback`.
5. Put `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and that `GOOGLE_REDIRECT_URI` in `.env`. Restart Release.
6. Open Release using **localhost**, not 127.0.0.1, and connect your channel in Settings. Staying on localhost keeps the session cookie consistent with the redirect URI.
7. Choose the actual video and review the release kit. In **Review & publish**, select audience and visibility, and check the approval box.

The app requests `youtube.upload` and `youtube.readonly`. Access tokens and refresh tokens are encrypted in an authenticated HttpOnly, SameSite session cookie with a 24-hour expiry. Disconnect attempts to revoke the provider token and removes the app connection. Hosted sessions survive function restarts when `RELEASE_SESSION_SECRET` stays the same. Local sessions reset on restart unless that secret is configured. Google verification may be needed to offer the OAuth integration to the general public; a test account demo does not establish public availability.

Upload now defaults to **private**. Scheduling uploads privately and sends `status.publishAt` to YouTube; YouTube handles publication, so this computer does not need to remain on after a successful scheduled upload. Choose a time at least five minutes in the future. The app displays your browser's timezone. Thumbnail eligibility and API quotas depend on the channel and project. No upload or public publication occurs without pressing the final approval action.

The backend uses YouTube's resumable-upload initiation protocol, followed by a single video transfer. Cross-process resume/retry is not implemented. If a transfer is interrupted, check YouTube Studio before retrying to avoid duplicate uploads. A thumbnail failure after successful upload returns the video link and a warning rather than reporting the entire upload as failed.

## Export and drafts

- **ZIP:** Excel workbook, thumbnail JPEG, plain text, and JSON. Original video remains separate.
- **Excel:** release content, title alternatives, hashtag reasons, and research sources in separate sheets. Values are text, with spreadsheet formula prefixes escaped.
- **Plain text:** upload copy and editorial notes.
- **Thumbnail:** 1280 × 720 JPEG, using supplied artwork or a captured video frame, with editable cover text.
- Up to 12 drafts autosave in this browser's localStorage. Browser storage can be cleared or run out of space; use Download kit for a portable copy. Video files must be selected again after reloading.

The Excel file is a planning document, not a native YouTube bulk-upload format.

## Design and assets

Built with the design-taste-frontend **Framed sheet** direction, seed `1533335651`: a neutral green-grey frame, white work surface, IBM Plex Sans, and a restrained bottle-green accent. The media is the visual focus, rather than decorative interface chrome. A three-pane desk keeps the brief, writing, and preview connected; on phones the panes become tabs.

`public/last-train.png` is generated example artwork, not a frame from a real released film. The prompt and design rationale are recorded in `DESIGN.md`. The sample film, credit to Anant, release copy, and report are illustrative. Replace them with the actual release before publication. No popularity metrics or customers are invented.

## Validation

```sh
npm test
npm run test:browser
npm run build
```

Browser checks use an installed Microsoft Edge or Chrome (or `BROWSER_PATH`) and FFmpeg on PATH to create a tiny test video. They cover editing, copying, drafts, ZIP/Excel exports, research setup errors, video frame capture, and responsive overflow. See `DESIGN.md` for the recorded visual check results and integration limits.

## Deploy to Vercel

Import this folder as a Vite project. `vercel.json` builds `dist` and routes every `/api/` path to the Express entry point `api/index.js` with a 300-second limit. Set production secrets `GEMINI_API_KEY`, `YOUTUBE_API_KEY`, and a random `RELEASE_SESSION_SECRET`. Set `GEMINI_MODEL=gemini-3.5-flash-lite`. Connect a **private** Vercel Blob store to supply `BLOB_READ_WRITE_TOKEN`; video uploads bypass the function request-size limit.

For channel connection, also set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `APP_BASE_URL=https://your-domain`, and `GOOGLE_REDIRECT_URI=https://your-domain/api/youtube/callback`. Register that exact redirect in the Google OAuth web client. Redeploy after changing environment variables. `USE_VERTEX_AI` and `USE_AI_GATEWAY` are optional alternatives, disabled for this live demo. Gateway requires an eligible Vercel account; it is not a guarantee of free AI access.

## How I built it / what I would add next

I built a compact release workflow with React, Vite, and Express, using Codex for implementation and an image-generation tool for the example artwork. Gemini creates structured copy, and YouTube's API supplies linked research and optional publishing. I deployed it on Vercel with encrypted browser sessions and private video storage. I focused on editable results, clear evidence, and explicit creator approval. Next I would add account login, large-video resumable uploads, and a post-release comparison of title/thumbnail variants.

This is a public demonstration prototype. A wider production launch would need account login, rate limits, background uploads, a published privacy policy, and OAuth production verification where applicable. Shared project API keys consume the project owner's quota; no keys are included in the source archive.
