/** Detect common crawlers / preview bots that burn photo-host bandwidth. */

const BOT_UA =
  /bot|crawl|spider|slurp|facebookexternalhit|meta-externalagent|facebot|twitterbot|linkedinbot|embedly|quora link preview|showyoubot|outbrain|pinterest|redditbot|applebot|bingpreview|yandex|duckduckbot|baiduspider|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|gptbot|claudebot|anthropic|ccbot|chatgpt|oai-search|google-extended|imagesiftbot/i;

const TRANSPARENT_PIXEL =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const B2_PHOTO_PREFIX =
  "https://f003.backblazeb2.com/file/danielzorinphotos/";
const PHOTO_CDN_PREFIX = "https://photos.jfaranime.workers.dev/";

let cachedIsBot = null;

export function isBot() {
  if (cachedIsBot !== null) return cachedIsBot;
  if (typeof navigator === "undefined") {
    cachedIsBot = true;
    return true;
  }
  cachedIsBot = BOT_UA.test(navigator.userAgent || "");
  return cachedIsBot;
}

/** Map legacy Backblaze photo URLs onto the Cloudflare Workers CDN. */
export function rewritePhotoUrl(src) {
  if (!src || typeof src !== "string") return src;
  if (src.startsWith(B2_PHOTO_PREFIX)) {
    return PHOTO_CDN_PREFIX + src.slice(B2_PHOTO_PREFIX.length);
  }
  return src;
}

export function rewritePhotoUrlsInHtml(html) {
  if (!html || typeof html !== "string") return html;
  return html.split(B2_PHOTO_PREFIX).join(PHOTO_CDN_PREFIX);
}

export function botSafeImageSrc(src) {
  src = rewritePhotoUrl(src);
  if (!src) return src;
  if (!isBot()) return src;
  // Keep same-origin / data / tiny UI assets; block remote photo hosts.
  if (
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    src.startsWith("/") ||
    src.startsWith("static/")
  ) {
    return src;
  }
  return TRANSPARENT_PIXEL;
}

/** Rewrite photo hosts in HTML, and blank remote images for bots. */
export function withBotSafeImages(html) {
  html = rewritePhotoUrlsInHtml(html);
  if (!html || !isBot()) return html;
  return html.replace(
    /(<img\b[^>]*?\bsrc\s*=\s*)(["'])(https?:\/\/[^"']+)\2/gi,
    `$1$2${TRANSPARENT_PIXEL}$2`
  );
}
