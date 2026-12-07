/* Reading-page attention and lazy still backdrops. The painted home has its own CSS
 * timelines; reading pages retain their established stills, focus state and cross-fades. */
import { readingLayers } from "./reading-drift.js";
import { afterFirstScreen, whenNear } from "./lazy.js";
// re-exported so a page script (/card) takes them from this chunk, not a request of their own
export { afterFirstScreen, whenNear };

const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const mobileQ = matchMedia("(max-width: 768px)");
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/**
 * The Scene's backdrop layer (Scene.astro renders it empty; the places are JSON at the end of the
 * page, from SceneLayout). One item per place, its still without a src until load(id) or show(id).
 * show(id) brings that place in over the scene, on top of whatever is showing, and drops the
 * others once it's in; show("") (or an id the page has no backdrop for) returns to the page's
 * own scene.
 */
function createBackdrop(host, covered) {
  const layer = host.querySelector("[data-scene-backdrops]");
  const json = document.querySelector("script[data-scene-backdrops-json]");
  if (!layer || !json) return null;
  const motionAllowed = () => root.classList.contains("scene-gl-on") && !reduce.matches && navigator.connection?.saveData !== true;
  const items = new Map();
  const art = new Map();
  const drift = new Map();
  for (const b of JSON.parse(json.textContent)) {
    const item = document.createElement("i");
    item.className = "scene-backdrop-item";
    item.dataset.backdrop = b.id;
    const img = document.createElement("img");
    img.className = "scene-read";
    img.alt = "";
    img.decoding = "async";
    img.width = b.width;
    img.height = b.height;
    img.dataset.src = b.src;
    img.dataset.mobileSrc = b.delivery?.mobile?.src || b.src;
    img.style.cssText = b.position;
    item.append(img);
    layer.append(item);
    items.set(b.id, item);
    art.set(b.id,b.scene);
  }
  let current = "", top = 0, settle = 0;
  const load = (id) => {
    const img = items.get(id)?.querySelector("img");
    if (img && !img.getAttribute("src")) img.src = mobileQ.matches && innerWidth <= innerHeight ? img.dataset.mobileSrc : img.dataset.src;
    return img;
  };
  const animate = (id,item,img) => {
    if (!drift.has(id) && motionAllowed()) {
        drift.set(id,null);
        readingLayers(item,art.get(id),img,motionAllowed).then(stop => {
          if (current !== id) stop?.();
          else if (stop) drift.set(id,stop);
          else drift.delete(id);
        });
      }
  };
  // the cross-fade's length, as the CSS has it (a hair under reduced motion)
  const fadeMs = (el) => parseFloat(getComputedStyle(el).transitionDuration) * 1000 || 0;
  const show = (id) => {
    const item = items.get(id);
    const next = item ? id : "";
    if (next === current) return;
    current = next;
    covered(!!next);
    layer.dataset.on = next;
    clearTimeout(settle);
    if (!item) {
      drift.forEach(stop => stop?.()); drift.clear();
      items.forEach((el) => {
        el.style.transition = "";
        el.classList.remove("is-on");
      });
      return;
    }
    const img = load(id);
    const reveal = () => {
      if (current !== id) return;
      // on top of the others and from transparent, so it always fades in over what's showing
      item.style.transition = "none";
      item.classList.remove("is-on");
      item.style.zIndex = String(++top);
      void item.offsetWidth;
      item.style.transition = "";
      item.classList.add("is-on");
      animate(id,item,img);
      // once it's in, the ones under it go at once (hidden anyway: no fade left to composite)
      settle = setTimeout(() => items.forEach((el, k) => {
        if (k === current) return;
        drift.get(k)?.(); drift.delete(k);
        el.style.transition = "none";
        el.classList.remove("is-on");
      }), fadeMs(item) + 50);
    };
    if (img.complete && img.naturalWidth) reveal();
    else img.addEventListener("load", reveal, { once: true });
  };
  return { show, load, freeze: () => { drift.forEach(stop => stop?.()); drift.clear(); }, current: () => current, refresh: () => {
    const item=items.get(current);
    if (item?.classList.contains('is-on')) animate(current,item,item.querySelector('img'));
  } };
}
let backdropApi = null;

/**
 * Bring a place in behind the page's content (/projects: the story pointed at), or "" for the
 * page's own scene. The same layer and cross-fade as home's reading parts.
 */
export function setBackdrop(id) {
  backdropApi?.show(id);
}

