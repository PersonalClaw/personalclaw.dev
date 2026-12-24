// The core release the site's pictures and videos of the app show, and what the site says of it.
//
// marketing/screenshots.manifest.json names that release as its `targetRelease`. It is the release
// this site publishes when the pictures were taken with the re-pin, and an older one when a release
// was published before its pictures were. An older one is allowed only while every page says so: the
// footer (src/components/Footer.astro) carries one line naming it, and scripts/validate-build.mjs
// holds the built pages to that line. A newer one, or none, is never allowed: a picture of something
// no reader can install yet would describe a release that is not there.

const VERSION = /^(\d+)\.(\d+)\.(\d+)(?:[-+][0-9A-Za-z.-]+)?$/;

/** A version's three numbers, or null when it is not one. */
function numbers(version) {
  const match = VERSION.exec(typeof version === "string" ? version : "");
  return match ? match.slice(1, 4).map(Number) : null;
}

/**
 * What is wrong with pictures of *captured* on a site that publishes *published*, or null.
 *
 * @param {unknown} captured  the manifest's `targetRelease`
 * @param {string} published  the site's version, which is the pinned core release's
 * @returns {string | null}
 */
export function captureReleaseProblem(captured, published) {
  if (captured === published) return null;
  const shown = numbers(captured);
  const site = numbers(published);
  if (!shown || !site) {
    return `manifest targetRelease is ${JSON.stringify(captured)}, which does not name the release the pictures show`;
  }
  const differs = shown.findIndex((part, index) => part !== site[index]);
  // The same three numbers spelled differently is a candidate beside its release: name one.
  if (differs === -1 || shown[differs] > site[differs]) {
    return (
      `manifest targetRelease is "${captured}" but the site publishes ${published}: the pictures may show ` +
      "the release the site publishes or an older one, never another"
    );
  }
  return null;
}

/**
 * The line every page carries while the pictures show an older release than the site publishes, or
 * null while they show the same one.
 *
 * @param {string} captured
 * @param {string} published
 * @returns {string | null}
 */
export function captureNote(captured, published) {
  return captured === published ? null : `The pictures and videos of the app on this site show PersonalClaw ${captured}.`;
}

/**
 * What is wrong with a built page's line: missing or saying something else while the pictures are
 * older, or there while they are not. `$` is the page, loaded.
 *
 * @param {import("cheerio").CheerioAPI} $
 * @param {string} page
 * @param {string | null} note  captureNote() for this build
 * @returns {string[]}
 */
export function captureNoteProblems($, page, note) {
  const lines = $("[data-capture-release]")
    .map((_, line) => $(line).text().replace(/\s+/g, " ").trim())
    .get();
  if (note === null) return lines.length ? [`${page}: says its pictures show another release, but they show this one`] : [];
  if (lines.length !== 1) return [`${page}: expected one line naming the release its pictures show, found ${lines.length}`];
  return lines[0] === note ? [] : [`${page}: says "${lines[0]}", not "${note}"`];
}
