/**
 * Does every chart fit one phone screen? Run in the browser against the dev
 * server, at a phone size (360x640 is the smallest the app is held to):
 *
 *   await (await import('/docs/probes/one-screen-probe.js')).default()
 *
 * For each chart and each key it picks the key through the app's own pop-up,
 * then measures what is on screen. `fails` must be empty. `scrolls` names the
 * songs whose chart does not fit, with the most pixels it was short by.
 *
 * Options: `route` is `"setlist"` (the default) or `"songbook"`, the two ways a
 * song is opened; `limit` runs only the first N charts; `keys` narrows the keys.
 *
 * It was checked by breaking the styles: see one-screen-check.md.
 */
const KEYS = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
const raf = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
const box = (el) => el.getBoundingClientRect();
const inside = (a, b) =>
  a.left >= b.left - 0.5 && a.right <= b.right + 0.5 && a.top >= b.top - 0.5 && a.bottom <= b.bottom + 0.5;
const $ = (s) => document.querySelector(s);
const $$ = (s, from = document) => [...from.querySelectorAll(s)];
const until = async (done) => {
  for (let i = 0; i < 60 && !done(); i++) await raf();
};

export default async function probe({ route = "setlist", limit, keys = KEYS } = {}) {
  const all = (await import("/content/charts/index.json")).default;
  const charts = limit ? all.slice(0, limit) : all;
  const fails = {};
  const scrolls = {};
  let screens = 0;
  let minLetter = 99;
  let minNumeral = 99;
  let minBoxHeight = 999;
  const fail = (what, id) => (fails[what] ||= new Set()).add(id);

  const measure = (slug, key) => {
    const id = `${slug} ${key}`;
    screens++;
    const chart = $(".setlist-song .chart");
    const pager = $(".setlist-pager");
    const bars = $$(".chart-bar");
    if (box(pager).bottom > innerHeight + 0.5) fail("pager off screen", id);
    const over = chart.scrollHeight - chart.clientHeight;
    if (over > 1) scrolls[slug] = Math.max(over, scrolls[slug] || 0);
    else if (box(bars.at(-1)).bottom > box(pager).top + 0.5) fail("last bar under the pager", id);
    if (document.documentElement.scrollWidth > innerWidth) fail("sideways scroll", id);
    // The song is the whole page: nothing under it to scroll to (the chart
    // scrolls inside itself when it must, and is reported above).
    if (document.documentElement.scrollHeight > innerHeight + 1) fail("page scrolls", id);
    for (const bar of bars) {
      for (const chord of $$(".chart-chord", bar)) {
        const letter = chord.querySelector(".chart-letter");
        const numeral = chord.querySelector(".chart-numeral");
        if (!inside(box(chord), box(bar))) fail("box outside its bar", id);
        if (!inside(box(letter), box(chord)) || !inside(box(numeral), box(chord))) fail("text outside its box", id);
        const l = parseFloat(getComputedStyle(letter).fontSize);
        const n = parseFloat(getComputedStyle(numeral).fontSize);
        if (l < (bar.classList.contains("chart-split") ? 16 : 20) - 0.01) fail("letter too small", id);
        if (n < 13.99) fail("numeral too small", id);
        minLetter = Math.min(minLetter, l);
        minNumeral = Math.min(minNumeral, n);
        minBoxHeight = Math.min(minBoxHeight, Math.round(box(chord).height));
      }
    }
    let floor = -Infinity;
    for (const section of $$(".chart-section")) {
      const cells = $$(".chart-bar", section);
      if (box(section.querySelector(".chart-part")).top < floor - 0.5) fail("sections overlap", id);
      cells.forEach((c, i) => {
        if (i >= 4 && box(c).top < box(cells[i - 4]).bottom - 0.5) fail("rows overlap", id);
      });
      floor = box(cells.at(-1)).bottom;
    }
    // The chord boxes are plain boxes, not controls: they take what height the
    // song leaves. Everything a thumb can press is 44 px or more.
    for (const el of $$(".setlist-song button, .setlist-song a")) {
      if (!el.offsetParent) continue;
      if (box(el).height < 44 - 0.5) fail("control too short", id);
    }
  };

  const pick = async (slug, key) => {
    $(".setlist-jamkey").click();
    await until(() => $("dialog.sheet[open]"));
    $$(".sheet-keys button")
      .find((b) => [key, `${key}m`].includes(b.querySelector("strong").textContent))
      .click();
    await until(() => !$("dialog"));
    await raf();
    if (![key, `${key}m`].includes($(".setlist-jamkey strong").textContent)) fail("key did not change", `${slug} ${key}`);
  };

  for (const c of charts) {
    location.hash = `#/${route}/${c.slug}`;
    await until(() => $(".setlist-bar h1")?.textContent === c.title);
    for (const key of keys) {
      await pick(c.slug, key);
      measure(c.slug, key);
    }
  }

  return {
    route,
    size: `${innerWidth}x${innerHeight}`,
    charts: charts.length,
    screens,
    minBoxHeight,
    minLetter,
    minNumeral,
    fails: Object.fromEntries(Object.entries(fails).map(([k, v]) => [k, { count: v.size, some: [...v].slice(0, 6) }])),
    scrolls,
  };
}
