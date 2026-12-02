"""Render public/highway.gif: photoreal vehicles driving across a skyline + asphalt strip.

Inputs (downloaded from project storage into /tmp/assets): sedan/suv/auto/bike/hatch-trim.webp, skyline.webp
"""
from PIL import Image, ImageDraw, ImageFont

A = "/tmp/assets"
W, H, SKY_H, FRAMES = 960, 400, 250, 60
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

LEN = {"sedan": 160, "suv": 182, "auto": 110, "bike": 90, "hatch": 146}
CARS = [("sedan", 0, 0.0, 1), ("hatch", 0, 0.33, 1), ("suv", 0, 0.66, 1),
        ("auto", 1, 0.1, 2), ("bike", 1, 0.35, 2), ("auto", 1, 0.6, 2), ("bike", 1, 0.85, 2)]
LANES = [SKY_H + 70, H - 12]


def main():
    sky = Image.open(f"{A}/skyline.webp").convert("RGB")
    sky = sky.resize((W, int(sky.height * W / sky.width)))
    base = Image.new("RGB", (W, H))
    base.paste(sky.crop((0, 0, W, SKY_H)), (0, 0))
    d = ImageDraw.Draw(base)
    for y in range(SKY_H, H):
        c = int(70 - 30 * (y - SKY_H) / (H - SKY_H))
        d.line([(0, y), (W, y)], fill=(c, c + 2, c + 8))
    d.rectangle([0, SKY_H, W, SKY_H + 3], fill=(203, 213, 225))
    f_b, f_r = ImageFont.truetype(BOLD, 20), ImageFont.truetype(REG, 13)
    d.rounded_rectangle([16, 14, 330, 62], radius=14, fill=(255, 255, 255))
    d.text((30, 20), "RideRadar", font=f_b, fill=(109, 74, 255))
    d.text((30, 43), "Every ride app, one search", font=f_r, fill=(71, 85, 105))

    sprites = {}
    for n, L in LEN.items():
        t = Image.open(f"{A}/{n}-trim.webp").convert("RGBA")
        sprites[n] = t.resize((L, int(t.height * L / t.width)), Image.LANCZOS)

    span, frames = W + 220, []
    for f in range(FRAMES):
        fr = base.copy()
        dd = ImageDraw.Draw(fr)
        off = int(f / FRAMES * 240) % 60
        for x in range(-60, W + 60, 60):
            dd.rectangle([x - off, SKY_H + 84, x - off + 30, SKY_H + 88], fill=(241, 245, 249))
        for n, lane, ph, laps in CARS:
            x = int(((ph + f / FRAMES * laps) % 1) * span) - 200
            s = sprites[n]
            sh = Image.new("RGBA", (s.width, 10), (0, 0, 0, 0))
            ImageDraw.Draw(sh).ellipse([4, 0, s.width - 4, 9], fill=(0, 0, 0, 90))
            fr.paste(sh, (x, LANES[lane] - 6), sh)
            fr.paste(s, (x, LANES[lane] - s.height), s)
        frames.append(fr.convert("P", palette=Image.ADAPTIVE, colors=256))
    frames[0].save("public/highway.gif", save_all=True, append_images=frames[1:], duration=50, loop=0, optimize=True)
    print("saved", len(frames))


if __name__ == "__main__":
    main()
