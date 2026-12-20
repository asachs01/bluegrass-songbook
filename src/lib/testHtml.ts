/**
 * Comparing rendered HTML against authored content.
 *
 * `renderToStaticMarkup` escapes text, so a title does not appear verbatim in
 * the output: "I'll Fly Away" renders as "I&#x27;ll Fly Away". A test that
 * compares against the raw string fails on exactly the titles that contain an
 * apostrophe or an ampersand.
 *
 * The alternative was to weaken those assertions to a substring that happens
 * to avoid the punctuation, which would stop checking the thing the test is
 * named for. This escapes the expectation instead, so the assertion still
 * pins the full title.
 *
 * Mirrors React's own escaping for text nodes (it escapes these five and
 * leaves everything else alone).
 */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}
