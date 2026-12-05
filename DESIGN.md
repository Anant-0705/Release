# Design notes

Direction: Framed sheet. Seed: 1533335651. No style redraws.

The builder blueprint's graph nodes do not fit a copy editor. The shell, type, colour budget and density are retained; its central canvas is a release editor with a fixed preview column. The frame is tinted green-grey, taking its colour from the sample film's carriage. The sheet remains white. App rules, rather than the landing-page image or animation floors, apply.

Question: What will this release look like on YouTube, and is it ready for my review?

Signature: a release sheet beside a real, editable YouTube thumbnail. Select a title and it immediately appears in the preview. The video itself can supply the thumbnail through local frame capture.

Objects: one release, six generated title options (three in the example), one description, three to six hashtags, one thumbnail, linked public source videos, connection states, and local drafts. Character counts are derived from text. Research counts come from fetched sources. No performance predictions are shown.

Layout: 1440px = 24px outer gutter + 252px brief + 24px gap + 1132px sheet + 8px inset. The sheet has 24px inner padding, a flexible editor, 24px gap, and a 310px preview including its inner gutter. All controls use the same family and one outline icon set. At phone widths, Brief / Kit / Preview tabs preserve usable text size and reduce scrolling.

Generated asset: `public/last-train.png`, made with the built-in imagegen tool. Prompt: “A wide 16:9 cinematic still from an invented short film, The Last Train. Inside a mostly empty Indian metro carriage late at night, one adult silhouette on the right beside a rain-streaked window, soft amber city lights, dark window reflections and worn seats on the left. Muted silver-grey, deep bottle green, restrained amber. Candid 35mm photography, fine grain, quiet melancholy. No text, logos, UI, borders, neon, collage, or watermarks.” Original saved separately by the image tool; the app uses a project-local copy. No found photographs or external image licences.

Sample content: The Last Train, Anant, the Mumbai short-film brief, example title choices, description, hashtags, and editorial reasons. They are marked as example content and must be replaced for a real release. Live research is absent until explicitly fetched.

## Visual review

ROUND 1
Seen in one second: the film release sheet and its still.
Idea (one sentence): the studio's final upload checklist becomes a connected three-pane release desk.
Live thing: title selection updates the preview, and video frames become exportable thumbnails.
Layout words by section: brief=form / titles=selection list / description=editor / thumbnail=preview / publishing=review checklist.
Scores: design 7.5 · usability 7 · creativity 7 · content 8 → overall 7.3.
Caps applied: app-screen rules; landing-page image and motion floors do not apply. Creativity capped at 7 because this is a familiar editor approach, with a subject-specific execution.
Top three problems (most visible first), each with the screenshot it shows in and the fix:
1. Desktop-fold: hashtags and publishing drop below the fold. Reduce the header, repeated heading gaps, title-row height, and description-editor height.
2. Desktop-fold: thumbnail controls repeat the title and an extra visible field label. Keep the accessible label and use the section heading for the visible grouping.
3. Desktop-page: right-column section spacing makes the review action unnecessarily far from the preview. Bring the sections closer while keeping clear boundaries.

ROUND 2
Seen in one second: an entire release ready to edit, with the thumbnail on the right.
Idea (one sentence): the release sheet brings the studio's writing, artwork, and final checks into one view.
Live thing: an edited title and thumbnail become the exact package that can be copied or downloaded.
Layout words by section: brief=form / titles=selection list / description=editor / thumbnail=preview / publishing=review checklist.
Scores: design 8 · usability 8 · creativity 7 · content 8 → overall 7.8.
Caps applied: same app-screen rules and creativity cap.
Top three problems (most visible first), each with the screenshot it shows in and the fix:
1. Short desktop heights need a more compact density than a 900px screen. Added an 820px height breakpoint.
2. Tablet-page: preview follows the editor and takes another partial screen. Retained readable two-column controls instead of compressing them into the desktop three-pane layout.
3. Mobile-page: the description and hashtags require a short scroll within Kit. Retained readable 15px editing text; Brief and Preview have their own tabs.

