"""Every frame: find frozen stretches (the same picture held for 4+ frames; our camera never stops completely). python tools/check_freeze.py <video.mp4> -> exit 1 if any."""
import subprocess, sys, numpy as np
b = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', 'scale=108:192:flags=area,format=gray', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(b, np.uint8).reshape(-1, 192, 108).astype(np.int16); d = np.abs(np.diff(x, axis=0)).mean((1, 2)); lim = float(sys.argv[2]) if len(sys.argv) > 2 else 0.03; runs = []
for i in np.where(d < lim)[0]:
    if runs and runs[-1][1] == i: runs[-1][1] = i + 1
    else: runs.append([i, i + 1])
bad = [(int(a), int(z)) for a, z in runs if z - a >= 3]; print(f'{len(x)} frames, median change {np.median(d):.3f}, frozen stretches: {bad or "none"}'); sys.exit(bool(bad))
