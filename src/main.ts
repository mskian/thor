import './style.css';
const el = <T extends HTMLElement>(id: string) => { const node = document.getElementById(id); if (!node)
    throw new Error(`Missing ${id}`); return node as T; };
const name = el<HTMLInputElement>('name'), subtitle = el<HTMLInputElement>('subtitle'), format = el<HTMLSelectElement>('format'), theme = el<HTMLSelectElement>('theme'), mask = el<HTMLInputElement>('mask'), canvas = el<HTMLCanvasElement>('poster'), status = el<HTMLParagraphElement>('status'), download = el<HTMLButtonElement>('download');
const corners = el<HTMLInputElement>('corners');
type Art = 'kneeling' | 'portrait' | 'stormbreaker';
let selected: Art = 'kneeling';
const sources = { kneeling: new URL('./assets/thor-kneeling.webp', import.meta.url).href, portrait: new URL('./assets/thor-portrait.webp', import.meta.url).href, stormbreaker: new URL('./assets/thor-stormbreaker.webp', import.meta.url).href };
const images: Record<string, HTMLImageElement> = {};
let fontReady = false;
let fontFailed = false;
let busy = false;
const nameOpacity = el<HTMLInputElement>('name-opacity'), subtitleOpacity = el<HTMLInputElement>('subtitle-opacity');
const opacity = (value: unknown): number => typeof value === 'number' && Number.isFinite(value) ? Math.round(Math.max(0, Math.min(100, value))) : 100;
const nameSize = el<HTMLInputElement>('name-size'), subtitleSize = el<HTMLInputElement>('subtitle-size'), nameWeight = el<HTMLSelectElement>('name-weight'), subtitleWeight = el<HTMLSelectElement>('subtitle-weight');
const numeric = (v: unknown, min: number, max: number, fallback: number) => typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
const weight = (v: unknown) => [300, 400, 500, 600, 700].includes(Number(v)) ? Number(v) : 700;
const fontSelect = el<HTMLSelectElement>('font');
const fonts = ['Geist Mono', 'Fira Code', 'Poppins', 'Roboto', 'Roboto Condensed', 'Anek Tamil', 'Anek Telugu', 'Anek Malayalam', 'Anek Kannada', 'Anek Bangla'] as const;
const fallbackFonts = ['Anek Tamil', 'Anek Telugu', 'Anek Malayalam', 'Anek Kannada', 'Anek Bangla', 'Noto Sans Devanagari'];
const fontFamily = () => fonts.includes(fontSelect.value as typeof fonts[number]) ? fontSelect.value : fonts[0];
const fontStack = () => [fontFamily(), ...fallbackFonts].map(f => `"${f}"`).join(', ') + ', sans-serif';
let fontToken = 0, fontSignature = '', fontTimer = 0;
const sheets = new Map<string, Promise<void>>();
function loadSheet(f: string) { const cached = sheets.get(f); if (cached)
    return cached; const task = new Promise<void>((resolve, reject) => { const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(f).replace(/%20/g, '+') + ':wght@300;400;500;600;700&display=swap'; const timer = window.setTimeout(() => { link.remove(); reject(new Error('Font stylesheet timeout')); }, 12000); link.onload = () => { clearTimeout(timer); resolve(); }; link.onerror = () => { clearTimeout(timer); link.remove(); reject(new Error('Font stylesheet unavailable')); }; document.head.append(link); }); sheets.set(f, task); void task.catch(() => sheets.delete(f)); return task; }
