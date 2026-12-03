"""Builds every web asset and src/data/brands.json from the raw files in ../dilli (not committed).

Needs Python 3 + Pillow with WebP support. Run from the project root:
    python3 scripts/prepare-assets.py            (about 75 s)
    python3 scripts/prepare-assets.py --json-only (re-order images / refresh brands.json and share images only)

Outputs (already committed, so you only need this when the image set changes):
    public/assets/img/m###-<width>.webp     responsive mockups (3 widths at most, never upscaled)
    public/assets/logos/<slug>.webp         the 25 logos cropped from the logo sheet (transparent)
    public/assets/og/og-*.jpg               1200x630 social share images
    public/assets/claxon-branding.(webp|png), favicon.png, apple-touch-icon.png
    src/data/brands.json                    image list per case study + the 25-logo wall
Sector, summary, palette and the other hand-written facts live in src/content.js, not here."""
from PIL import Image, ImageOps
import glob, json, os, sys
Image.MAX_IMAGE_PIXELS = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '..', 'dilli')
A = os.path.join(ROOT, 'public', 'assets')
IMG, LOGOS, OG = (os.path.join(A, d) for d in ('img', 'logos', 'og'))
for d in (IMG, LOGOS, OG): os.makedirs(d, exist_ok=True)
files = sorted(glob.glob(os.path.join(SRC, '*.JPG')))
WIDTHS, QUALITY = (640, 1200, 1920), 76
JSON_ONLY = '--json-only' in sys.argv   # re-write brands.json and the share images without re-encoding every image
slug = lambda n: ''.join(c.lower() if c.isalnum() else '-' for c in n).strip('-')

# name, logo file, tagline (only text printed on the artwork), mockup indexes (cover first)
STUDIES = [
    ("Dear Kozhii", "dear-kozhii", "Your Happiness is our secret ingredient", [89, 43, 72, 99, 0, 97, 95, 105]),
    ("Cam-brush", "cam-brush", "Crafted by lens, Styled by brush", [1, 69, 74, 83, 38, 40, 50, 26, 30, 35, 73, 93, 11]),
    ("SANFX", "sanfx", "Build in silence", [51, 53, 94, 81, 2, 54]),
    ("Eat,and Happy", "eat-and-happy", "Savor the Flavor, Share the Joy", [44, 88, 76, 3]),
    ("Hiyara Foods", "hiyara-foods", "We know your taste", [86, 71, 4, 6, 55, 104]),
    ("Cow Nest", "cow-nest", "Purity in every drop", [48, 24, 5, 80, 17, 21, 82, 10, 34, 52, 90, 63, 46, 67, 42, 102, 41, 31, 33, 107, 79, 92, 49]),
    ("Unique Framezz", "unique-framezz", "Capture. Create. Cherish.", [64, 32, 15, 23, 56, 60, 59, 22, 98, 7, 8, 9, 12, 14, 27, 61, 106]),
    ("Jayaram Caterers", "jayaram-caterers", "Crafting celebrations. serving memories.", [96, 62, 58, 13, 103]),
    ("Dabba Daily Kitchen", "dabba-daily-kitchen", "Home feel in every bite", [16, 65, 29, 68, 75]),
    ("FDA Fine Dine Academy", "fda-fine-dine-academy", "India's Leading Food Business Academy", [87, 91, 101, 18]),
    ("Basil Town", "basil-town", "", [39, 19, 84]),
    ("Cibo Craft Academy", "cibo-craft-academy", "", [37, 85, 78, 20]),
    ("Trove", "trove", "Journey with flavor", [36, 45, 57, 100]),
    ("Ashwanth Home Foods", "ashwanth-home-foods", "home foods", [47, 25]),
]
LOGO_ONLY = [("Amiltham's", "amilthams"), ("FD Food", "fd-food"), ("Sastha Hospitality Services", "sastha-hospitality-services"), ("Busy Mom's Kitchen", "busy-moms-kitchen"), ("Krunch Fiesta", "krunch-fiesta"), ("Kanchi Thailai Biriyani", "kanchi-thailai-biriyani"), ("Senthur Velan Hospitality Services", "senthur-velan-hospitality-services"), ("Aasan Pharmacy", "aasan-pharmacy"), ("real1ONE", "real1one"), ("Karthik Foods", "karthik-foods"), ("Indira Construction", "indira-construction")]
# order of the 25 logos on the sheet (row by row, 5 per row)
SHEET = ["basil-town", "dear-kozhii", "eat-and-happy", "amilthams", "fd-food", "cow-nest", "sanfx", "jayaram-caterers", "sastha-hospitality-services", "ashwanth-home-foods", "busy-moms-kitchen", "krunch-fiesta", "fda-fine-dine-academy", "cibo-craft-academy", "kanchi-thailai-biriyani", "senthur-velan-hospitality-services", "cam-brush", "dabba-daily-kitchen", "trove", "aasan-pharmacy", "real1one", "karthik-foods", "unique-framezz", "hiyara-foods", "indira-construction"]


def widths_for(w):
    """Target widths for a source that is w px wide: never upscale, drop sizes that are almost identical."""
    ws = sorted({min(t, w) for t in WIDTHS})
    return [s for i, s in enumerate(ws) if i == len(ws) - 1 or (ws[i + 1] - s) / s >= 0.12]


