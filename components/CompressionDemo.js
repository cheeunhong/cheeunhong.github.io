'use client';

import { useEffect, useRef, useState } from 'react';

// Each step "compresses" the page a bit further. Effects are cumulative: CSS rules live in
// globals.css under html.cmp-1 … html.cmp-4 (txt-* classes swap in shorter text), and the
// profile photo gets a portrait-mode background blur drawn here on a canvas.
const LEVELS = [
    { label: 'FP32', bits: 32 }, // Original
    { label: 'FP16', bits: 16 }, // Decorations pruned
    { label: 'INT8', bits: 8 }, // Animations simplified
    { label: 'INT4', bits: 4 }, // Compact layout, concise text, soft background blur
    { label: 'INT2', bits: 2 }, // Minimal text, heavy background blur
];
const BACKGROUND_BLUR = [0, 0, 0, 3, 14]; // blur strength (in 512px-image pixels) per level
const STEPS = ['Pruning decorations…', 'Simplifying animations…', 'Distilling text…', 'Compacting layout…'];

// Rough outline of the person in prof_pic.jpg (512×512 coordinates), kept sharp.
const PERSON = {
    head: { x: 265, y: 205, r: 56 },
    body: [[222, 245], [310, 245], [345, 282], [378, 330], [395, 512], [138, 512], [150, 330], [182, 282]],
};

const loadImage = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
});

// Blur by shrinking and enlarging again (works in every browser, unlike ctx.filter).
function blurred(source, w, h, amount) {
    let canvas = source;
    let cw = w;
    let ch = h;
    for (let pass = 0; pass < 2; pass++) {
        const small = document.createElement('canvas');
        small.width = Math.max(2, Math.round(w / amount));
        small.height = Math.max(2, Math.round(h / amount));
        const sctx = small.getContext('2d');
        sctx.imageSmoothingQuality = 'high';
        sctx.drawImage(canvas, 0, 0, cw, ch, 0, 0, small.width, small.height);
        const big = document.createElement('canvas');
        big.width = w;
        big.height = h;
        const bctx = big.getContext('2d');
        bctx.imageSmoothingQuality = 'high';
        bctx.drawImage(small, 0, 0, w, h);
        canvas = big;
        cw = w;
        ch = h;
    }
    return canvas;
}

async function portraitBlur(img, amount) {
    if (!img.dataset.cmpOriginal) img.dataset.cmpOriginal = img.currentSrc || img.src;
    const original = img.dataset.cmpOriginal;
    if (!amount) {
        img.src = original;
        return;
    }
    try {
        const source = await loadImage(original);
        const w = source.naturalWidth;
        const h = source.naturalHeight;
        const k = w / 512;
        const out = document.createElement('canvas');
        out.width = w;
        out.height = h;
        const ctx = out.getContext('2d');
        ctx.drawImage(blurred(source, w, h, amount * k), 0, 0);

        // Soft-edged mask of the person, then the sharp photo drawn only inside it.
        const mask = document.createElement('canvas');
        mask.width = w;
        mask.height = h;
        const mctx = mask.getContext('2d');
        mctx.fillStyle = '#000';
        mctx.beginPath();
        mctx.arc(PERSON.head.x * k, PERSON.head.y * k, PERSON.head.r * k, 0, Math.PI * 2);
        mctx.fill();
        mctx.beginPath();
        PERSON.body.forEach(([x, y], i) => (i ? mctx.lineTo(x * k, y * k) : mctx.moveTo(x * k, y * k)));
        mctx.closePath();
        mctx.fill();
        const softMask = blurred(mask, w, h, 10 * k);
        const sctx = softMask.getContext('2d');
        sctx.globalCompositeOperation = 'source-in';
        sctx.drawImage(source, 0, 0);
        ctx.drawImage(softMask, 0, 0);

        img.src = out.toDataURL('image/jpeg', 0.9);
    } catch {
        // Leave the photo as it is.
    }
}

export default function CompressionDemo() {
    const [level, setLevel] = useState(3);
    const [applied, setApplied] = useState(0);
    const [progress, setProgress] = useState(null); // null when idle, 0–100 while running
    const timers = useRef([]);

    useEffect(() => () => timers.current.forEach(clearTimeout), []);

    const applyLevel = async (target) => {
        const root = document.documentElement;
        for (let i = 1; i < LEVELS.length; i++) root.classList.toggle(`cmp-${i}`, i <= target);
        const portrait = document.querySelector('[data-cmp-portrait]');
        if (portrait) await portraitBlur(portrait, BACKGROUND_BLUR[target]);
        setApplied(target);
    };

    const run = (target) => {
        timers.current.forEach(clearTimeout);
        if (target === 0) {
            setProgress(null);
            applyLevel(0);
            return;
        }
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const duration = reduced ? 0 : 1100;
        setProgress(0);
        const ticks = 20;
        for (let t = 1; t <= ticks; t++) {
            timers.current.push(setTimeout(() => setProgress(Math.round((t / ticks) * 100)), (duration * t) / ticks));
        }
        timers.current.push(setTimeout(async () => {
            await applyLevel(target);
            setProgress(null);
        }, duration));
    };

    const current = LEVELS[level];
    const done = applied > 0 && progress === null;
    const reduction = done ? Math.round((1 - LEVELS[applied].bits / 32) * 1000) / 10 : 0;
    const running = progress !== null;

    return (
        <section className="compress-section" aria-labelledby="compress-heading">
            <div className="compress-head">
                <div>
                    <h2 id="compress-heading">Try compressing this page</h2>
                    <p>I compress neural networks. Let&apos;s see if my webpage survives it too.</p>
                </div>
                <span className="compress-badge" aria-hidden="true">{current.label}</span>
            </div>

            <div className="compress-controls">
                <div className="compress-slider">
                    <input
                        type="range"
                        min="0"
                        max={LEVELS.length - 1}
                        step="1"
                        value={level}
                        onChange={(e) => setLevel(Number(e.target.value))}
                        aria-label="Compression level"
                        aria-valuetext={current.label}
                        style={{ '--fill': `${(level / (LEVELS.length - 1)) * 100}%` }}
                    />
                    <div className="compress-ticks" aria-hidden="true">
                        {LEVELS.map((l, i) => (
                            <button key={l.label} type="button" tabIndex={-1} className={i === level ? 'is-active' : ''} onClick={() => setLevel(i)}>{l.label}</button>
                        ))}
                    </div>
                </div>
                <div className="compress-buttons">
                    <button type="button" className="compress-apply" onClick={() => run(level)} disabled={running}>
                        {running ? 'Compressing…' : level === 0 ? 'Restore original' : 'Apply compression'}
                    </button>
                    {applied > 0 && !running && (
                        <button type="button" className="compress-reset" onClick={() => { setLevel(0); run(0); }}>Reset</button>
                    )}
                </div>
            </div>

            <div aria-live="polite">
                {running && (
                    <div className="compress-progress">
                        <div className="compress-bar"><span style={{ width: `${progress}%` }} /></div>
                        <span>{STEPS[Math.min(STEPS.length - 1, Math.floor((progress / 100) * STEPS.length))]}</span>
                    </div>
                )}
                {done && (
                    <div className="compress-result">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                        <p>
                            <strong>Compression complete ({LEVELS[applied].label}).</strong>{' '}
                            {reduction}% computational footprint reduced. Same experience.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}
