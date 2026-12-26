# Round G: turn the RGB off and open the fans up.
# Reads the round-F textures (front/back/top/end.webp, made by build-textures.py) plus the hi-res front photo,
# and writes *-off.webp: the RGB lighting dimmed to a smoked, unlit diffuser, everything else near-greyscale.
# The front also gets its three fan openings cut out (the 3D fans sit behind them), and hub.webp is one fan hub.
# usage: python build-textures-2.py <dir with the round-F webps> <hi-res v01.jpg>
import json, sys
import numpy as np, cv2
from PIL import Image

D = sys.argv[1]
HI = sys.argv[2]

# fan openings in front.webp pixels (Hough circles on the shroud rim): x, y, r
FANS = [(341, 353, 236), (826, 395, 241), (1313, 353, 233)]
HUB = (826, 403, 77)  # the middle hub, the cleanest of the three


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def unlit(rgb, bright_is_rgb=False):
    f = rgb.astype(np.float32) / 255
    mx, mn = f.max(axis=2), f.min(axis=2)
    sat = np.where(mx > 1e-3, (mx - mn) / np.maximum(mx, 1e-3), 0)
    luma = f @ np.float32([0.299, 0.587, 0.114])
    w = smooth(0.2, 0.48, sat) * smooth(0.12, 0.4, mx)
    if bright_is_rgb:
        w = np.maximum(w, smooth(0.55, 0.85, mx))
    grey = luma[..., None].repeat(3, axis=2)
    keep = grey + (f - grey) * 0.12               # nearly greyscale, a hint of the photo's warmth
    smoked = (0.075 + 0.2 * luma)[..., None].repeat(3, axis=2)  # an unlit diffuser: dark, lettering a shade lighter
    out = keep * (1 - w[..., None]) + smoked * w[..., None]
    return (np.clip(out, 0, 1) * 255).astype(np.uint8)


def rw(name):
    im = np.array(Image.open(f'{D}/{name}.webp').convert('RGBA' if name != 'top' else 'RGB'))
    return im


def save(arr, name):
    Image.fromarray(arr).save(f'{D}/{name}.webp', quality=86, method=6)


geo = {}
# front: unlit, fans cut out a few px inside the rim so the photo's rim stays as the bezel
fr = rw('front')
rgb, a = fr[..., :3], fr[..., 3].copy()
rgb = unlit(rgb)
yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
for (x, y, r) in FANS:
    d = np.sqrt((xx - x) ** 2 + (yy - y) ** 2)
    a = np.where(d < r - 7, 0, a).astype(np.uint8)
save(np.dstack([rgb, a]), 'front-off')
geo['fans'] = FANS

# back and the bracket end: unlit
for n in ('back', 'end'):
    im = rw(n)
    save(np.dstack([unlit(im[..., :3]), im[..., 3]]), f'{n}-off')
# top edge: the whole bar was lit, so anything bright on it counts as RGB
save(unlit(rw('top'), bright_is_rgb=True), 'top-off')

# hub: from the hi-res photo (front.webp is v01 cropped at y 250 and scaled 1600/2304)
s = 1600 / 2304
hx, hy, hr = HUB[0] / s, HUB[1] / s + 250, HUB[2] / s
hi = cv2.cvtColor(cv2.imread(HI), cv2.COLOR_BGR2RGB)
R = int(hr * 1.04)
crop = hi[int(hy) - R:int(hy) + R, int(hx) - R:int(hx) + R]
crop = unlit(crop)
n = crop.shape[0]
yy, xx = np.mgrid[0:n, 0:n]
d = np.sqrt((xx - n / 2) ** 2 + (yy - n / 2) ** 2)
ha = (np.clip((hr - d) * 1.5, 0, 1) * 255).astype(np.uint8)
hub = Image.fromarray(np.dstack([crop, ha])).resize((256, 256), Image.LANCZOS)
hub.save(f'{D}/hub.webp', quality=88, method=6)
geo['hub'] = {'r_px': HUB[2]}
print(json.dumps(geo))