function timeout<T>(task: Promise<T>): Promise<T> { return new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error('Font timeout')), 15000); task.then(v => { clearTimeout(timer); resolve(v); }, e => { clearTimeout(timer); reject(e); }); }); }
const scripts: [
    RegExp,
    string
][] = [[/\p{Script=Tamil}/u, 'Anek Tamil'], [/\p{Script=Telugu}/u, 'Anek Telugu'], [/\p{Script=Malayalam}/u, 'Anek Malayalam'], [/\p{Script=Kannada}/u, 'Anek Kannada'], [/\p{Script=Bengali}/u, 'Anek Bangla'], [/\p{Script=Devanagari}/u, 'Noto Sans Devanagari']];
function ensureFont(force = false) { const f = fontFamily(), sample = (clean(name.value, 30) + ' ' + clean(subtitle.value, 48)).toUpperCase() + ' YOUR NAME'; const weights = [...new Set([weight(nameWeight.value), weight(subtitleWeight.value), 700])]; const sig = f + '|' + weights.join(',') + '|' + Array.from(new Set(Array.from(sample))).sort().join(''); if (!force && sig === fontSignature)
    return; fontSignature = sig; const token = ++fontToken; fontReady = false; fontFailed = false; clearTimeout(fontTimer); fontTimer = window.setTimeout(async () => { try {
    const required = new Set([f, ...scripts.filter(([re]) => re.test(sample)).map(([, family]) => family)]);
    await Promise.all([...required].map(async (family) => { await loadSheet(family); await Promise.all(weights.map(async (w) => { const faces = await timeout(document.fonts.load(`${w} 48px "${family}"`, sample)); if (!faces.length)
        throw new Error('Font unavailable'); })); }));
    if (token !== fontToken)
        return;
    fontReady = true;
}
catch {
    if (token !== fontToken)
        return;
    fontFailed = true;
    notify('Font unavailable. Retry or choose another font.', 'error');
}
finally {
    if (token === fontToken)
        schedule();
} }, 120); }
let toastTimer = 0;
function notify(message: string, kind = 'info') { clearTimeout(toastTimer); status.textContent = message; status.dataset.kind = kind; toastTimer = window.setTimeout(() => { status.textContent = ''; }, 3000); }
function filename() { const bytes = crypto.getRandomValues(new Uint8Array(8)); return 'thorname-' + Array.from(bytes.slice(0, 6), b => b.toString(16).padStart(2, '0')).join('') + '-' + (1000 + ((bytes[6] * 256 + bytes[7]) % 9000)) + '.png'; }
const sizes: Record<string, [
    number,
    number
]> = { portrait: [1080, 1350], square: [1080, 1080], story: [1080, 1920], landscape: [1920, 1080], social: [1200, 630], wall2400: [1080, 2400], wall2796: [1290, 2796], wall1920: [1080, 1920], wall2340: [1080, 2340], wall3120: [1440, 3120] };
const palettes: Record<string, [
    string,
    string,
    string
]> = { thunder: ['#081c38', '#72caff', '#164e83'], steel: ['#202b39', '#d1e6ff', '#435970'], asgard: ['#39250d', '#ffd37b', '#79501e'], storm: ['#111a30', '#a5bfff', '#344c78'], bifrost: ['#211039', '#d4aaff', '#5d327e'], ragnarok: ['#351217', '#ff9070', '#782c25'], jotunheim: ['#092839', '#9eeeff', '#22647b'], lightning: ['#29220e', '#ffe393', '#766020'], eclipse: ['#141923', '#b9c8e4', '#38465d'], cosmic: ['#10213b', '#7df3ff', '#235b83'] };
const atmosphereCache = document.createElement('canvas');
let atmosphereSignature = '';
function atmosphere(c: CanvasRenderingContext2D, w: number, h: number, pw: number, ph: number, themeKey: string) {
    const signature = `${themeKey}:${pw}:${ph}:${w}:${h}`;
    if (signature !== atmosphereSignature) {
        atmosphereCache.width = pw;
        atmosphereCache.height = ph;
        const ctx = atmosphereCache.getContext('2d');
        if (!ctx)
            throw new Error('Atmosphere unavailable');
        ctx.setTransform(pw / w, 0, 0, ph / h, pw / 2, ph / 2);
        paintAtmosphere(ctx, w, h, themeKey);
        atmosphereSignature = signature;
    }
    c.drawImage(atmosphereCache, -w / 2, -h / 2, w, h);
}
function paintAtmosphere(c: CanvasRenderingContext2D, w: number, h: number, key: string) {
    const [base, accent, mid] = palettes[key];
    const u = Math.min(w, h), span = Math.max(w, h);
    c.fillStyle = '#030711';
    c.fillRect(-w / 2, -h / 2, w, h);
    const glow = (x: number, y: number, r: number, color: string) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, '#00000000'); c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h); };
    glow(0, -h * .19, span * .73, base);
    glow(-w * .23, -h * .18, u * .83, mid + 'c0');
    glow(w * .36, h * .13, u * .74, mid + '85');
    let seed = 73;
    const rand = () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
    c.save();
    c.translate(0, -h * .13);
    c.rotate(key === 'ragnarok' ? -.48 : -.28);
    for (let i = 0; i < 9; i++) {
        const x = (rand() - .5) * u * 1.5;
        const width = u * (.035 + rand() * .12);
        const g = c.createLinearGradient(x - width, 0, x + width, 0);
        g.addColorStop(0, '#00000000');
        g.addColorStop(.5, accent + '18');
        g.addColorStop(1, '#00000000');
        c.fillStyle = g;
        c.fillRect(x - width, -span, width * 2, span * 2);
    }
    c.restore();
    for (let i = 0; i < 18; i++) {
        const x = (rand() - .5) * w, y = (rand() - .5) * h;
        glow(x, y, u * (.12 + rand() * .32), mid + '28');
    }
    if (['thunder', 'storm', 'bifrost', 'ragnarok', 'jotunheim', 'lightning', 'cosmic'].includes(key)) {
        for (let i = 0; i < 7; i++) {
            const x = (rand() - .5) * w, y = (rand() - .5) * h;
            c.beginPath();
            c.moveTo(x, y);
            for (let j = 1; j < 6; j++)
                c.lineTo(x + j * u * .045, y + j * u * .06 + (rand() - .5) * u * .12);
            c.strokeStyle = accent + '30';
            c.lineWidth = u * .009;
            c.stroke();
            c.strokeStyle = accent + '85';
            c.lineWidth = u * .002;
            c.stroke();
            c.strokeStyle = '#ffffffaa';
            c.lineWidth = u * .0007;
            c.stroke();
        }
    }
    for (let i = 0; i < 125; i++) {
        c.globalAlpha = .08 + rand() * .4;
        c.fillStyle = accent;
        c.beginPath();
        c.arc((rand() - .5) * w, (rand() - .5) * h, u * (.0004 + rand() * .0017), 0, Math.PI * 2);
        c.fill();
    }
    c.globalAlpha = 1;
    const vignette = c.createRadialGradient(0, -h * .13, u * .18, 0, 0, span * .68);
    vignette.addColorStop(0, '#00000000');
    vignette.addColorStop(.65, '#00000022');
    vignette.addColorStop(1, '#000000d9');
    c.fillStyle = vignette;
    c.fillRect(-w / 2, -h / 2, w, h);
}
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const chars = (s: string) => Array.from(segmenter.segment(s), x => x.segment);
function clean(s: string, max: number) { return chars(s.normalize('NFC').replace(/[\p{Cc}\u202A-\u202E\u2066-\u2069]/gu, '').trim()).slice(0, max).join(''); }
type Point = {
    x: number;
    y: number;
};
type Layer = 'name' | 'subtitle';
const point = (v: unknown): Point | null => { if (!v || typeof v !== 'object')
    return null; const { x, y } = v as Partial<Point>; return typeof x === 'number' && typeof y === 'number' && Number.isFinite(x) && Number.isFinite(y) ? { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) } : null; };
