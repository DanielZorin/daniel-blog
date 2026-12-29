// After `react-scripts build`, writes a copy of build/index.html for every post
// with Open Graph tags, so link previews (Telegram and similar) show the post's
// title, a short excerpt and its first photo.

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "backend-data");
const BUILD = path.join(ROOT, "build");
const SITE = "https://danielzorin.mywire.org";
const SITE_NAME = "Daniel A. Zorin";
const LANGUAGES = ["en", "ru"];
const ROUTES = ["post", "trip"];
const DESCRIPTION_LENGTH = 200;

const B2_PHOTO_PREFIX = "https://f003.backblazeb2.com/file/danielzorinphotos/";
const PHOTO_CDN_PREFIX = "https://photos.jfaranime.workers.dev/";

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  laquo: "«",
  raquo: "»",
  mdash: "—",
  ndash: "–",
  hellip: "…",
};

function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name) => {
    if (name[0] === "#") {
      const code =
        name[1].toLowerCase() === "x"
          ? parseInt(name.slice(2), 16)
          : parseInt(name.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return ENTITIES[name.toLowerCase()] ?? match;
  });
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toText(html) {
  return decodeEntities(
    html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "")
  )
    .replace(/[\s\uFEFF]+/g, " ")
    .trim();
}

function excerpt(text) {
  if (text.length <= DESCRIPTION_LENGTH) return text;
  const cut = text.slice(0, DESCRIPTION_LENGTH);
  const space = cut.lastIndexOf(" ");
  return cut.slice(0, space > 0 ? space : DESCRIPTION_LENGTH).replace(/[\s,;:.-]+$/, "") + "…";
}

function readHtml(file) {
  return fs
    .readFileSync(file, "utf8")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<p\s*\/>/gi, "</p>");
}

function attribute(tag, name) {
  const match = tag.match(
    new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i")
  );
  return match ? decodeEntities(match[1] ?? match[2]) : "";
}

function firstImage(html) {
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    let src = attribute(tag, "src");
    if (!/^https?:\/\//i.test(src)) continue;
    if (src.startsWith(B2_PHOTO_PREFIX)) {
      src = PHOTO_CDN_PREFIX + src.slice(B2_PHOTO_PREFIX.length);
    }
    try {
      src = new URL(src).href;
    } catch {
      continue;
    }
    const width = attribute(tag, "width");
    const height = attribute(tag, "height");
    const sized = Number(width) > 0 && Number(height) > 0;
    return sized ? { src, width, height } : { src };
  }
  return null;
}

function readTrip(file) {
  const html = readHtml(file);
  const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const title = heading ? toText(heading[1]) : "";
  if (!title) return null;

  let text = "";
  for (const [, body] of html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const paragraph = toText(body);
    if (!paragraph) continue;
    text = text ? `${text} ${paragraph}` : paragraph;
    if (text.length > DESCRIPTION_LENGTH) break;
  }
  return { title, description: excerpt(text), image: firstImage(html) };
}

function readGuide(file, title) {
  const html = readHtml(file);
  const body = html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/\n|<\/(p|h\d|li|div|b)>/gi, (match) => match + " ");
  return {
    title: toText(title || ""),
    description: excerpt(toText(body)),
    image: firstImage(html),
  };
}

function collectPosts() {
  const posts = new Map();
  for (const lang of LANGUAGES) {
    const dir = path.join(DATA, `trip-${lang}`);
    for (const name of fs.readdirSync(dir)) {
      if (!name.endsWith(".html")) continue;
      const post = readTrip(path.join(dir, name));
      if (post) posts.set(`${lang}/${name.slice(0, -5)}`, { lang, slug: name.slice(0, -5), ...post });
    }
  }

  const guides = JSON.parse(fs.readFileSync(path.join(DATA, "all_posts.json"), "utf8"));
  for (const [key, guide] of Object.entries(guides)) {
    const lang = guide.language;
    const file = path.join(DATA, "guides", `${key}.html`);
    if (!LANGUAGES.includes(lang) || !key.startsWith(`${lang}-`) || !fs.existsSync(file)) {
      continue;
    }
    const slug = key.slice(lang.length + 1);
    const post = readGuide(file, guide.title);
    if (post.title) posts.set(`${lang}/${slug}`, { lang, slug, ...post });
  }
  return [...posts.values()];
}

function meta(kind, name, content) {
  return `<meta ${kind}="${name}" content="${escapeHtml(content)}"/>`;
}

function renderPage(template, post) {
  const url = `${SITE}/${post.lang}/post/${encodeURIComponent(post.slug)}`;
  const description = post.description || "Daniel Zorin's blog";
  const tags = [
    meta("property", "og:type", "article"),
    meta("property", "og:site_name", SITE_NAME),
    meta("property", "og:url", url),
    meta("property", "og:title", post.title),
    meta("property", "og:description", description),
    meta("name", "twitter:card", post.image ? "summary_large_image" : "summary"),
    meta("name", "twitter:title", post.title),
    meta("name", "twitter:description", description),
  ];
  if (post.image) {
    tags.push(meta("property", "og:image", post.image.src));
    if (post.image.width) {
      tags.push(meta("property", "og:image:width", post.image.width));
      tags.push(meta("property", "og:image:height", post.image.height));
    }
    tags.push(meta("name", "twitter:image", post.image.src));
  }

  return template
    .replace(/<html lang="[^"]*">/i, `<html lang="${post.lang}">`)
    .replace(/<meta name="description"[^>]*>/i, () =>
      meta("name", "description", description)
    )
    .replace(
      /<title>[^<]*<\/title>/i,
      () => `<title>${escapeHtml(`${post.title} - ${SITE_NAME}`)}</title>${tags.join("")}`
    );
}

function main() {
  const template = fs.readFileSync(path.join(BUILD, "index.html"), "utf8");
  if (!/<title>[^<]*<\/title>/i.test(template)) {
    throw new Error("build/index.html has no <title> to replace");
  }

  const posts = collectPosts();
  for (const post of posts) {
    const page = renderPage(template, post);
    for (const route of ROUTES) {
      const dir = path.join(BUILD, post.lang, route, post.slug);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, "index.html"), page);
    }
  }
  console.log(`Generated link previews for ${posts.length} posts`);
}

main();