ROUND 3 — FINAL
Seen in one second: the film, three title directions, a thumbnail, and the action to prepare a release.
Idea (one sentence): a film's release sheet is the work surface, and the real thumbnail is its visual anchor.
Live thing: select and edit a title, create a thumbnail from a local frame, and export the resulting release package.
Layout words by section: brief=form / titles=selection list / description=editor / thumbnail=preview / publishing=review checklist.
Scores: design 8 · usability 8 · creativity 7 · content 8 → overall 7.8 (self-review).
Caps applied: app-screen rules; creativity cap 7. No inspector exceptions or allowances.
Remaining limits:
1. Tablet-page: some preview controls are below the initial fold. This is the responsive tradeoff for keeping the brief and copy readable.
2. Mobile-page: the Kit pane needs scrolling; phone navigation separates Brief and Preview so the full desktop desk is not squeezed onto one screen.
3. The example's film title, credit, copy and generated artwork remain illustrative content. Live research and publishing require the creator's own connections.

All six final inspector screenshots were opened and reviewed: desktop and full-page sheet, tablet and full-page sheet, phone and full-page sheet. Final inspection ran against the production build: **0 FAIL, 0 WARN** at 1440×900, 768×1024, and 390×844. Source taste lint: **0 FAIL, 0 WARN**. At 1440×900 all primary desk sections and the review action fit on the first screen.

## Functional verification

- Production build succeeded.
- Eleven tests passed, covering multilingual hashtag marks, normalization and deduplication, invalid generated content, bounded editorial explanations, title matching, preserving an official release name, explicit publication approval and audience, future-only private scheduling, encrypted session expiry/tampering, session ownership of private video paths, and isolated API key sessions.
- Browser workflow passed: title/description editing, immediate preview updates, clipboard contents, autosave after reload, ZIP file contents, actual Excel workbook contents, missing-research-connection error, publication approval gate, video-frame capture, phone pane navigation, dialog dismissal, and no horizontal overflow at 1440, 1280, 768, and 390px.
- A live Gemini 2.5 Flash request produced six English title options and six hashtags.
- A second live request analyzed a real tiny test MP4 and returned Hindi copy with six title options and six hashtags. `videoAnalyzed=true` was verified and Hindi text was checked.
- Dependency audit returned zero vulnerabilities after updating Zod and overriding the old transitive UUID dependency.
- The production deployment at https://release-studio-beta.vercel.app generated six titles using Gemini 3.5 Flash-Lite. A server-level language instruction fixed an observed English response when Hindi was selected; a fresh live Hindi request then passed.
- The hosted video test transferred a valid 6 MB MP4 through private Vercel Blob multipart upload, exceeding the usual function request-size limit. The generated kit identified the actual green/white abstract clip, returned Hindi copy, and reported `videoAnalyzed=true`. Attempting to reuse the processed path confirmed deletion. Unused uploads have a one-day TTL.
- Live YouTube research returned 15 recent related videos, five similar-title matches and hashtag evidence. The deployed browser fetched linked results, generated a fresh kit and downloaded its complete ZIP.
- A separate OAuth client and the production redirect were configured in the user's existing Google project; sign-in reached Google's test-app warning. The user chose to skip channel authorization. No channel upload, thumbnail application or scheduled publication was executed. Those flows still require channel consent and remain unverified against a real channel.
- Gemini occasionally returned temporary high-demand errors during testing. These are shown as errors; the app does not substitute example results. A retry succeeded.
- On 5 December, the supplied 11 MB Ankhon Se / Ruhav music video was analyzed in the live browser, with six English title options and accurate artwork observations. A reviewed title, thumbnail and live research report were exported. A second request produced Hindi copy from the brief and captured artwork; it did not re-analyze the audio. The real-song run exposed overlong provider explanations, so JSON-schema limits were added and editorial explanations are safely shortened at sentence/word boundaries before validation. A regression test verifies that valid release copy is preserved.

## Delivery

Project: `Desktop/Release`. Open `START-RELEASE.cmd`; it installs dependencies/builds if missing and opens the browser after the server is ready. A localhost service is running for the initial preview. No source credentials are embedded in the package.

Hosted entry point: `api/index.js`. Explicit `/api/:path*` rewrites are required for nested Express routes; an initial dynamic filename only matched a single segment on this Vite deployment. Production API keys are Vercel secret environment variables. No runtime-provided service account is used by the live deployment. Google channel consent remains disconnected at the user's request.
