/**
 * Keep even double-weight characters within the space for an X post with one
 * link and our attribution. Array.from preserves surrogate pairs.
 */
export function xShareIntent(title: string, url: string) {
  const characters = Array.from(title.trim());
  const summary = characters.length <= 110 ? title.trim() : characters.slice(0, 109).join("").trimEnd() + "…";
  const intent = new URL("https://x.com/intent/post");
  intent.searchParams.set("text", summary + "\n\nvia @satoshifinds");
  intent.searchParams.set("url", url);
  return intent.href;
}