let positions: Record<Layer, Point | null> = { name: null, subtitle: null };
const bounds: Partial<Record<Layer, {
    x: number;
    y: number;
    hw: number;
    hh: number;
}>> = {};
function render(target: HTMLCanvasElement, preview: boolean) {
    const c = target.getContext('2d');
    if (!c)
        throw new Error('Canvas unavailable');
    const [w, h] = has(sizes, format.value) ? sizes[format.value] : sizes.portrait;
    if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w < 1 || h < 1 || Math.max(w, h) > 3120 || w * h > 4500000)
        throw new Error("Invalid canvas dimensions");
    const [, accent] = has(palettes, theme.value) ? palettes[theme.value] : palettes.thunder;
    const scale = preview ? Math.min(1, 720 / Math.max(w, h)) : 1;
    const pw = Math.max(1, Math.round(w * scale)), ph = Math.max(1, Math.round(h * scale));
    if (target.width !== pw)
        target.width = pw;
    if (target.height !== ph)
        target.height = ph;
    c.setTransform(pw / w, 0, 0, ph / h, 0, 0);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = preview ? "medium" : "high";
    el('dimensions').textContent = `${w} × ${h}`;
    const u = Math.min(w, h);
    c.save();
    c.translate(w / 2, h / 2);
    atmosphere(c, w, h, pw, ph, has(palettes, theme.value) ? theme.value : 'thunder');
    if (mask.checked) {
        const key = selected;
        const img = images[key];
        if (img?.complete && img.naturalWidth) {
            c.save();
            const areaH = h * .78;
            const scale = Math.min(w * .94 / img.naturalWidth, areaH / img.naturalHeight);
            const dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
            c.drawImage(img, -dw / 2, -h / 2 + (areaH - dh) / 2 + h * .025, dw, dh);
            const fade = c.createLinearGradient(0, -h * .12, 0, h * .33);
            fade.addColorStop(0, '#00000000');
            fade.addColorStop(.63, '#030711bb');
            fade.addColorStop(1, '#030711');
            c.fillStyle = fade;
            c.fillRect(-w / 2, -h * .12, w, h * .62);
            c.restore();
        }
    }
    function text(layer: Layer, t: string, y: number, px: number, metallic: boolean, weightValue = 700) { if (!c || !t)
        return; c.textAlign = 'center'; c.textBaseline = 'middle'; let size = px; c.font = `${weightValue} ${size}px ${fontStack()}`; const measured = c.measureText(t).width; if (measured > w * .82) {
        size *= w * .82 / measured;
        c.font = `${weightValue} ${size}px ${fontStack()}`;
    } const m = c.measureText(t); const hw = Math.min(w * .49, Math.max(m.width / 2, m.actualBoundingBoxLeft || 0, m.actualBoundingBoxRight || 0) + size * .06); const hh = Math.min(h * .49, Math.max(size * .55, m.actualBoundingBoxAscent || 0, m.actualBoundingBoxDescent || 0) + size * .06); const pos = positions[layer]; const x = Math.max(-w / 2 + hw, Math.min(w / 2 - hw, pos ? (pos.x - .5) * w : 0)); y = Math.max(-h / 2 + hh, Math.min(h / 2 - hh, pos ? (pos.y - .5) * h : y)); if (preview)
        bounds[layer] = { x: x / w + .5, y: y / h + .5, hw: hw / w, hh: hh / h }; c.save(); c.globalAlpha = opacity(layer === 'name' ? nameOpacity.valueAsNumber : subtitleOpacity.valueAsNumber) / 100; const grad = c.createLinearGradient(0, y - size * .55, 0, y + size * .55); grad.addColorStop(0, '#f1f8ff'); grad.addColorStop(.4, '#a9bbd0'); grad.addColorStop(.52, '#39495f'); grad.addColorStop(.7, accent); grad.addColorStop(1, '#526985'); c.lineJoin = 'round'; c.strokeStyle = '#030711'; c.lineWidth = Math.max(2, size * .045); c.shadowColor = accent; c.shadowBlur = u * .012; c.strokeText(t, x, y); c.shadowBlur = 0; c.fillStyle = metallic ? grad : accent; c.fillText(t, x, y); c.restore(); }
    const ns = u * numeric(nameSize.valueAsNumber, 5, 22, 15) / 100, ss = u * numeric(subtitleSize.valueAsNumber, 2, 12, 7) / 100;
    const y = Math.min(mask.checked ? h * .24 : -h * .04, h * .39 - ns * .55 - ss * 1.15 - u * .015);
    if (preview) {
        delete bounds.name;
        delete bounds.subtitle;
    }
    text('name', clean(name.value, 30).toUpperCase() || 'YOUR NAME', y, ns, true, weight(nameWeight.value));
    text('subtitle', clean(subtitle.value, 48).toUpperCase(), y + (ns + ss) * .55 + u * .008, ss, false, weight(subtitleWeight.value));
    c.strokeStyle = accent;
    c.globalAlpha = .45;
    c.lineWidth = u * .002;
    if (corners.checked)
        for (const x of [-1, 1])
            for (const z of [-1, 1]) {
                c.beginPath();
                c.moveTo(x * w * .46, z * h * .40);
                c.lineTo(x * w * .46, z * h * .46);
                c.lineTo(x * w * .38, z * h * .46);
                c.stroke();
            }
    c.restore();
}
const key = 'thorname.settings.v1';
const defaults = { name: 'SANTHOSH', subtitle: 'GOD OF THUNDER', format: 'portrait', theme: 'thunder', artwork: 'kneeling' as Art, font: 'Geist Mono', nameSize: 15, subtitleSize: 7, nameWeight: 700, subtitleWeight: 700, nameOpacity: 100, subtitleOpacity: 100, mask: true, namePosition: null as Point | null, subtitlePosition: null as Point | null, corners: true };
type Settings = typeof defaults;
const has = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
function readSettings(raw: unknown): Settings { const o = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {}; return { name: typeof o.name === 'string' ? clean(o.name, 30) : defaults.name, subtitle: typeof o.subtitle === 'string' ? clean(o.subtitle, 48) : defaults.subtitle, format: typeof o.format === 'string' && has(sizes, o.format) ? o.format : defaults.format, theme: typeof o.theme === 'string' && has(palettes, o.theme) ? o.theme : defaults.theme, artwork: typeof o.artwork === 'string' && has(sources, o.artwork) ? o.artwork as Art : defaults.artwork, font: typeof o.font === 'string' && fonts.includes(o.font as typeof fonts[number]) ? o.font : defaults.font, nameSize: numeric(o.nameSize, 5, 22, 15), subtitleSize: numeric(o.subtitleSize, 2, 12, 7), nameWeight: weight(o.nameWeight), subtitleWeight: weight(o.subtitleWeight), nameOpacity: opacity(o.nameOpacity), subtitleOpacity: opacity(o.subtitleOpacity), mask: typeof o.mask === 'boolean' ? o.mask : true, namePosition: point(o.namePosition), subtitlePosition: point(o.subtitlePosition), corners: typeof o.corners === 'boolean' ? o.corners : defaults.corners }; }
function current(): Settings { return readSettings({ name: name.value, subtitle: subtitle.value, format: format.value, theme: theme.value, artwork: selected, font: fontSelect.value, nameSize: nameSize.valueAsNumber, subtitleSize: subtitleSize.valueAsNumber, nameWeight: weight(nameWeight.value), subtitleWeight: weight(subtitleWeight.value), nameOpacity: opacity(nameOpacity.valueAsNumber), subtitleOpacity: opacity(subtitleOpacity.valueAsNumber), mask: mask.checked, namePosition: positions.name, subtitlePosition: positions.subtitle, corners: corners.checked }); }
const artButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('button[data-art]'));
function updateArt() { for (const b of artButtons)
    b.setAttribute('aria-pressed', String(b.dataset.art === selected)); }
