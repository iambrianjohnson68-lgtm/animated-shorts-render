"""Frames -> contact sheet, and for a range also an mp4 with the voice and captions.
    python3 join3d.py <framesdir> <frames spec> <outdir>      (frame n = n/30 s of the voice)"""
import glob, os, re, subprocess, sys
from pathlib import Path

src, spec, out = sys.argv[1:4]
FPS, V = 30, '11_penicillin'
ROOT = Path(__file__).resolve().parents[2]
os.makedirs(out, exist_ok=True)
fr = sorted(glob.glob(f'{src}/*.jpg'))
run = lambda *a: subprocess.run(a, check=True)

step = max(1, len(fr) // 40)
run('montage', *sum((['-label', Path(f).stem, f] for f in fr[::step][:60]), []), '-geometry', '270x480+3+3' if len(fr) <= 12 else '180x320+2+2',
    '-tile', '6x' if len(fr) <= 12 else '10x', '-quality', '92', f'{out}/sheet.jpg')
if len(fr) <= 24:
    for f in fr:
        run('cp', f, out)

if re.fullmatch(r'\d+-\d+', spec):
    a, b = map(int, spec.split('-'))
    assert len(fr) == b - a + 1, f'{len(fr)} frames, wanted {b - a + 1}'
    t0, dur = a / FPS, (b - a + 1) / FPS
    ts = (ROOT / f'code/src/videos/{V}/timeline.ts').read_text(encoding='utf-8')
    import json
    words = json.loads(re.search(r'export const WORDS:.*?= (\[\[.*?\]\]);', ts).group(1))
    caps = json.loads(re.search(r'export const CAPS:.*?= (\[\[.*?\]\]);', ts).group(1))
    tc = lambda s: f'{int(s // 3600)}:{int(s // 60) % 60:02d}:{s % 60:05.2f}'
    ev = []
    for i, (x, y) in enumerate(caps):
        s, e = words[x][1] - t0, (words[caps[i + 1][0]][1] if i + 1 < len(caps) else words[y][2] + .3) - t0
        e = min(e, words[y][2] - t0 + .35)
        if e > 0 and s < dur:
            txt = re.sub(r'[,।]', '', ' '.join(w[0] for w in words[x:y + 1]))
            ev.append(f'Dialogue: 0,{tc(max(0, s))},{tc(min(dur, e))},D,,0,0,0,,{txt}')
    # plain white, thin black outline, as in the reference; centre at y 1190 of 1920 (inside the safe zone)
    ass = ('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\n\n[V4+ Styles]\n'
           'Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV\n'
           'Style: D,Noto Sans Devanagari,80,&H00FFFFFF,&H00000000,&H80000000,-1,1,4,2,2,65,120,672\n\n'
           '[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n' + '\n'.join(ev) + '\n')
    Path('cap.ass').write_text(ass, encoding='utf-8')
    run('ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-start_number', str(a), '-i', f'{src}/%05d.jpg',
        '-ss', f'{t0:.3f}', '-t', f'{dur:.3f}', '-i', str(ROOT / f'code/public/{V}/voice.wav'),
        '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,ass=cap.ass', '-c:v', 'libx264', '-profile:v', 'high', '-crf', '16',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
        '-c:a', 'aac', '-ar', '48000', '-b:a', '192k', '-movflags', '+faststart', f'{out}/shot.mp4')
print(os.listdir(out))
