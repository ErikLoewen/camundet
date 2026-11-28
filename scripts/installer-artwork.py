"""Convert original SVGs to Windows formats without changing their paths."""
from pathlib import Path
import struct
import subprocess
import sys

source, target = Path(sys.argv[1]), Path(sys.argv[2])
target.mkdir(parents=True, exist_ok=True)

def render(name, size, background=None):
    args = ['rsvg-convert', '--keep-aspect-ratio', '--width', str(size), '--height', str(size)]
    if background:
        args += ['--background-color', background]
    return subprocess.check_output(args + [str(source / name)])

images = []
for size in [16, 24, 32, 48, 64, 128, 256]:
    png = render('signet.svg', size)
    pixels = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-vf', 'vflip', '-f', 'rawvideo', '-pix_fmt', 'bgra', 'pipe:1'], input=png)
    mask = bytes(((size + 31) // 32) * 4 * size)
    dib = struct.pack('<IiiHHIIiiII', 40, size, size * 2, 1, 32, 0, len(pixels), 0, 0, 0, 0)
    images.append((size, dib + pixels + mask))
offset = 6 + len(images) * 16
entries = []
for size, data in images:
    entries.append(struct.pack('<BBBBHHII', size % 256, size % 256, 0, 0, 1, 32, len(data), offset))
    offset += len(data)
(target / 'signet.ico').write_bytes(struct.pack('<HHH', 0, 1, len(images)) + b''.join(entries) + b''.join(data for _, data in images))

for name, size, canvas in [('logo', 150, '164:314'), ('signet', 55, '55:55')]:
    png = render(name + '.svg', size, '#F7F5ED')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', 'pipe:0', '-vf', 'pad=' + canvas + ':(ow-iw)/2:(oh-ih)/2:color=0xF7F5ED', '-frames:v', '1', '-pix_fmt', 'bgr24', str(target / (name + '.bmp'))], input=png, check=True)