function apply(s: Settings) { name.value = s.name; subtitle.value = s.subtitle; format.value = s.format; theme.value = s.theme; selected = s.artwork; fontSelect.value = s.font; nameSize.value = String(s.nameSize); subtitleSize.value = String(s.subtitleSize); nameWeight.value = String(s.nameWeight); subtitleWeight.value = String(s.subtitleWeight); nameOpacity.value = String(s.nameOpacity); subtitleOpacity.value = String(s.subtitleOpacity); mask.checked = s.mask; positions = { name: s.namePosition, subtitle: s.subtitlePosition }; corners.checked = s.corners; updateArt(); }
const storageStatus = el('storage-status');
try {
    const raw = localStorage.getItem(key);
    if (raw)
        apply(readSettings(JSON.parse(raw)));
    storageStatus.textContent = '';
}
catch {
    storageStatus.textContent = 'Saved settings unavailable; using defaults.';
    setTimeout(() => storageStatus.textContent = '', 3000);
}
let saveTimer = 0;
function save() { clearTimeout(saveTimer); saveTimer = window.setTimeout(persist, 180); }
function persist() { saveTimer = 0; try {
    localStorage.setItem(key, JSON.stringify(current()));
    storageStatus.textContent = '';
}
catch {
    notify('Local storage unavailable. Changes are session-only.', 'error');
} }
window.addEventListener('storage', e => { if (e.key !== key)
    return; clearTimeout(saveTimer); saveTimer = 0; try {
    apply(e.newValue ? readSettings(JSON.parse(e.newValue)) : defaults);
    refresh();
}
catch {
    notify('Ignored invalid settings from another tab.', 'error');
} });
window.addEventListener('pagehide', () => { if (saveTimer) {
    clearTimeout(saveTimer);
    persist();
} });
const loading = el('loading');
const errors = new Set<Art>();
const pending = new Map<Art, Promise<void>>();
function loadArt(a: Art) { if (images[a] || pending.has(a) || errors.has(a))
    return; const task = (async () => { try {
    const img = new Image();
    img.decoding = 'async';
    img.src = sources[a];
    await img.decode();
    if (!img.naturalWidth)
        throw new Error('Empty image');
    images[a] = img;
}
catch {
    errors.add(a);
}
finally {
    pending.delete(a);
    schedule();
} })(); pending.set(a, task); }
function validate() { el('name-opacity-value').textContent = opacity(nameOpacity.valueAsNumber) + '%'; el('subtitle-opacity-value').textContent = opacity(subtitleOpacity.valueAsNumber) + '%'; el('name-size-value').textContent = nameSize.value + '%'; el('subtitle-size-value').textContent = subtitleSize.value + '%'; const n = clean(name.value, 30); const nameLength = chars(name.value.trim()).length; const subLength = chars(subtitle.value.trim()).length; el('name-count').textContent = `${nameLength}/30`; el('subtitle-count').textContent = `${subLength}/48`; const msg = !n ? 'Enter a name.' : nameLength > 30 ? 'Use 30 characters or fewer.' : subLength > 48 ? 'Subtitle must be 48 characters or fewer.' : ''; el('name-error').textContent = msg; name.setAttribute('aria-invalid', String(!!msg && subLength <= 48)); subtitle.setAttribute('aria-invalid', String(subLength > 48)); return !msg; }
let frame = 0;
let lastPreview = "";
function schedule() { if (frame)
    return; frame = requestAnimationFrame(() => { frame = 0; refresh(); }); }
