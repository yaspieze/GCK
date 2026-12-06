# GlitchecalKatt

Static artist website: Home, Music, and Commissions.

Live site: https://yaspieze.github.io/GCK/

GitHub Pages serves the main branch from the repository root. Push changes to main to deploy. Music and Commissions use directory URLs without `.html`.

## Latest Song

The homepage contains only the “Latest Song” heading and one linked YouTube thumbnail. Clicking the image navigates directly to the video on YouTube. There is no player, iframe, autoplay, overlay, or additional visible metadata.

- Channel: `@GlitchecalKatt`, permanent ID `UCCeZXKy2qtYL8LQ_-TcLNIQ`.
- Source feed: `https://www.youtube.com/feeds/videos.xml?channel_id=UCCeZXKy2qtYL8LQ_-TcLNIQ`.
- Browser-readable feed API: rss2json, using its optional-key endpoint without a key. [1](https://rss2json.com/docs)
- `main.js` selects the newest published upload by UTC publication date. It does not attempt to classify uploads as songs or exclude future non-music uploads.
- A ten-minute browser cache reduces requests. Feed/API caching, rate limits, and availability can delay updates; it is not an instant-upload notification service.
- The checked-in fallback is the actual thumbnail and watch link for `ZtXKeUXGTCs` (“SEE THE TRUTH”), verified from the channel feed on December 6, 2026. It stays visible if the API, storage, or YouTube image service is unavailable.
- A new thumbnail is preloaded before its image and destination are changed together. Missing high-resolution images fall back to standard-definition images. The 16:9 crop removes YouTube's letterboxing.
- API data is never inserted as HTML. Video IDs are validated and watch/image URLs are constructed only on YouTube domains. No API key, account credential, server, or backend is needed by the website.

The latest-upload check runs on mobile and with reduced motion enabled, independently of the optional entrance animations. Smooth anchor scrolling remains desktop-only.

Font licensing notes are in `assets/fonts/LICENSE-NOTES.md`.