def build_mockups():
    brands, cache = [], {}
    for name, logo, tag, idx in STUDIES:
        imgs = []
        for i in idx:
            im = ImageOps.exif_transpose(Image.open(files[i])).convert('RGB')
            cache[i] = im.copy()
            ws = widths_for(im.width)
            for w in ws:
                r = im if w == im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
                if not JSON_ONLY: r.save(os.path.join(IMG, f'm{i:03d}-{w}.webp'), 'WEBP', quality=QUALITY, method=5)
            top = ws[-1]; avg = im.resize((1, 1), Image.BOX).getpixel((0, 0))
            imgs.append({"id": f"m{i:03d}", "w": top, "h": round(im.height * top / im.width), "sizes": ws, "c": '#%02x%02x%02x' % avg})
        brands.append({"slug": slug(name), "name": name, "logo": logo, "tagline": tag, "images": imgs})
    return brands, cache


def build_logos():
    sheet = Image.open(os.path.join(SRC, 'claxondddddggggg.png')).convert('L')
    W, H = sheet.size; cw, ch = W / 5, H / 5
    for i, s in enumerate(SHEET):
        r, c = divmod(i, 5)
        x0, x1 = int(c * cw), int((c + 1) * cw)
        if (r, c) == (3, 0): x1 = int(W * 312 / 1600)   # the "C" of Cam-brush crosses the cell edge
        if (r, c) == (3, 1): x0 = int(W * 312 / 1600)
        cell = sheet.crop((x0, int(r * ch), x1, int((r + 1) * ch)))
        bg = cell.getpixel((5, 5))
        ink = cell.point(lambda v, bg=bg: max(0, min(255, int((bg - v) * 255 / bg))))
        bb = ink.point(lambda v: 255 if v > 90 else 0).getbbox(); pad = 60
        a = ink.crop((max(bb[0] - pad, 0), max(bb[1] - pad, 0), min(bb[2] + pad, cell.width), min(bb[3] + pad, cell.height)))
        sc = 600 / max(a.size); a = a.resize((round(a.width * sc), round(a.height * sc)), Image.LANCZOS)
        rgba = Image.new('RGBA', a.size, (17, 17, 17, 0)); rgba.putalpha(a)
        rgba.save(os.path.join(LOGOS, f'{s}.webp'), 'WEBP', quality=92, alpha_quality=100, method=6)


def build_claxon():
    l = Image.open(os.path.join(SRC, 'MY BRAND LOGO', 'claxon2.jpg')).convert('RGB'); W, H = l.size
    sm = l.resize((1600, round(1600 * H / W)), Image.LANCZOS).convert('L'); bg = sm.getpixel((5, 5))
    bb = sm.point(lambda v: 255 if v < bg - 60 else 0).getbbox(); s = W / 1600; pad = 40
    c0 = l.crop((int((bb[0] - pad) * s), int((bb[1] - pad) * s), int((bb[2] + pad) * s), int((bb[3] + pad) * s))).convert('L')
    a = c0.point(lambda v: max(0, min(255, int((bg - v) * 255 / (bg - 90)))))
    a = a.resize((1200, round(c0.height * 1200 / c0.width)), Image.LANCZOS)
    mark = Image.new('RGBA', a.size, (90, 80, 143, 0)); mark.putalpha(a)
    mark.save(os.path.join(A, 'claxon-branding.webp'), 'WEBP', quality=92, alpha_quality=100, method=6)
    mark.save(os.path.join(A, 'claxon-branding.png'), optimize=True)
    # favicon: the first letter ("c") of the wordmark, in white, on the Claxon violet
    proj = list(a.resize((a.width, 1), Image.BOX).getdata())
    x0 = next(i for i, v in enumerate(proj) if v > 0); x1 = next(i for i in range(x0, len(proj)) if proj[i] == 0)
    g = a.crop((x0, 0, x1, a.height)); g = g.crop(g.point(lambda v: 255 if v > 60 else 0).getbbox())
    for size, name in ((48, 'favicon.png'), (180, 'apple-touch-icon.png')):
        tile = Image.new('RGB', (size, size), (90, 80, 143)); k = size * 0.5 / max(g.size)
        gl = g.resize((max(1, round(g.width * k)), max(1, round(g.height * k))), Image.LANCZOS)
        white = Image.new('RGB', gl.size, (255, 255, 255)); tile.paste(white, ((size - gl.width) // 2, (size - gl.height) // 2), gl)
        tile.save(os.path.join(A, name), optimize=True)


def og(im, path):
    w, h = im.size; t = 1200 / 630
    box = ((w - round(h * t)) // 2, 0, (w + round(h * t)) // 2, h) if w / h > t else (0, int((h - round(w / t)) * 0.4), w, int((h - round(w / t)) * 0.4) + round(w / t))
    im.crop(box).resize((1200, 630), Image.LANCZOS).save(path, quality=82, optimize=True, progressive=True)


if __name__ == '__main__':
    brands, cache = build_mockups()
    for b, (_, _, _, idx) in zip(brands, STUDIES): og(cache[idx[0]], os.path.join(OG, f"og-{b['slug']}.jpg"))
    og(cache[64], os.path.join(OG, 'og-home.jpg'))
    if not JSON_ONLY: build_logos(); build_claxon()
    names = {b["logo"]: b["name"] for b in brands}; names.update({s: n for n, s in LOGO_ONLY})
    slugs = {b["logo"]: b["slug"] for b in brands}
    def logo_size(s):
        with Image.open(os.path.join(LOGOS, f'{s}.webp')) as im: return im.size
    for b in brands: b["lw"], b["lh"] = logo_size(b["logo"])
    wall = [{"name": names[s], "logo": s, "slug": slugs.get(s), "lw": logo_size(s)[0], "lh": logo_size(s)[1]} for s in SHEET]
    with open(os.path.join(ROOT, 'src', 'data', 'brands.json'), 'w') as f: json.dump({"brands": brands, "wall": wall}, f, indent=1, ensure_ascii=False)
    print(len(brands), 'case studies,', len(wall), 'wall logos,', sum(len(b['images']) for b in brands), 'images')