function refresh() { ensureFont(); const valid = validate() && has(sizes, format.value); updateArt(); if (mask.checked)
    loadArt(selected); const artReady = !mask.checked || !!images[selected]; const failed = mask.checked && errors.has(selected); loading.hidden = fontReady && artReady; loading.textContent = failed ? 'Artwork unavailable. Choose another image or turn artwork off.' : fontFailed ? 'Typeface unavailable. Use Retry font.' : !fontReady ? 'Loading typeface…' : 'Loading artwork…'; download.disabled = busy || !fontReady || !artReady || !valid; el<HTMLButtonElement>('retry-font').hidden = !fontFailed; try {
    if (fontReady && artReady) {
        const signature = JSON.stringify(current());
        if (signature !== lastPreview) {
            render(canvas, true);
            syncHandles();
            lastPreview = signature;
        }
    }
}
catch {
    download.disabled = true;
    loading.hidden = false;
    loading.textContent = 'Preview unavailable in this browser.';
} }
name.addEventListener('input', e => { if ((e as InputEvent).isComposing)
    return; if (chars(name.value).length > 30) {
    name.value = chars(name.value).slice(0, 30).join('');
    notify('Name limited to 30 characters.');
} });
name.addEventListener('compositionend', () => { name.value = chars(name.value).slice(0, 30).join(''); schedule(); save(); });
for (const node of [name, subtitle, format, theme, mask, corners, fontSelect, nameSize, subtitleSize, nameWeight, subtitleWeight, nameOpacity, subtitleOpacity])
    node.addEventListener('input', () => { ensureFont(); download.disabled = true; schedule(); save(); });
