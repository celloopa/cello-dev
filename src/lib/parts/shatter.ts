// Keep bursts, Reject breaks (Cello, 2026-10-11: "change the reject animation to break the highlight and keep to have it
// like expand or explode"; ADR 0002, the showcase landing, then the app: "getting the animations for accept reject into
// the actual app"). Keep: each highlight swells and throws yellow sparks while the line underneath stays ink. Reject:
// each highlight cracks into shards that tip and fall while the original line comes back. The text itself never moves.
//
// The pieces are copies of the highlight drawn on a layer over the page (landing.css .lp-fx; app.css .shatter-fx). The
// layer multiplies with the white page, so ink shows through the yellow; it takes no clicks, so nothing waits on it.
// Call it before the text swaps: it measures the highlights where they are (spans on the landing, Typst's rects in the
// app). Everything is done within ~1 s. Callers skip it with reduced motion.

import { EASE } from "./motion";
export function shatter(page: HTMLElement, highlights: Iterable<Element>, kind: "burst" | "break", layerClass = "lp-fx") {
  const box = page.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.className = layerClass;
  layer.setAttribute("aria-hidden", "true");
  page.appendChild(layer);
  const anims: Animation[] = [];
  const add = (x: number, y: number, w: number, h: number, extra = "") => {
    const d = document.createElement("span");
    d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;${extra}`;
    layer.appendChild(d);
    return d;
  };
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  let line = 0;
  for (const hl of highlights) {
    for (const r of hl.getClientRects()) {
      if (!r.width) continue;
      const x = r.left - box.left, y = r.top - box.top;
      if (kind === "break") {
        // jagged vertical cuts that show on the very first frame (Cello: the break "has a weird lag behind when it
        // starts"): each shard is already 1–2 px apart and tipped a few degrees, then falls with some speed from the start
        const n = Math.max(3, Math.round(r.width / 46));
        const stagger = line++ * 10;
        let at = 0;
        for (let i = 0; i < n; i++) {
          const w = i === n - 1 ? r.width - at : (r.width / n) * rnd(0.7, 1.3);
          const j1 = rnd(-6, 6), j2 = rnd(-6, 6);
          const dir = i < n / 2 ? -1 : 1;
          const gap = dir * (i - (n - 1) / 2) * rnd(0.6, 1); // 1–2 px apart, spreading from the middle
          const tip = dir * rnd(2, 4);
          const s = add(x + at, y, w + 1, r.height,
            `clip-path:polygon(${Math.max(0, j1)}px 0,100% 0,calc(100% + ${j2}px) 100%,0 100%);transform:translate(${gap}px,0) rotate(${tip}deg)`);
          const fall = rnd(520, 680);
          anims.push(s.animate([
            { transform: `translate(${gap}px,0) rotate(${tip}deg)`, opacity: 1, easing: "linear" },
            { transform: `translate(${gap + dir}px,1px) rotate(${tip * 1.3}deg)`, opacity: 1, offset: 60 / fall, easing: "cubic-bezier(.35,.1,.7,.6)" },
            { transform: `translate(${gap + dir * rnd(8, 26)}px,${rnd(46, 90)}px) rotate(${dir * rnd(12, 38)}deg)`, opacity: 0 },
          ], { duration: fall, delay: stagger + i * 6, fill: "both" }));
          at += w;
        }
      } else {
        const delay = line++ * 10;
        // the highlight swells and flashes out, throwing sparks
        const s = add(x, y, r.width, r.height, "border-radius:var(--radius-xs)");
        anims.push(s.animate([
          { transform: "scale(1.03,1.15)", opacity: 1 }, // already swelling on frame one
          { transform: "scale(1.06,1.5)", opacity: 0.9, offset: 0.35 },
          { transform: "scale(1.14,2.1)", opacity: 0 },
        ], { duration: 520, delay, easing: EASE.out, fill: "both" }));
        const sparks = Math.max(6, Math.round(r.width / 28));
        for (let i = 0; i < sparks; i++) {
          const sx = x + rnd(0, r.width), sy = y + r.height / 2, size = rnd(4, 8);
          const sp = add(sx - size / 2, sy - size / 2, size, size, "border-radius:var(--radius-pill);box-shadow:0 0 0 var(--stroke-rule) var(--shadow-color)");
          const ang = rnd(0, Math.PI * 2), dist = rnd(24, 64);
          anims.push(sp.animate([
            { transform: "translate(0,0) scale(1)", opacity: 1 },
            { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist * 0.7}px) scale(.2)`, opacity: 0 },
          ], { duration: rnd(480, 720), delay, easing: EASE.out, fill: "both" }));
        }
      }
    }
  }
  const done = () => layer.remove();
  Promise.all(anims.map((a) => a.finished)).then(done, done); // a cancelled piece (page left) still clears the layer
}
