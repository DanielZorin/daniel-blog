import blackSquare from "./assets/black-square.png";
import { botSafeImageSrc, isBot } from "./bot.js";

const FALLBACK_PREVIEWS = new Set([
  "https://media2.fdncms.com/stranger/imager/u/large/43820816/1591119073-screen_shot_2020-06-02_at_10.30.13_am.png",
  "/black-square.png",
]);

export function cardPreviewSrc(src) {
  if (!src || FALLBACK_PREVIEWS.has(src)) return blackSquare;
  if (isBot()) return blackSquare;
  return botSafeImageSrc(src);
}