for (const b of artButtons)
    b.addEventListener('click', () => { const a = b.dataset.art; if (a && has(sources, a)) {
        selected = a as Art;
        errors.delete(selected);
        schedule();
        save();
    } });
el('reset').addEventListener('click', () => { apply(defaults); errors.clear(); persist(); schedule(); notify('Defaults restored.', 'success'); });
download.addEventListener('click', async () => { ensureFont(); if (busy || !fontReady || !validate() || !has(sizes, format.value) || (mask.checked && !images[selected]))
    return; busy = true; download.disabled = true; notify('Rendering full-resolution PNG…'); const out = document.createElement('canvas'); try {
    const exportName = filename();
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    if (!fontReady || !validate() || !has(sizes, format.value) || (mask.checked && !images[selected]))
        throw new Error("Settings changed");
    render(out, false);
    const blob = await new Promise<Blob>((resolve, reject) => out.toBlob(b => b ? resolve(b) : reject(new Error('PNG encoding failed')), 'image/png'));
    const url = URL.createObjectURL(blob);
    try {
        const a = document.createElement('a');
        a.href = url;
        a.download = exportName;
        document.body.append(a);
        a.click();
        a.remove();
    }
    finally {
        setTimeout(() => URL.revokeObjectURL(url), 30000);
    }
    notify('PNG export ready.', 'success');
}
catch {
    notify('Export failed. Try again or use another format.', 'error');
}
finally {
    out.width = out.height = 1;
    atmosphereCache.width = atmosphereCache.height = 1;
    atmosphereSignature = '';
    busy = false;
    refresh();
} });
el('retry-font').addEventListener('click', () => { ensureFont(true); schedule(); });
const handles = { name: el<HTMLButtonElement>('drag-name'), subtitle: el<HTMLButtonElement>('drag-subtitle') };
let drag: {
    layer: Layer;
    id: number;
    dx: number;
    dy: number;
} | null = null;
function syncHandles() { for (const layer of ['name', 'subtitle'] as const) {
    const b = bounds[layer], handle = handles[layer];
    handle.hidden = !b;
    if (!b)
        continue;
    handle.style.left = `${b.x * 100}%`;
    handle.style.top = `${b.y * 100}%`;
    handle.style.width = `${b.hw * 200}%`;
    handle.style.height = `${b.hh * 200}%`;
} }
function moveLayer(layer: Layer, x: number, y: number) { const b = bounds[layer]; if (!b || !Number.isFinite(x) || !Number.isFinite(y))
    return; positions[layer] = { x: Math.max(b.hw, Math.min(1 - b.hw, x)), y: Math.max(b.hh, Math.min(1 - b.hh, y)) }; schedule(); }
