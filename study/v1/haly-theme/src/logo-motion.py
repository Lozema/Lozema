"""Makes src/logo-motion.png from the owner's animation Lozema-Code.gif: the 68 frames that move, white with transparency, one below the other.   python3 src/logo-motion.py Lozema-Code.gif"""
import os, sys
import numpy as np
from PIL import Image, ImageSequence

W, H = 417, 62  # one frame, three times the size on screen
HERE = os.path.dirname(os.path.abspath(__file__))
frames = [np.asarray(f.convert('RGB'))[:, :, 1].astype(np.float32) for f in ImageSequence.Iterator(Image.open(sys.argv[1]))]
red = np.median(frames[0])
sheet = Image.new('L', (W, H * 68))
for i, f in enumerate(frames[9:77]):  # before and after these the picture stands still
    white = np.clip((f - red) / (255 - red), 0, 1) * 255
    sheet.paste(Image.fromarray(white.astype('uint8')).crop((0, 106, 910, 241)).resize((W, H), Image.LANCZOS), (0, H * i))
levels = sheet.point(lambda v: round(v / 17))
out = Image.frombytes('P', levels.size, levels.tobytes())
out.putpalette([255] * 48)
out.save(os.path.join(HERE, 'logo-motion.png'), transparency=bytes(i * 17 for i in range(16)), bits=4)
