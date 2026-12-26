"""The framed photo of Ramesh for the finale: calm small smile, soft light. run3d.sh <out> 1 60 96 1 portrait, then the picture becomes labels/photo_ramesh.jpg."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
init(0, 3)
p = Person('ramesh'); place(p, (0, 0, 0), 6); e = p.w('eye.L').z; box((-2, .9, 0), (2, 1, 3), mat('back', '#7f98a4', '#93abb5', .8, 1.0), 0)
act(p, [lambda q: (q.turn('head', (0, 0, 1), -4), q.turn('neck01', (1, 0, 0), 2))], [(0, 0), (1, 0)], lambda q, t: q.gaze((0, -2.2, e)))
faces(p, [(0, {'mouthSmile': .42, 'cheekSquint': .22, 'eyeSquint': .12, 'browInnerUp': .12})])
flat_world('#dfe6ea', .55); lamp((-.9, -1.5, e + .55), 26, (1, .93, .84), .9, (0, 0, e)); lamp((1.2, -1.2, e + .1), 7, (.9, .95, 1), 1.1, (0, 0, e)); lamp((.5, .7, e + .7), 5, (1, .95, .88), .8, (0, 0, e))
camera([(0, (0, 0, e - .03), .37, 1, 0, 'hold'), (1, (0, 0, e - .03), .37, 1, 0, 'hold')], fov=22, lift=0, fill=0)
done()
