"""Penicillin 60.0-61.9 s: Suresh comes home, well again."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
from yard import *
init(1801, 1858); yard(True); roses([(-2.2, 2.6), (2.4, 2.9), (-3.4, 4.2), (3.6, 4.4), (-1.75, -.9)])
s = Person('suresh', '.h'); place(s, (-.42, .0, 0), 62); [setattr(o, 'hide_render', True) for o in s.meshes if 'helmet' in o.name or 'strap' in o.name]
w = Person('wife', '.h'); place(w, (.42, .10, 0), -58); c = Person('child', '.h'); place(c, (.10, -.55, 0), -20)
def S0(p): p.reach('R', p.w('upperarm01.R') + V((.10, -.26, -.22)), (0, -1, -1)); p.hand('R', (.8, .1, .4), (0, .9, .3)); p.curl('R', (10, 12, 14, 18), 6); p.reach('L', p.w('upperarm01.L') + V((.30, -.02, -.16)), (0, 1, -1)); p.hand('L', (.9, 0, .3), (0, -.9, .3)); p.curl('L', (10, 12, 14, 18), 6)
def S1(p): p.turn('spine01', (0, 1, 0), 5); p.reach('L', (.26, .22, 1.20), (-.2, 1, -.6)); p.hand('L', (1, .0, .0), (0, -1, 0)); p.curl('L', (12, 14, 16, 20), 6); p.reach('R', (.0, -.34, 1.02), (-.6, -1, -.4)); p.hand('R', (.7, -.4, -.4), (.2, .3, -1)); p.curl('R', (12, 14, 16, 20), 6); p.turn('head', (0, 0, 1), -34)
def H0(p): p.reach('R', p.w('upperarm01.R') + V((-.26, .10, -.05)), (0, 1, -1)); p.hand('R', (-.9, 0, .4), (0, -.9, .2)); p.curl('R', (8, 10, 12, 14), 4); p.reach('L', p.w('upperarm01.L') + V((-.22, -.16, -.05)), (0, -1, -1)); p.hand('L', (-.9, 0, .4), (0, .9, .2)); p.curl('L', (8, 10, 12, 14), 4)
def H1(p): p.turn('spine01', (0, 1, 0), -5); p.turn('head', (0, 1, 0), -8); p.reach('R', (-.22, .16, 1.24), (.2, 1, -.6)); p.hand('R', (-1, .1, .1), (0, -1, 0)); p.curl('R', (12, 14, 16, 20), 6); p.reach('L', (-.18, -.16, 1.14), (.5, -1, -.5)); p.hand('L', (-.9, .2, .3), (-.3, .9, 0)); p.curl('L', (12, 14, 16, 20), 6); p.turn('head', (0, 0, 1), 26)
def C0(p): p.turn('head', (1, 0, 0), -8); [(p.reach(k, p.w('upperarm01.' + k) + V((g_ * .10, -.05, .34)), (g_, .2, -.2)), p.hand(k, (g_ * .2, 0, 1), (0, -1, 0)), p.curl(k, (6, 8, 10, 12), 4)) for k, g_ in (('R', -1), ('L', 1))]
def C1(p): C0(p); p.turn('spine01', (1, 0, 0), -6); p.turn('head', (0, 0, 1), 12)
act(s, [S0, S1], [(59.9, 0), (60.35, 0), (60.95, 1), (62, 1)], lambda p, t: p.gaze((0, -3, 1.55) if t > 60.8 else (.4, .1, 1.5))); act(w, [H0, H1], [(59.9, 0), (60.35, 0), (60.95, 1), (62, 1)], lambda p, t: p.gaze((-.35, 0, 1.65))); act(c, [C0, C1], [(59.9, 0), (60.4, 0), (60.8, 1), (61.2, 0), (61.6, 1), (62, 0)], lambda p, t: p.gaze((0, -3, 1.4)))
for f in frames_(): t = f / 30; c.rig.location.z = .10 * abs(math.sin((t - 60) * 6.2)); c.rig.keyframe_insert('location', frame=f); k = 1 - ss(59.9, 60.9, t); s.rig.location.x = -.40 - .5 * k; s.rig.keyframe_insert('location', frame=f); w.rig.location.x = .34 + .4 * k; w.rig.keyframe_insert('location', frame=f)
faces(s, [(59.9, SMILE), (60.8, JOY), (62, JOY)], (61.3,)); faces(w, [(59.9, JOY), (62, JOY)]); faces(c, [(59.9, JOY), (62, JOY)])
sun((-.5, .85, -.95), 3.8, (1, .94, .82), 1.5); sky()
camera([(59.9, (0, 0, 1.22), 2.0, 5, -10, 'hold'), (60.3, (0, 0, 1.22), 1.95, 5, -7, 'move'), (61.05, (-.02, -.05, 1.30), 1.32, 4, 2, 'hold'), (62, (-.02, -.05, 1.30), 1.22, 4, 6, 'hold')], lift=.08)
done()