function pointer(e: PointerEvent) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }
for (const layer of ['name', 'subtitle'] as const) {
    const handle = handles[layer];
    handle.addEventListener('pointerdown', e => { const b = bounds[layer]; if (drag || !b || !fontReady || !loading.hidden || e.button !== 0)
        return; const p = pointer(e); if (!Number.isFinite(p.x) || !Number.isFinite(p.y))
        return; handle.setPointerCapture(e.pointerId); drag = { layer, id: e.pointerId, dx: p.x - b.x, dy: p.y - b.y }; handle.classList.add('dragging'); e.preventDefault(); });
    handle.addEventListener('pointermove', e => { if (drag?.id !== e.pointerId || drag.layer !== layer)
        return; const p = pointer(e); moveLayer(layer, p.x - drag.dx, p.y - drag.dy); });
    const finish = (e: PointerEvent) => { if (drag?.id !== e.pointerId || drag.layer !== layer)
        return; drag = null; handle.classList.remove('dragging'); save(); };
    handle.addEventListener('pointerup', finish);
    handle.addEventListener('pointercancel', finish);
    handle.addEventListener('lostpointercapture', finish);
    handle.addEventListener('keydown', e => { const b = bounds[layer]; if (!b)
        return; const delta = e.shiftKey ? .025 : .005; const dirs: Record<string, [
        number,
        number
    ]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }; const d = Object.prototype.hasOwnProperty.call(dirs, e.key) ? dirs[e.key] : null; if (!d)
        return; e.preventDefault(); const p = positions[layer] ?? b; moveLayer(layer, p.x + d[0] * delta, p.y + d[1] * delta); save(); });
}
el('reset-positions').addEventListener('click', () => { positions = { name: null, subtitle: null }; schedule(); save(); notify('Text positions reset.', 'success'); });
void loadSheet('Geist Mono').then(() => document.fonts.load('400 16px "Geist Mono"')).catch(() => notify('Interface font unavailable; using system fallback.', 'error'));
refresh();