/** Legacy attention controls; every page now uses the existing still path. */
export function start() {
  const host = document.querySelector("[data-scene]");
  if (!host) return;
  const scene = JSON.parse(host.querySelector("script[data-scene-json]").textContent);
  const context = document.querySelector("[data-scene-context]");
  const title = context?.querySelector("[data-scene-context-title]");

  /* ---- attention state ---- */
  // A reading page (a case study or a post: html.scene-read-page, server-rendered with
  // scene-reading) opens in the reading state and stays there; it has no focus target.
  const readPage = root.classList.contains("scene-read-page");
  // An index page (html.scene-focus-page: /projects, /blog) keeps the scene focused from the
  // first paint like a reading page, while the bar stays in the exploring context.
  const state = { reading: readPage };
  const apply = () => {
    root.classList.toggle("scene-reading", state.reading);
    context?.toggleAttribute("inert", !state.reading);
  };

  /* ---- reading: the focus target crossing the reading line ---- */
  const first = document.querySelector("[data-scene-focus]");
  const stops = [...document.querySelectorAll("[data-scene-stop]")];
  const backdrop = createBackdrop(host, () => {});
  backdropApi = backdrop;
  const zones = backdrop ? [...document.querySelectorAll("[data-scene-stop], [data-scene-backdrop]")] : [];
  // The reading line, 45% down the screen. On a page with backdrops it slides to the bottom edge
  // over the last half-screen of scroll, so the short parts at the end (home's Let's Talk and
  // footer, which can't scroll up to 45%) each get their turn, the footer last.
  function readingLine() {
    const line = innerHeight * 0.45;
    // Reading pages keep the line fixed: on short About layouts, moving it toward the
    // bottom would select Contact while How I Build still occupies the reading area.
    if (!backdrop || readPage) return line;
    const left = root.scrollHeight - innerHeight - scrollY;
    return line + (innerHeight - 1 - line) * clamp01(1 - left / (innerHeight * 0.5));
  }
  // the element of `els` across (or nearest to) the reading line
  function nearest(els) {
    const line = readingLine();
    let best = null, bestD = Infinity;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      const d = r.top <= line && r.bottom >= line ? 0 : Math.min(Math.abs(r.top - line), Math.abs(r.bottom - line));
      if (d < bestD) { bestD = d; best = el; }
    }
    return best;
  }
  // Keyboard focus picks the part too: a Tab that lands in a part scrolls it into view, but not
  // necessarily onto the reading line, so the part holding focus wins while it's on screen, until
  // the reader moves some other way (a key other than Tab, the pointer, the wheel, a touch).
  let pinned = null;
  let tabbing = false;
  const onScreen = (el) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  };
  addEventListener("keydown", (e) => {
    tabbing = e.key === "Tab";
    if (!tabbing) pinned = null;
  }, true);
  for (const ev of ["pointerdown", "wheel", "touchstart"])
    addEventListener(ev, () => { tabbing = false; pinned = null; }, { passive: true, capture: true });
  document.addEventListener("focusin", (e) => {
    if (!tabbing || !(e.target instanceof Element)) return;
    pinned = e.target.closest("[data-scene-stop], [data-scene-backdrop]");
    requestAnimationFrame(onScroll);
  });
  // what the reading line (or keyboard focus) is on: the bar's title, and the place behind it
  function readingParts() {
    const pin = pinned && onScreen(pinned) ? pinned : null;
    const stop = pin?.hasAttribute("data-scene-stop") ? pin : nearest(stops);
    const zone = pin ?? (zones.length ? nearest(zones) : null);
    return { title: stop?.dataset.sceneStop ?? "", place: zone?.dataset.sceneBackdrop ?? "" };
  }
  let ticking = false;
  function onScroll() {
    ticking = false;
    if (first) {
      const top = first.getBoundingClientRect().top;
      // Dim before the Work heading enters the bright art, with a small hysteresis
      const reading = state.reading ? top < innerHeight * 0.98 : top < innerHeight * 0.94;
      if (reading !== state.reading) {
        state.reading = reading;
        apply();
      }
      const parts = reading ? readingParts() : { title: "", place: "" };
      if (reading && title && title.textContent !== parts.title) title.textContent = parts.title;
      backdrop?.show(parts.place);
    }
  }
  // each place's still loads as its part nears, once the first screen is complete
  const placed = zones.filter((z) => z.dataset.sceneBackdrop);
  if (backdrop && placed.length) afterFirstScreen(() => whenNear(placed, (z) => backdrop.load(z.dataset.sceneBackdrop)));
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  apply();
  onScroll();

  // Existing inspector shape, now always on the registered still path.
  window.__scene = { scene, state: () => ({ ...state, gl: false, still: true, backdrop: host.querySelector("[data-scene-backdrops]")?.dataset.on ?? null }), gl: () => null };
}
