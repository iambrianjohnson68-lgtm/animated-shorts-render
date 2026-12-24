// 08 stepwell - procedural world materials. One shader family on MeshStandardMaterial, everything in WORLD space (no uv, no image files):
// 01 noise albedo, 02 bump from a height function, 03 per-pixel roughness (wet / dry), 06 fake subsurface light (cloth, leaves), 08 caustics, 09 Fresnel rim.
import * as THREE from 'three';
export const U = {time: {value: 0}, wy: {value: -100}, wet: {value: 0}, crack: {value: 0}, sun: {value: new THREE.Vector3(0, 1, 0)}, sunC: {value: new THREE.Color('#fff')}, rim: {value: new THREE.Color('#9fc4ff')}, hole: {value: 0}, pool: {value: 1}, dusk: {value: 0}, sky: {value: new THREE.Vector3(0, 1, 0)}, rays: {value: 1}, cloud: {value: 1}};
/** photo detail (Poly Haven, CC0): multiplied over the noise so close-ups hold up; filled when the images are loaded */
const blank = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); blank.needsUpdate = true;
export const PH: Record<string, {value: THREE.Texture}> = Object.fromEntries(['dirt_floor', 'clay_plaster', 'thatch_roof_angled', 'weathered_planks', 'rough_plaster_brick_02', 'hessian_230'].map((k) => [k, {value: blank as THREE.Texture}]));
const PHOTO: Record<string, [string, number, number]> = {ground: ['dirt_floor', 0.36, 0.6], earth: ['dirt_floor', 0.34, 0.42], ashlar: ['clay_plaster', 0.55, 0.5], tread: ['clay_plaster', 0.6, 0.5], rubble: ['clay_plaster', 0.8, 0.6], carved: ['clay_plaster', 0.5, 0.45], plaster: ['clay_plaster', 0.45, 0.75], wood: ['weathered_planks', 0.7, 0.8], straw: ['thatch_roof_angled', 0.5, 0.85], cloth: ['hessian_230', 2.2, 0.45], mud: ['dirt_floor', 0.6, 0.5]};
export const CUT = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
export const NOISE = /* glsl */ `
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .53*vn(p)+.27*vn(p*2.03+7.1)+.13*vn(p*4.1+3.7)+.07*vn(p*8.3+1.3);}
vec3 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h22(i+g);vec2 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=o.x;}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
float caus(vec2 p,float t){mat2 m=mat2(1.6,1.2,-1.2,1.6);float c=0.;vec2 q=p;for(int i=0;i<3;i++){q=m*q*.72+vec2(sin(q.y+t*1.1),cos(q.x-t*.9))*.55;c+=1./(1.+22.*abs(sin(q.x)*cos(q.y)));}return pow(c/3.,1.9)*3.2;}
`;
const KIND: Record<string, string> = {
  // sun-baked village ground: sand, worn paths, pebbles, dry grass stain
  ground: `float a=fbm(P*.35),b=fbm(P*2.6),g=smoothstep(.52,.72,fbm(P*.16+9.));vec3 pb=vor(P.xz*3.1);float peb=smoothstep(.2,.08,pb.x)*step(.72,pb.z);
    alb=mix(vec3(.50,.30,.15),vec3(.68,.46,.25),a);alb=mix(alb,vec3(.36,.36,.13),g*.75*smoothstep(.35,.6,b));alb*=.78+.42*b;alb=mix(alb,vec3(.58,.52,.46)*(.7+.5*pb.z),peb);
    float hw=length(P.xz);float ring=smoothstep(uHole+1.6,uHole+.1,max(abs(P.x),abs(P.z)));alb*=1.-.16*ring;h=b*.05+peb*.05+fbm(P*7.)*.012;ro=.96;`,
  // earth: strata in section and pit walls, stones, roots, blue wet aquifer
  earth: `float wob=(fbm(vec3(P.xz*.16,1.))-.5)*1.5,y=P.y+wob,b=fbm(P*3.2),f=fbm(P*vec3(1.2,7.,1.2));vec2 q=abs(N.x)>.6?P.zy:abs(N.y)>.6?P.xz:P.xy;
    vec3 c0=vec3(.36,.22,.11),c1=vec3(.60,.34,.16),c2=vec3(.70,.47,.25),c3=vec3(.50,.29,.17),c4=vec3(.42,.30,.22);
    alb=mix(c1,c0,smoothstep(-.75,-.2,y));alb=mix(alb,c2,smoothstep(-2.4,-2.9,y));alb=mix(alb,c3,smoothstep(-4.4,-4.7,y));alb=mix(alb,c4,smoothstep(-5.5,-6.1,y));alb=mix(alb,c2*.8,smoothstep(-11.,-12.,y));alb=mix(alb,c3*.82,smoothstep(-15.,-15.6,y));
    alb*=.72+.36*b+.22*f;vec3 s=vor(q*vec2(1.5,2.1)+wob*.3);float dst=length(cameraPosition-P),nr=smoothstep(34.,16.,dst);float st=0.;vec3 s2=vor(q*5.);float gr=smoothstep(.36,.2,s2.x)*smoothstep(.45,0.,abs(y+3.05))*.8*mix(.35,1.,nr);
    alb=mix(alb,mix(vec3(.40,.33,.27),vec3(.29,.25,.23),s.z)*(.7+.5*b),st);alb=mix(alb,vec3(.46,.39,.31)*(.6+.6*s2.z),gr);
    float aq=smoothstep(-5.3,-6.2,y)*smoothstep(-12.5,-10.8,y);alb=mix(alb,alb*vec3(.50,.56,.62),aq*.8);wetK=max(wetK,aq*.75);h=b*.10+st*.16*(1.-s.x*2.)+gr*.07+f*.05;ro=.95;`,
  // dressed sandstone: courses, joints, chipped edges, water marks
  ashlar: `bool top=abs(N.y)>.6;vec2 q=top?P.xz:abs(N.x)>.6?P.zy:P.xy;vec2 sz=top?vec2(1.15,.72):vec2(1.05,.5);float row=floor(q.y/sz.y);q.x+=row*.47+h13(vec3(row,3.,1.))*.3;vec2 id=floor(q/sz),u=fract(q/sz)*sz;
    vec2 ed=min(u,sz-u);float e=min(ed.x,ed.y),chip=fbm(P*6.)*.03,j=smoothstep(.006+chip*.5,.03+chip,e);float r=h13(vec3(id,2.)),b=fbm(P*2.2),f=fbm(P*14.);
    alb=mix(vec3(.52,.35,.20),vec3(.66,.48,.29),r);alb=mix(alb,vec3(.45,.28,.18),step(.86,r)*.7);alb*=.70+.38*b+.2*f;alb*=.50+.50*j;float strk=smoothstep(.55,.8,fbm(vec3(P.xz*1.7,P.y*.12)));if(!top)alb*=1.-.30*strk;
    h=j*.045+f*.018+b*.03+(r-.5)*.02;ro=.86-.1*f;`,
  // steps: clean pale treads over dark risers, worn lips (no joints, so the triangles read from far away)
  tread: `bool top=N.y>.6;float b=fbm(P*2.4),f=fbm(P*15.);alb=mix(vec3(.66,.46,.26),vec3(.80,.62,.38),b)*(.72+.36*f);if(top)alb*=1.22;else alb*=.80;float lip=smoothstep(.05,.0,abs(fract(P.y/.2143+.02)-.02)*.2143);h=b*.03+f*.02;alb*=1.+.18*lip;ro=.84;`,
  // rough dry-stone blocks (each instance has its own tone)
  rubble: `float b=fbm(P*3.),f=fbm(P*13.);alb=mix(vec3(.58,.45,.30),vec3(.75,.62,.44),b)*(.72+.4*f);alb=mix(alb,vec3(.44,.36,.29),smoothstep(.6,.8,fbm(P*1.4+4.))*.5);h=b*.07+f*.03;ro=.92;`,
  // drying mud
  mud: `vec3 v=vor(P.xz*.95+fbm(P*.7)*.7),v2=vor(P.xz*2.9+3.);float cr=smoothstep(.0,.085,v.y-v.x)*mix(1.,smoothstep(.0,.07,v2.y-v2.x),.6),b=fbm(P*3.);cr=mix(1.,cr,uCrack);alb=mix(vec3(.36,.25,.16),vec3(.66,.50,.33),uCrack*.8+.2*b)*(.75+.4*b)*(.35+.65*cr);h=cr*.07+b*.04;ro=mix(.35,.97,uCrack);wetK=max(wetK,(1.-uCrack)*.6);`,
  // carved palace stone: warmer, finer
  carved: `vec2 q=abs(N.x)>.6?P.zy:P.xy;float b=fbm(P*2.),f=fbm(P*15.),band=smoothstep(.02,.05,abs(fract(q.y/.75)-.5)*.75);vec2 d=abs(fract(q/vec2(.375,.375))-.5);float dia=smoothstep(.02,.05,abs(d.x+d.y-.36));float zone=step(fract(q.y/3.),.13);
    alb=mix(vec3(.80,.58,.36),vec3(.90,.72,.49),b)*(.74+.34*f);alb*=.62+.38*band;alb*=mix(1.,.55+.45*dia,zone);h=band*.03+dia*zone*.03+f*.012;ro=.84;`,
  plaster: `float b=fbm(P*1.6),f=fbm(P*9.);alb=diffuseColor.rgb*(.72+.36*b+.16*f);alb=mix(alb,vec3(.45,.30,.18),smoothstep(1.,.0,P.y)*.5);h=b*.05+f*.02;ro=.96;`,
  wood: `float g=fbm(vec3(P.x*2.,P.y*2.,P.z*2.)*vec3(6.,1.,6.));alb=diffuseColor.rgb*(.55+.8*g);h=g*.05;ro=.85;`,
  straw: `float g=vn(P*vec3(22.,5.,22.)),b=fbm(P*2.);alb=mix(vec3(.42,.28,.12),vec3(.66,.48,.23),g)*(.65+.6*b);h=g*.03;ro=.98;`,
  leaf: `float b=fbm(P*2.4);alb=diffuseColor.rgb*(.55+.8*b);h=0.;ro=.7;sss=.4;`,
  cloth: `float w=vn(P*vec3(70.,70.,70.)),b=fbm(P*3.);alb=diffuseColor.rgb*(.82+.2*w+.14*b);h=w*.006;ro=.95;sss=.9;`,
  ...Object.fromEntries(([['fur_goat', '.93,.88,.79', '.50,.29,.15', 4.4, .50], ['fur_goatB', '.12,.10,.09', '.80,.74,.66', 4.0, .63], ['fur_goatT', '.72,.48,.27', '.95,.90,.82', 4.6, .56], ['fur_cow', '.90,.86,.80', '.58,.50,.45', 1.7, .56], ['fur_camel', '.74,.52,.30', '.56,.36,.19', 1.4, .50], ['fur_dog', '.78,.54,.30', '.94,.89,.80', 6.0, .60]] as [string, string, string, number, number][]).map(([k, c1, c2, f, th]) => [k,
    // hair: fine strokes that follow the body, patches with ragged edges, paler belly, darker spine
    `float fz=${(k === 'fur_cow' || k === 'fur_camel' ? 0.5 : 1).toFixed(1)};vec3 hq=vO+(vec3(vn(vO*13.*fz),vn(vO*13.*fz+5.),vn(vO*13.*fz+9.))-.5)*.05/fz;vec3 h1=vec3(hq.x*.88-hq.y*.47,hq.x*.47+hq.y*.88,hq.z),h2=vec3(hq.x*.94+hq.y*.34,hq.y*.94-hq.x*.34,hq.z);float st1=.6*vn(h1*vec3(24.,170.,70.)*fz)+.4*vn(h2*vec3(37.,263.,110.)*fz+3.),st2=vn(h2*vec3(31.,205.,90.)*fz+7.);float pt=smoothstep(${th.toFixed(2)}-.035,${th.toFixed(2)}+.035,fbm(vO*${f.toFixed(1)}+3.7)+(st1-.5)*.09);alb=mix(vec3(${c1}),vec3(${c2}),pt);alb*=.62+.34*st1+.22*st2;alb*=mix(1.,.80,smoothstep(.2,1.,N.y));alb=mix(alb,alb*1.16+.03,smoothstep(-.2,-.9,N.y));h=(st1*.6+st2*.4)*.012;ro=.92;sss=.12;`])),
  ...Object.fromEntries(([['feather_w', '.95,.90,.80', '.78,.66,.50'], ['feather_r', '.55,.22,.08', '.22,.08,.04'], ['feather_b', '.80,.60,.34', '.42,.25,.12'], ['feather_k', '.07,.09,.09', '.03,.16,.14'], ['feather_pb', '.31,.34,.41', '.19,.21,.27'], ['feather_pw', '.45,.48,.54', '.29,.32,.38'], ['feather_pd', '.055,.06,.075', '.025,.028,.04']] as [string, string, string][]).map(([k, c1, c2]) => [k,
    // feathers: overlapping scallops with a pale shaft and a dark rim
    `vec2 fq=vec2(vO.x*30.+vO.y*9.,atan(vO.z,vO.y+.02)*4.6);fq.y+=mod(floor(fq.x),2.)*.5;vec2 fu=fract(fq)-vec2(.0,.5);float fr=length(vec2(fu.x*.95,fu.y*1.25));float rim=smoothstep(.62,.80,fr),sh=smoothstep(.05,.0,abs(fu.y))*(1.-fu.x);float bar=vn(vec3(vO.x*260.,vO.y*60.,vO.z*60.));alb=mix(vec3(${c1}),vec3(${c2}),rim*.75+.18*bar);alb+=sh*.10;alb*=.74+.34*bar;h=(1.-rim)*.006+bar*.002;ro=.62;sss=.18;`])),
  // pigeon: pale wing shield with the two dark bars; neck that turns green / purple with the viewing angle, slate head
  pig_wing: `vec2 fq=vec2(vO.x*44.,vO.y*34.);fq.y+=mod(floor(fq.x),2.)*.5;vec2 fu=fract(fq)-vec2(.0,.5);float rim=smoothstep(.60,.82,length(vec2(fu.x*.95,fu.y*1.25))),bar=vn(vO*vec3(190.,190.,70.));alb=mix(vec3(.46,.49,.55),vec3(.30,.33,.39),rim*.8+.15*bar);float bx=vO.x/1.35+.35*vO.y/1.35+.006*(vn(vO*60.)-.5);float bb=smoothstep(.0105,.0075,abs(bx+.052))+smoothstep(.0115,.0085,abs(bx+.098));alb=mix(alb,vec3(.045,.05,.065),clamp(bb,0.,1.));alb*=.76+.32*bar;h=(1.-rim)*.005+bar*.0015;ro=.66;sss=.15;`,
  pig_neck: `vec2 fq=vec2(vO.y*46.,atan(vO.z,vO.x+.001)*5.5);fq.y+=mod(floor(fq.x),2.)*.5;vec2 fu=fract(fq)-vec2(.0,.5);float rim=smoothstep(.60,.82,length(vec2(fu.x*.95,fu.y*1.25))),bar=vn(vO*vec3(190.,190.,70.));float y=vO.y/1.35,ir=smoothstep(-.045,-.005,y)*(1.-smoothstep(.062,.092,y)),fr=1.-abs(dot(N,normalize(cameraPosition-P)));vec3 sh=mix(vec3(.02,.30,.17),vec3(.34,.07,.30),smoothstep(.35,.75,fr*.75+.55*vn(vO*vec3(9.,16.,9.))));alb=mix(vec3(.27,.30,.37),vec3(.115,.13,.175),smoothstep(.055,.095,y));alb=mix(alb,sh,ir*.88);alb*=1.-.38*rim;alb*=.76+.36*bar;h=(1.-rim)*.0045+bar*.0015;ro=mix(.66,.34,ir);sss=.1;`,
  // white marble in big blocks with grey veins (09), and small red bricks laid in courses (09)
  marble: `vec2 q=abs(N.y)>.6?P.xz:abs(N.x)>.6?P.zy:P.xy;float b=fbm(P*.8),v=abs(fbm(P*vec3(1.1,1.9,1.1)+3.)-.5),vein=smoothstep(.03,.0,v)*.30;vec2 sz=vec2(1.5,.75);float row=floor(q.y/sz.y);q.x+=row*.75;vec2 u=fract(q/sz)*sz;float e=min(min(u.x,sz.x-u.x),min(u.y,sz.y-u.y)),j=smoothstep(.0,.02+px,e);alb=mix(vec3(.60,.565,.51),vec3(.76,.73,.67),b);alb=mix(alb,vec3(.40,.40,.43),vein);alb*=(.74+.26*j)*(.93+.14*h13(vec3(floor(q/sz),row)));h=j*.010+b*.01;ro=.36+.22*b;sss=.22;`,
  brick: `vec2 q=abs(N.y)>.6?P.xz:abs(N.x)>.6?P.zy:P.xy;vec2 sz=vec2(.62,.235);float row=floor(q.y/sz.y);q.x+=row*.31;vec2 id=floor(q/sz),u=fract(q/sz)*sz;float e=min(min(u.x,sz.x-u.x),min(u.y,sz.y-u.y)),j=smoothstep(.004,.022+px,e),r=h13(vec3(id,4.)),b=fbm(P*3.);alb=mix(vec3(.46,.17,.09),vec3(.66,.30,.16),r);alb=mix(alb,vec3(.34,.13,.09),step(.88,r)*.7);alb*=.74+.42*b;alb=mix(vec3(.55,.47,.37)*(.7+.4*b),alb,j);h=j*.03+b*.02;ro=.93;`,
  // tower skin: steel-blue glass in floors and mullions, some windows lit at dusk (10); raw concrete with pour lines and tie holes (10)
  glass: `float al=dot(P.xz,vec2(-N.z,N.x));bool up=abs(N.y)>.6;vec2 sz=vec2(.36,.46),q=vec2(al,P.y),id=floor(q/sz),u=fract(q/sz);float r=h13(vec3(id,5.)),mu=smoothstep(.10,.05,min(u.x,1.-u.x)),sp=smoothstep(.20,.15,u.y),b=fbm(P*.5);
    alb=mix(vec3(.10,.17,.24),vec3(.26,.36,.44),r*.6+b*.4);alb=mix(alb,vec3(.62,.64,.66),mu*.8);alb=mix(alb,vec3(.50,.53,.56),sp);if(up)alb=vec3(.55,.55,.54);float fin=smoothstep(.06,.0,abs(fract(P.y/3.2)-.5));alb=mix(alb,vec3(.16,.18,.20),fin*(up?0.:1.));alb*=1.-.55*uDusk;alb+=(up?0.:1.)*uDusk*step(.70,r)*(1.-mu)*(1.-sp)*vec3(1.7,.95,.34);h=(mu+sp)*.012;ro=mix(.12,.42,max(mu,sp));`,
  concrete: `vec2 q=abs(N.y)>.6?P.xz:abs(N.x)>.6?P.zy:P.xy;float b=fbm(P*1.4),f=fbm(P*9.);alb=mix(vec3(.40,.385,.36),vec3(.58,.565,.53),b)*(.80+.3*f);float ln=smoothstep(.03+px,.0,abs(fract(q.y/.92)-.5)*.92);alb*=1.-.30*ln;vec2 t=fract(q/vec2(.92,.92))-.25;alb*=1.-.45*smoothstep(.045+px,.02,length(t*.92));alb*=1.-.22*smoothstep(.55,.8,fbm(vec3(P.xz*1.6,P.y*.14)));h=-ln*.02+f*.012;ro=.9;`,
  // elephant hide: cracked plates, deep folds, rings round the trunk, pink freckles, dust on the legs, chalk dots painted on the forehead (09)
  hide: `vec3 q=vO;float d1=vn(q*vec3(5.,11.,5.)),d2=fbm(q*3.1+2.);vec3 v1=vor(vec2(q.x*7.+q.z*3.,q.y*9.+q.z*2.)+d2*1.2),v2=vor(vec2(q.x*19.-q.z*8.,q.y*24.+q.z*7.));float ck=smoothstep(.0,.16,v1.y-v1.x),cf=smoothstep(.0,.24,v2.y-v2.x),tr=smoothstep(2.08,2.28,q.x)*smoothstep(2.35,2.05,q.y),rg=pow(.5+.5*sin(q.y*60.+5.*vn(q*7.)),3.),fold=smoothstep(.54,.74,vn(q*vec3(2.4,8.5,2.4)+4.));
    alb=mix(vec3(.150,.138,.128),vec3(.315,.292,.268),.55*d2+.45*d1);alb*=.58+.26*ck+.20*cf;alb*=1.-.34*fold;alb*=1.-tr*.42*rg;float fk=smoothstep(1.7,2.5,q.x)*smoothstep(.58,.64,vn(q*26.))*smoothstep(.46,.62,vn(q*6.));alb=mix(alb,vec3(.50,.29,.24),.6*fk);alb=mix(alb,vec3(.46,.34,.22),.5*smoothstep(1.1,.05,P.y)*(.4+.6*d1));
    float hd=smoothstep(1.62,1.8,q.x)*smoothstep(1.95,2.15,q.y)*step(abs(q.z),.36)*step(q.x,2.25);vec2 g=vec2(q.z*11.,q.y*11.);g.x+=.5*mod(floor(g.y),2.);vec2 gi=floor(g),gf=fract(g)-.5;float dt=smoothstep(.21,.13,length(gf))*hd;alb=mix(alb,mix(vec3(.86,.82,.74),vec3(.80,.22,.34),step(.5,h13(vec3(gi,2.)))),dt*.85);h=(ck*.55+cf*.35)*.018-fold*.024-tr*rg*.026;ro=.9;sss=.05;`,
  // embroidered elephant blanket: deep red with gold lozenges, dots and striped borders (09)
  capar: `vec3 q=vO;vec2 g=vec2(q.x*4.6,(q.y*1.1+abs(q.z))*4.6),f=fract(g)-.5;float di=abs(f.x)+abs(f.y),st=smoothstep(.36,.32,di)-smoothstep(.26,.22,di)+smoothstep(.12,.07,length(f)),bx=min(q.x+1.09,.73-q.x),bd=q.x<1.?smoothstep(.17,.155,bx)-smoothstep(.035,.02,bx):0.,hm=q.x<1.?smoothstep(1.52,1.50,q.y):smoothstep(.20,.23,abs(q.z));float gd=clamp(max(st,(bd+hm)*(.45+.55*step(.5,fract((q.x+q.y)*13.)))),0.,1.),w=vn(q*vec3(95.)),b=fbm(q*4.);alb=mix(vec3(.50,.020,.028)*(.62+.35*w+.3*b),vec3(.86,.54,.12)*(.7+.45*w),gd);h=gd*.012+w*.004;ro=mix(.86,.36,gd);sss=.25;`,
  metal: `float b=fbm(P*9.);alb=diffuseColor.rgb*(.7+.5*b);h=b*.008;ro=.32+.2*b;`,
};
/** a world material; clip = belongs to the sliced ground */
export const mk = (kind: keyof typeof KIND | string, o: THREE.MeshStandardMaterialParameters & {clip?: boolean; bump?: number; dry?: boolean} = {}) => { const {clip, bump = 1, dry, ...p} = o, ph = PHOTO[kind], m = new THREE.MeshStandardMaterial({color: '#ffffff', roughness: 0.9, metalness: kind === 'metal' ? 0.85 : 0, ...p});
  if (clip) { m.clippingPlanes = [CUT]; m.clipShadows = true; }
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, {uTime: U.time, uWy: U.wy, uCrack: U.crack, uSun: U.sun, uSunC: U.sunC, uRim: U.rim, uHole: U.hole, uPool: U.pool, uDusk: U.dusk, uCloud: U.cloud, ...(ph ? {tPh: PH[ph[0]]} : {})});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWN;varying vec3 vO;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.);vec3 nq=objectNormal;
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq;nq=mat3(instanceMatrix)*nq;
      #endif
      vO=transformed*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vW=(modelMatrix*wq).xyz;vWN=normalize(mat3(modelMatrix)*nq);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;varying vec3 vWN;varying vec3 vO;uniform float uTime,uWy,uCrack,uHole,uPool,uDusk;uniform vec3 uSun,uSunC,uRim;uniform float uCloud;${NOISE}${ph ? `uniform sampler2D tPh;vec3 triP(vec3 p,vec3 n){vec3 w=pow(abs(n),vec3(4.));w/=w.x+w.y+w.z;vec3 m=textureLod(tPh,vec2(.5),12.).rgb;return (texture2D(tPh,p.zy).rgb*w.x+texture2D(tPh,p.xz).rgb*w.y+texture2D(tPh,p.xy).rgb*w.z)/max(m,vec3(.02));}` : ''}\nfloat gH,gRo,gSss,gWet;vec3 gN;
      vec3 bumpN(vec3 n,float h,float k){vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);det*=float(gl_FrontFacing)*2.-1.;vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);vec3 q=abs(det)*n-k*g;float l=dot(q,q);return l>1e-24?q/sqrt(l):n;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {vec3 P=vW,N=vWN/max(length(vWN),1e-5),alb=diffuseColor.rgb;float h=0.,ro=.9,sss=0.,px=length(fwidth(P));float inH=step(max(abs(P.x),abs(P.z)),uHole+${kind === 'earth' ? '.42' : '.04'});float under=smoothstep(.02,-.02,P.y-uWy)*inH,near=smoothstep(.55,.0,P.y-uWy)*(1.-under);near*=inH;float wetK=max(under,near*.85);
       ${dry ? 'under=0.;near=0.;wetK=0.;' : ''}
       ${KIND[kind]}
       ${ph ? `{vec3 q=triP(P*${ph[1].toFixed(2)},N);alb*=mix(vec3(1.),q,${ph[2].toFixed(2)});h+=(dot(q,vec3(.33))-1.)*.045*smoothstep(.0045,.0012,px);}` : ''}
       {float dp=smoothstep(-1.,-19.5,P.y)*inH*step(6.,uHole);alb*=mix(vec3(1.),vec3(.34,.40,.52),dp);}
       alb*=1.-.34*uCloud*smoothstep(.50,.66,fbm(vec3(P.xz*.045+vec2(uTime*.11,uTime*.05),2.)))*step(.2,N.y+.6)*(1.-uDusk);
       wetK*=step(-90.,uWy);alb*=mix(1.,.52,wetK*.9);ro=mix(ro,.16+.12*vn(P*9.),wetK*.85);h*=1.-.35*wetK;
       alb=mix(alb,alb*vec3(.45,.86,.92),under*(1.-exp(-max(0.,uWy-P.y)*.9)));
       diffuseColor.rgb=${kind === 'rubble' || kind === 'carved' ? 'alb*diffuseColor.rgb' : 'alb'};gH=h;gRo=ro;gSss=sss;gWet=under;gN=N;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRo;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{float fade=smoothstep(.030,.004,length(fwidth(vW)))*.8+.2;fade*=1./(1.+length(vViewPosition)*.03);vec3 nb=bumpN(normal,gH,${(1.0 * (bump as number)).toFixed(2)}*fade);normal=normalize(mix(normal,nb,.75));}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {vec3 V=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,V),0.,1.),4.);totalEmissiveRadiance+=uRim*fr*.10*diffuseColor.rgb;
       if(gWet>.0){float c=caus(vW.xz*1.35+vW.y*.4,uTime);totalEmissiveRadiance+=diffuseColor.rgb*uSunC*c*gWet*.62*exp(-max(0.,uWy-vW.y)*.12)*(1.-uDusk*.7);}
       if(gSss>.0){float b=max(0.,dot(-gN,uSun)*.8+.2);totalEmissiveRadiance+=diffuseColor.rgb*uSunC*gSss*.42*b;}}`); };
  m.customProgramCacheKey = () => `w8-${kind}-${bump}-${clip ? 1 : 0}-${dry ? 1 : 0}`; return m; };
/** soft round sprite (dust, glow) */
export const softTex = (() => { if (typeof document === 'undefined') return null as any; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!; for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 6 * Math.sqrt(i) * 1.6, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, q = 58 - r * 0.45, k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, 'rgba(255,255,255,.13)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 256, 256); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
export const glowTex = (() => { if (typeof document === 'undefined') return null as any; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d')!, k = g.createRadialGradient(64, 64, 0, 64, 64, 64); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(0.18, 'rgba(255,255,255,.75)'); k.addColorStop(0.5, 'rgba(255,255,255,.16)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
