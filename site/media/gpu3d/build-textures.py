# Build the 3090 FTW3 textures from the product photos: cut the white backdrop out, crop each face,
# warp the angled top-edge shot flat. Prints the pixel geometry gpu.js needs.
import json, sys
import numpy as np, cv2
from PIL import Image

OUT = sys.argv[1]

def load(p):
    return cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB)

def cutout(rgb, thr=236):
    """alpha = 0 for near-white pixels connected to the border"""
    h, w = rgb.shape[:2]
    white = (rgb.min(axis=2) >= thr).astype(np.uint8)
    n, lab = cv2.connectedComponents(white, connectivity=4)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    bg = np.isin(lab, [b for b in border if b != 0] if 0 not in border or True else []) & (white == 1)
    a = np.where(bg, 0, 255).astype(np.uint8)
    # soften: pixels near the backdrop get partial alpha from how far from white they are
    edge = cv2.dilate((a == 0).astype(np.uint8), np.ones((3, 3), np.uint8)) & (a == 255)
    soft = np.clip((255 - rgb.min(axis=2).astype(int)) * 6, 0, 255).astype(np.uint8)
    a = np.where(edge == 1, np.minimum(a, soft), a)
    a = cv2.erode(a, np.ones((2, 2), np.uint8))
    a = cv2.GaussianBlur(a, (3, 3), 0)
    return a

def save(rgb, a, name, width):
    h, w = rgb.shape[:2]
    H = round(h * width / w)
    im = np.dstack([rgb, a]) if a is not None else rgb
    img = Image.fromarray(im).resize((width, H), Image.LANCZOS)
    img.save(f'{OUT}/{name}.webp', quality=84, method=6)
    return [width, H]

geo = {}

# front: v01, crop y 250..1440 (drops the NVIDIA badge), shroud rect 88..2280 x 298..1215
f = load('hi/v01.jpg')
fa = cutout(f)
fa[1300:, 1300:] = 0  # badge
# only the shroud on the front: the bracket and PCB sit at the back of the card, so they ride on the back face
keep = np.zeros_like(fa); keep[298:1216, 88:2281] = 1; fa = fa * keep
cx0, cy0, cx1, cy1 = 0, 250, 2304, 1440
geo['front'] = {'crop': [cx0, cy0, cx1, cy1], 'shroud': [88, 298, 2280, 1215],
                'size': save(f[cy0:cy1, cx0:cx1], fa[cy0:cy1, cx0:cx1], 'front', 1600)}

# back: v05 turned 180 degrees (bracket right, fingers down, as seen from behind)
b = np.ascontiguousarray(load('hi/v05.jpg')[::-1, ::-1])
ba = cutout(b)
H5, W5 = b.shape[:2]
x0, y0, x1, y1 = 245, 553, 2142, 1343  # backplate in the unrotated shot
shroud = [W5 - 1 - x1, H5 - 1 - y1, W5 - 1 - x0, H5 - 1 - y0]
cx0, cy0, cx1, cy1 = 120, 340, 2200, 1400
geo['back'] = {'crop': [cx0, cy0, cx1, cy1], 'shroud': shroud,
               'size': save(b[cy0:cy1, cx0:cx1], ba[cy0:cy1, cx0:cx1], 'back', 1600)}

# bracket end: v03 as shot (front of the card on the right, top edge up)
e = load('hi/v03.jpg')
ea = cutout(e)
cx0, cy0, cx1, cy1 = 870, 135, 1440, 1600
geo['end'] = {'crop': [cx0, cy0, cx1, cy1], 'body': [878, 143, 1432, 1160],
              'size': save(e[cy0:cy1, cx0:cx1], ea[cy0:cy1, cx0:cx1], 'end', 400)}

# top edge: warp the angled shot flat. left = bracket, right = tail, top row = back, bottom row = front
t = load('hi/v04.jpg')
src = np.float32([[2115, 987], [427, 1482], [300, 1152], [2092, 782]])
TW, TH = 1600, 300
dst = np.float32([[0, 0], [TW, 0], [TW, TH], [0, TH]])
M = cv2.getPerspectiveTransform(src, dst)
top = cv2.warpPerspective(t, M, (TW, TH), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
# keep the edge itself: from the fins to the bottom of the lettering (the silver badge below is the front face)
top = cv2.resize(top[int(sys.argv[2]):int(sys.argv[3])], (TW, TH), interpolation=cv2.INTER_CUBIC)
Image.fromarray(top).save(f'{OUT}/top.webp', quality=84, method=6)
geo['top'] = {'size': [TW, TH]}

print(json.dumps(geo))
