// 08 stepwell - sunrays: light from the open sky is smeared away from the sun, so trees, huts and people cut real shafts into the haze.
import * as THREE from 'three';
import {Effect, EffectAttribute, BlendFunction} from 'postprocessing';
import {U} from './mats';
const frag = /* glsl */ `uniform vec2 uS;uniform float uK,uA;uniform vec3 uC;
void mainImage(const in vec4 inputColor,const in vec2 uv,const in float depth,out vec4 outputColor){
  if(uK<=0.001){outputColor=inputColor;return;}
  vec2 d=uS-uv;float L=length(d*vec2(uA,1.));vec2 st=d/float(48)*min(1.,.95/max(L,.001));float j=fract(sin(dot(uv,vec2(12.9898,78.233)))*43758.5453);vec2 p=uv+st*j;float s=0.,w=1.,W=0.;
  for(int i=0;i<48;i++){if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){float z=readDepth(p);vec3 c=texture2D(inputBuffer,p).rgb;float l=dot(c,vec3(.3,.55,.15));s+=step(.99995,z)*smoothstep(.45,1.5,l)*w;}W+=w;w*=.968;p+=st;}
  float g=exp(-L*L*2.2);vec3 ray=uC*(s/W)*uK*(.55+.9*g);vec3 halo=uC*uK*(.20*exp(-L*3.2)+.07*exp(-L*1.2));vec3 o=inputColor.rgb;float lum=dot(o,vec3(.33)),near=1.-smoothstep(.992,.9988,depth);/* figures close to us keep their blacks */ float room=(1.-smoothstep(.35,1.2,lum)*.6)*mix(1.,.10,near);float sky=step(.99995,depth);outputColor=vec4(o+(ray*mix(.85,.10,sky)+halo*mix(.55,.35,sky))*room,inputColor.a);}`;
export class SunRays extends Effect { constructor() { super('SunRays', frag, {blendFunction: BlendFunction.NORMAL, attributes: EffectAttribute.DEPTH | EffectAttribute.CONVOLUTION, uniforms: new Map<string, THREE.Uniform>([['uS', new THREE.Uniform(new THREE.Vector2())], ['uK', new THREE.Uniform(0)], ['uA', new THREE.Uniform(0.5625)], ['uC', new THREE.Uniform(new THREE.Color('#ffe0a8'))]])}); }
  sync(cam: THREE.PerspectiveCamera) { const s = U.sky.value, v = cam.position.clone().addScaledVector(s, 200).project(cam), f = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion), front = THREE.MathUtils.smoothstep(f.dot(s), 0.05, 0.6); this.uniforms.get('uS')!.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5); this.uniforms.get('uK')!.value = front * U.rays.value; this.uniforms.get('uA')!.value = cam.aspect; this.uniforms.get('uC')!.value.copy(U.sunC.value); } }
/** wrapper: the engine calls update(camera, scene) every frame */
export const makeRays = () => { const e: any = new SunRays(), base = e.update.bind(e); e.update = (a: any, b: any, c: any) => { if (a && a.isCamera) e.sync(a); else base(a, b, c); }; return e; };
