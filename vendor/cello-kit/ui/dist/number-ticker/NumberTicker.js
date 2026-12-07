import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState } from "react";
import "./NumberTicker.css";
/** "1,240" → parts keyed from the right, so the ones column keeps its identity when the number grows. */
function split(text) {
    const chars = Array.from(text);
    const parts = [];
    let d = 0;
    let s = 0;
    for (let i = chars.length - 1; i >= 0; i--) {
        const c = chars[i];
        if (c >= "0" && c <= "9")
            parts.unshift({ key: `d${d++}`, digit: c.charCodeAt(0) - 48 });
        else
            parts.unshift({ key: `s${s++}`, char: c });
    }
    return parts;
}
const mod10 = (n) => ((n % 10) + 10) % 10;
const ease = (t) => 1 - Math.pow(1 - t, 4);
/** Position → transform; the stack holds 0–9 plus a trailing 0, so 9 → 0 rolls on seamlessly. */
const place = (el, pos) => {
    el.style.transform = `translateY(${(-mod10(pos) / 11) * 100}%)`;
};
export function NumberTicker({ value, format, locale = "en", duration = 900, delay = 0, countIn = true, className }) {
    const fmtKey = JSON.stringify(format ?? {});
    const text = useMemo(() => (Number.isFinite(value) ? new Intl.NumberFormat(locale, format).format(value) : "–"), 
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [value, locale, fmtKey]);
    const parts = useMemo(() => split(text), [text]);
    const initial = useMemo(() => new Map(countIn ? [] : parts.flatMap((p) => ("digit" in p ? [[p.key, { pos: p.digit, from: p.digit, to: p.digit }]] : []))), []); // eslint-disable-line react-hooks/exhaustive-deps
    const root = useRef(null);
    const rolls = useRef(new Map(initial));
    const stacks = useRef(new Map());
    const prev = useRef(countIn ? 0 : value);
    const up = useRef(true);
    const mounted = useRef(false);
    const entering = useRef(new Set());
    const seen = useRef(new Set());
    const [started, setStarted] = useState(false);
    // Columns that show up after the first render slide in (9 → 10).
    const keysNow = new Set(parts.filter((p) => "digit" in p).map((p) => p.key));
    for (const k of keysNow)
        if (mounted.current && !seen.current.has(k))
            entering.current.add(k);
    for (const k of entering.current)
        if (!keysNow.has(k))
            entering.current.delete(k);
    seen.current = keysNow;
    // Start once the number scrolls into view.
    useEffect(() => {
        mounted.current = true;
        const el = root.current;
        if (!el || typeof IntersectionObserver === "undefined") {
            setStarted(true);
            return;
        }
        let timer = 0;
        const io = new IntersectionObserver(([e]) => {
            if (!e?.isIntersecting)
                return;
            io.disconnect();
            timer = window.setTimeout(() => setStarted(true), delay);
        }, { threshold: 0.3 });
        io.observe(el);
        return () => {
            io.disconnect();
            clearTimeout(timer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    // Roll every digit column to its new value.
    useEffect(() => {
        if (!started)
            return;
        if (value !== prev.current)
            up.current = value > prev.current;
        prev.current = value;
        const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const keys = new Set();
        for (const p of parts) {
            if (!("digit" in p))
                continue;
            keys.add(p.key);
            const r = rolls.current.get(p.key) ?? { pos: 0, from: 0, to: 0 };
            const delta = up.current ? mod10(p.digit - r.pos) : -mod10(r.pos - p.digit);
            r.from = r.pos;
            r.to = r.pos + delta;
            if (reduce)
                r.pos = r.from = r.to;
            rolls.current.set(p.key, r);
        }
        for (const k of rolls.current.keys())
            if (!keys.has(k))
                rolls.current.delete(k);
        const apply = () => {
            for (const [k, r] of rolls.current) {
                const el = stacks.current.get(k);
                if (el)
                    place(el, r.pos);
            }
        };
        if (reduce)
            return apply();
        let raf = 0;
        const t0 = performance.now();
        const tick = (now) => {
            const t = Math.min(1, (now - t0) / duration);
            const e = ease(t);
            for (const r of rolls.current.values())
                r.pos = r.from + (r.to - r.from) * e;
            apply();
            if (t < 1)
                raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [parts, started, value, duration]);
    return (_jsxs("span", { ref: root, className: className ? `kit-ticker ${className}` : "kit-ticker", "aria-live": "polite", children: [_jsx("span", { className: "kit-ticker__sr", children: text }), _jsx("span", { className: "kit-ticker__track", "aria-hidden": "true", children: parts.map((p) => "digit" in p ? (_jsx("span", { className: "kit-ticker__col", "data-enter": entering.current.has(p.key) || undefined, children: _jsx("span", { className: "kit-ticker__stack", ref: (el) => {
                            if (!el)
                                return;
                            stacks.current.set(p.key, el);
                            place(el, rolls.current.get(p.key)?.pos ?? 0);
                            return () => {
                                if (stacks.current.get(p.key) === el)
                                    stacks.current.delete(p.key);
                            };
                        }, children: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((n, i) => _jsx("span", { className: "kit-ticker__cell", children: n }, i)) }) }, p.key)) : (_jsx("span", { className: "kit-ticker__static", children: p.char }, p.key))) })] }));
}
