"""Every frame: find sudden black patches (NaN / dropped tiles). python tools/check_black.py <video.mp4> -> exit 1 if any."""
import subprocess, sys, numpy as np
b = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-vf', 'scale=54:96:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(b, np.uint8).reshape(-1, 96, 54).astype(int); k = (x < 9).mean((1, 2)); med = np.array([np.median(k[max(0, i - 6):i + 7]) for i in range(len(x))])
bad = [i for i in range(len(x)) if k[i] - med[i] > .04]; print(f'{len(x)} frames, black patches at: {bad or "none"}'); sys.exit(bool(bad))
