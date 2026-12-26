// The painted look: banded light, violet shadows, ink lines, lantern glow, paper.
import * as T from "three";
import { layer } from "./paint.mjs";
import { house } from "./style.mjs";
export const LAMPS = 8;
export const JOINTS = 14, ACTORS = 320;
export const shared = {
  uTex: { value: null },
  uTime: { value: 0 },
  uBones: { value: null },
  uKey: { value: new T.Vector3(-0.45, 0.7, 0.62).normalize() },
  uSun: { value: new T.Vector3(1, 0.8, 0.7) },
  uShade: { value: new T.Vector3(0.4, 0.36, 0.6) },
  uNight: { value: 0.5 },
  uStorm: { value: 0 },
  uCalm: { value: 0 },
  // How much snow has settled on whatever faces up outdoors.
  uSnow: { value: 0 },
  // The room being looked at. Anything in front of it is cut away.
  uPeek0: { value: new T.Vector3() },
  uPeek1: { value: new T.Vector3() },
  uPeek: { value: 0 },
};
// True when the line from the eye reaches this point before it enters the room.
// Lines that come in through the ceiling are left alone, so floors stay whole.
const cut = /* glsl */ `
bool blocks(vec3 at){
 vec3 mid=(uPeek0+uPeek1)*.5, half_=(uPeek1-uPeek0)*.5*uPeek, d=at-cameraPosition; d+=vec3(equal(d,vec3(0)))*1e-5;
 vec3 a=(mid-half_-cameraPosition)/d, b=(mid+half_-cameraPosition)/d, lo=min(a,b), hi=max(a,b);
 float side=max(lo.x,lo.z), go=max(side,lo.y);
 return side>=lo.y && go>1.002 && min(min(hi.x,hi.y),hi.z)>go;
}`;
// Draws a thing in front of everything else, whatever stands before it. Its own
// parts still cover each other in the right order.
const nearest = "gl_Position.z=gl_Position.z*.25-gl_Position.w*.75;";
const vert = /* glsl */ `
in vec3 aColor; in vec4 aMeta;
#ifdef RIG
uniform sampler2D uBones; in vec3 aJoint; in float aRow; in vec4 aTint;
mat4 bone(float j){int x=int(j+.5)*3,y=int(aRow+.5);
 return transpose(mat4(texelFetch(uBones,ivec2(x,y),0),texelFetch(uBones,ivec2(x+1,y),0),texelFetch(uBones,ivec2(x+2,y),0),vec4(0,0,0,1)));}
#else
in vec4 aMove;
#endif
uniform float uTime,uCalm,uStorm,uPeek; uniform vec3 uPeek0,uPeek1;
${cut}
out vec3 vPos,vN,vC,vLocal; out vec2 vUv; flat out vec4 vMeta; out float vDepth,vGlow;
void main(){
 vec4 p=vec4(position,1.); vec3 n=normal; vC=aColor; vUv=uv; vMeta=aMeta; vGlow=aMeta.y; vLocal=position;
#ifdef RIG
 mat4 b=bone(aJoint.x); if(aJoint.z>0.) b=b*(1.-aJoint.z)+bone(aJoint.y)*aJoint.z;
 p=b*p; n=mat3(b)*n; vMeta.z=fract(aMeta.z+aRow*.377)*.9+.05; vMeta.w=aTint.w; vC*=aTint.rgb;
#else
 p=modelMatrix*p; n=mat3(modelMatrix)*n;
 float k=aMove.x, t=uTime*(1.-uCalm); vec3 o=(modelMatrix*vec4(aMove.yzw,1.)).xyz; float ph=o.x*1.7+o.z*2.3+o.y*.6;
 if(k>.5){ vec3 d=p.xyz-o; float gust=1.+uStorm*2.5;
  if(k<1.5){float a=(.035*sin(t*1.3+ph)+.02*sin(t*2.1+ph))*gust; float c=cos(a),s=sin(a); d.xy=mat2(c,s,-s,c)*d.xy; n.xy=mat2(c,s,-s,c)*n.xy;}
  else if(k<2.5){float a=t*.7+ph,c=cos(a),s=sin(a); d.xy=mat2(c,s,-s,c)*d.xy; n.xy=mat2(c,s,-s,c)*n.xy;}
  else if(k<3.5){float w=clamp(-d.y,0.,3.); d.z+=w*gust*(.09*sin(t*1.7+p.x*2.6+w*1.2)+.04*sin(t*3.1+p.x*5.)); d.x+=w*.025*sin(t*1.3+ph)*gust;}
  else if(k<4.5){d+=vec3(sin(t*1.1+p.y*1.3+ph),.4*sin(t*1.6+p.x*2.),cos(t*.9+p.x))*.035*gust*clamp(length(d),.3,2.);}
  else if(k<5.5){float f=1.+.16*sin(t*9.+ph*3.)+.1*sin(t*14.3+ph); d.y*=f; d.x+=max(d.y,0.)*.14*sin(t*7.+d.y*5.+ph);}
  else if(k<6.5)d.y+=.07*sin(t*1.4+ph);
  else {float a=t*.74;d.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*d.xz;n.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*n.xz;}
  p.xyz=o+d; }
#endif
 vPos=p.xyz; vN=n; vec4 mv=viewMatrix*p; vDepth=-mv.z; gl_Position=projectionMatrix*mv;
#ifdef FRONT
 ${nearest}
#endif
#ifdef RIG
 // People are never sliced. Those in or beside the room always show, and
 // anyone else in the way is hidden whole.
 vec3 who=(bone(0.)*vec4(0.,.7,0.,1.)).xyz, off=max(uPeek0-who,who-uPeek1);
 if(uPeek>.5 && max(off.x,max(off.y,off.z))>.9 && blocks(who)) gl_Position=vec4(2.,2.,2.,1.);
#endif
}`;
const frag = /* glsl */ `
precision highp float; precision highp sampler2DArray;
uniform sampler2DArray uTex; uniform vec4 uLamps[${LAMPS}]; uniform vec3 uRoom0,uRoom1,uKey,uSun,uShade; uniform float uTime,uNight,uFade,uStorm,uCalm,uPeek,uSnow; uniform vec3 uPeek0,uPeek1;
${cut}
in vec3 vPos,vN,vC,vLocal; in vec2 vUv; flat in vec4 vMeta; in float vDepth,vGlow;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oI;
float noise(vec2 p){return texture(uTex,vec3(p,${layer.plain}.)).r;}
void main(){
#if !defined(RIG) && !defined(FRONT)
 if(uPeek>.01 && blocks(vPos)) discard;
#endif
 vec3 N=normalize(vN); if(dot(N,cameraPosition-vPos)<0.) N=-N;
 float t=uTime*(1.-uCalm);
 float grain=(noise(vPos.xy*.21+vPos.z*.13)-.9)*2.2;
 vec3 base; float glow=vGlow;
 if(vMeta.x>39.){
  float s=noise(vec2(vUv.x*1.3,vUv.y*.35+t*.32)), r=noise(vUv*.8-vec2(t*.05,t*.12));
  float b=smoothstep(.905,.925,s)+.6*smoothstep(.9,.91,r);
  base=vC*(.86+.1*b)+vec3(.3,.28,.2)*smoothstep(.93,.945,s);
 } else base=vC*texture(uTex,vec3(vUv,vMeta.x)).rgb;
#ifndef RIG
 if(uSnow>0. && vMeta.x<39.) base=mix(base,vec3(.93,.965,1.),uSnow*smoothstep(.5,.6,N.y+grain*.45+.62*smoothstep(.55,.7,noise(vPos.xy*.043+vPos.z*.02+.31)*1.6-.86+grain*.12)*smoothstep(12.,2.,vPos.y))*smoothstep(.6,.95,vMeta.w)*(1.-clamp(glow*2.,0.,1.)));
#endif
 float key=dot(N,uKey)*.5+.5+grain*.16;
 float band=.5*smoothstep(.4,.46,key)+.5*smoothstep(.7,.76,key);
 // Lantern pools, in two steps like a painted cel.
 float lamp=0.;
 for(int i=0;i<${LAMPS};i++){vec3 d=uLamps[i].xyz-vPos; float q=dot(d,d); lamp+=uLamps[i].w*(.62+.38*dot(N,d)/sqrt(q+.01))/(1.+q*.16);}
#ifdef RIG
 lamp+=.5+.24*N.y+.16*N.z;
#endif
 lamp+=grain*.1;
 float pool=.45*smoothstep(.16,.3,lamp)+.35*smoothstep(.46,.56,lamp)+.2*smoothstep(.86,.98,lamp);
 vec3 a=min(vPos-uRoom0,uRoom1-vPos); a.z=vPos.z-uRoom0.z;
 float corner=smoothstep(0.,1.1,a.x+.12)*smoothstep(0.,1.25,a.z+.12)*smoothstep(0.,1.5,a.y+.45);
 corner=mix(1.,.62+.38*corner,.85);
 vec3 inside=base*mix(vec3(.50,.36,.44),vec3(1.0,.88,.74),clamp(band*.42+pool*.72,0.,1.))*corner;
 inside+=base*vec3(.3,.17,.05)*pool*pool;
 vec3 outside=base*mix(uShade,uSun,band)+base*vec3(.5,.3,.12)*pool*uNight;
 vec3 c=mix(inside,outside,min(1.,vMeta.w));
 // Moonlight catching the rim of things.
 float rim=1.-abs(dot(N,normalize(cameraPosition-vPos)));
 c+=vMeta.w*uSun*.1*smoothstep(.72,.8,rim)*step(0.,N.y+.2);
 c=mix(c,base*1.12+.05,clamp(glow,0.,1.));
 c*=uFade;
#ifdef RIG
 if(vMeta.w>1.5){if(mod(gl_FragCoord.x+gl_FragCoord.y*2.,5.)<1.)discard;c=mix(c,vec3(.48,.89,1.),.34);glow+=.35;}
#endif
 oC=vec4(c,glow*uFade); oI=vec4(normalize(mat3(viewMatrix)*N).xy,vDepth,vMeta.z);
}`;
export function toon(rig, two, front) {
  return new T.ShaderMaterial({
    glslVersion: T.GLSL3,
    vertexShader: vert,
    fragmentShader: frag,
    defines: { ...(rig && { RIG: 1 }), ...(front && { FRONT: 1 }) },
    side: two ? T.DoubleSide : T.FrontSide,
    uniforms: {
      ...shared,
      uLamps: { value: Array.from({ length: LAMPS }, () => new T.Vector4(0, 0, 0, 0)) },
      uRoom0: { value: new T.Vector3(-99, -99, -99) },
      uRoom1: { value: new T.Vector3(99, 99, 99) },
      uFade: { value: 1 },
    },
  });
}
const puffs = /* glsl */ `
in vec4 aPuff; in vec4 aLook; uniform float uTime,uCalm; out vec2 q; out float life; out vec4 look;
void main(){ float t=uTime*(1.-.85*uCalm); life=fract(t*aLook.x+aPuff.w); look=aLook; q=position.xy*2.;
 float s=aLook.y*(.45+life*1.15);
 vec3 c=aPuff.xyz+vec3(sin(life*5.+aPuff.w*40.)*.16*(1.+life),life*aLook.z,cos(life*4.+aPuff.w*30.)*.1);
 vec4 mv=viewMatrix*vec4(c,1.); mv.xy+=position.xy*s*2.; gl_Position=projectionMatrix*mv; }`;
const puffFrag = /* glsl */ `
precision highp float; precision highp sampler2DArray; uniform sampler2DArray uTex; uniform float uTime; in vec2 q; in float life; in vec4 look;
layout(location=0) out vec4 oC; layout(location=1) out vec4 oI;
void main(){ float r=length(q); if(look.w>1.5){ // embers and fireflies
  float a=smoothstep(1.,.2,r)*(1.-life)*smoothstep(0.,.2,life); oC=vec4(1.,.72,.3,a); oI=vec4(0); return; }
 // A drawn puff: solid middle, soft wobbling edge, eaten away as it fades.
 float n=texture(uTex,vec3(q*.18+look.x*7.+life*.12,0.)).r;
 float e=r+(.9-n)*2.6*(.35+life); float a=1.-smoothstep(.62,.86,e+life*.55); a*=smoothstep(0.,.14,life)*(1.-life*.75);
 float lit=smoothstep(.1,.2,q.y-q.x*.4+(n-.9)*3.);
 vec3 c=mix(vec3(.93,.83,.79),vec3(1.,.98,.92),lit);
 oC=vec4(c,a*.5*look.w); oI=vec4(0); }`;
export function steam(max) {
  const g = new T.InstancedBufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4), b = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4);
  g.setAttribute("aPuff", a);
  g.setAttribute("aLook", b);
  g.instanceCount = 0;
  const mesh = new T.Mesh(g, new T.ShaderMaterial({
    glslVersion: T.GLSL3, vertexShader: puffs, fragmentShader: puffFrag, uniforms: shared,
    transparent: true, depthWrite: false, blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  mesh.fill = (list) => {
    let n = 0;
    for (const s of list)
      for (let i = 0; i < (s.n || 5) && n < max; i++, n++) {
        a.setXYZW(n, s.x + (s.wide || 0) * Math.sin(i * 5.1), s.y, s.z + (s.wide || 0) * 0.5 * Math.cos(i * 3.7), i / (s.n || 5) + ((s.x * 0.37) % 1));
        b.setXYZW(n, s.speed || 0.16, s.size || 0.5, s.rise || 2, s.ember ? 2 : s.a || 1);
      }
    g.instanceCount = n;
    a.needsUpdate = b.needsUpdate = true;
  };
  return mesh;
}
// Snow falling past the lodge, or petals and fireflies drifting by the island.
// It wraps around wherever the camera looks and stays out of the rooms.
export function flurry(kind, max) {
  const g = new T.InstancedBufferGeometry(), seed = new Float32Array(max * 4);
  g.setAttribute("position", new T.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  for (let i = 0; i < seed.length; i++) seed[i] = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  g.setAttribute("aSeed", new T.InstancedBufferAttribute(seed, 4));
  g.instanceCount = kind === 1 ? max : Math.round(max * 0.3);
  const m = new T.Mesh(g, new T.ShaderMaterial({
    glslVersion: T.GLSL3, transparent: true, depthWrite: false, defines: { KIND: kind }, blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    uniforms: { ...shared, uSeason:{value:0}, uEye: { value: new T.Vector3() }, uKeep: { value: new T.Vector4() } },
    vertexShader: `in vec4 aSeed; uniform float uTime,uCalm,uStorm; uniform vec3 uEye; uniform vec4 uKeep; out vec2 q; flat out vec4 s;
void main(){ s=aSeed; q=position.xy*2.; float t=uTime*(1.-uCalm); vec3 box=vec3(58.,44.,50.);
 vec3 p=aSeed.xyz*box; p.y-=t*(KIND==1?1.15+aSeed.w*.9:.35+.3*aSeed.w)*(1.+uStorm); p.x+=t*(.35+uStorm*3.)+sin(t*.7+aSeed.w*40.)*.8; p.z+=cos(t*.5+aSeed.w*30.)*.6;
 p=mod(p-uEye,box)-box*.5+uEye;
 float in_=step(uKeep.x,p.x)*step(p.x,uKeep.y)*step(uKeep.z,p.z)*step(p.z,.5)*step(p.y,uKeep.w);
 float size=(KIND==1?.075+.11*aSeed.w*aSeed.w:.13+.08*aSeed.w)*(1.-in_);
 float a=t*(1.+aSeed.w*2.)+aSeed.w*30.; vec2 c=KIND==1?position.xy:mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy*vec2(1.,.45+.4*sin(a*1.3));
 vec4 mv=viewMatrix*vec4(p,1.); mv.xy+=c*size; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `precision highp float; uniform float uNight,uTime,uSeason; in vec2 q; flat in vec4 s; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI;
void main(){ float r=length(q); if(r>1.) discard; oI=vec4(0);
#if KIND==3
 oC=vec4(mix(vec3(.5,.99,1.),vec3(1.,.87,.55),step(.5,s.w)),(1.-smoothstep(.03,.24,abs(q.x*q.y)))*.83);
#elif KIND==0
 vec3 leaf=uSeason<.5?vec3(1.,.65,.79):uSeason<1.5?vec3(.84,.98,.55):uSeason<2.5?vec3(.97,.44,.18):vec3(.94,.96,1.);
 oC=vec4(leaf,(1.-smoothstep(.60,.99,r))*.9);
#elif KIND==1
 oC=vec4(mix(vec3(1.),vec3(.86,.92,1.),uNight),smoothstep(1.,.45,r)*.92);
#else
 if(s.w>.72){ float b=.5+.5*sin(uTime*2.+s.x*60.); oC=vec4(vec3(.95,1.,.5),smoothstep(1.,.0,r)*b*uNight); return; }
 oC=vec4(mix(vec3(.98,.42,.58),vec3(1.,.8,.62),step(.36,s.w)),smoothstep(1.,.85,r)*.95);
#endif
}`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 5;
  return m;
}
// A soft light that breathes around something worth tapping, in front of everything.
export function halo(color, size) {
  const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({
    glslVersion: T.GLSL3, transparent: true, depthWrite: false, blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    uniforms: { uColor: { value: new T.Color(color) }, uSize: { value: size }, uPulse: { value: 1 } },
    vertexShader: `uniform float uSize,uPulse; out vec2 q; void main(){ q=position.xy*2.; vec4 mv=modelViewMatrix*vec4(0.,0.,0.,1.); mv.xy+=position.xy*uSize*(.85+.3*uPulse); gl_Position=projectionMatrix*mv; ${nearest} }`,
    fragmentShader: "precision highp float; uniform vec3 uColor; uniform float uPulse; in vec2 q; layout(location=0) out vec4 oC; layout(location=1) out vec4 oI; void main(){ float r=length(q); if(r>1.) discard; float ring=.35*smoothstep(.16,.0,abs(r-.45-.4*uPulse))*(1.-uPulse); oC=vec4(uColor,(pow(1.-r,2.2)*(.3+.6*uPulse)+ring)*.9); oI=vec4(0.); }",
  }));
  m.renderOrder = 6;
  m.frustumCulled = false;
  return m;
}
const full = `out vec2 vUv; void main(){vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,1.,1.);}`;
const skyFrag = /* glsl */ `
precision highp float; precision highp sampler2DArray; uniform sampler2DArray uTex; uniform float uTime,uHorizon,uAspect,uTurn,uSpan,uStorm,uCalm;
#define LAND ${house}
 uniform vec3 uPhase; in vec2 vUv; out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float soft(vec2 p){return .62*(1.-abs(n2(p)*2.-1.))+.26*(1.-abs(n2(p*2.03+7.1)*2.-1.));}
float fbm(vec2 p){float s=0.,a=.5; for(int i=0;i<4;i++){s+=a*(1.-abs(n2(p)*2.-1.)); p=p*2.03+7.1; a*=.5;} return s;}
vec3 ramp(vec3 a,vec3 b,vec3 c,float k){return k<.5?mix(a,b,k*2.):mix(b,c,k*2.-1.);}
void main(){
 float t=uTime*(1.-uCalm); float dusk=uPhase.x, night=uPhase.y, dawn=uPhase.z;
 vec2 p=vec2((vUv.x-.5)*uAspect,vUv.y)*uSpan; float y=(vUv.y*uSpan-uHorizon); p.x+=uTurn*6.; p.y=y;
 vec3 low=vec3(1.,.67,.46)*dusk+vec3(1.,.79,.68)*dawn+vec3(.36,.42,.66)*night;
 vec3 mid=vec3(.86,.45,.55)*dusk+vec3(.66,.72,.86)*dawn+vec3(.20,.24,.50)*night;
 vec3 top=vec3(.33,.27,.55)*dusk+vec3(.38,.60,.80)*dawn+vec3(.09,.10,.29)*night;
 vec3 c=ramp(low,mid,top,clamp(y/30.,0.,1.));
 if(y>0.){
  vec2 g=p*1.6; vec2 ci=floor(g); float st=h(ci); vec2 so=fract(g)-.5-.3*vec2(h(ci+3.)-.5,h(ci+9.)-.5);
  c+=vec3(1.,.93,.75)*step(.86,st)*smoothstep(.09,.02,length(so))*(.55+.45*sin(t*2.+st*90.))*(night+.3*dusk)*smoothstep(3.,12.,y);
  vec2 mo=vec2(mod(p.x-4.6+18.85,37.7)-18.85,p.y-19.); float md=length(mo); float cr=length(mo-vec2(-.7,.35));
  c=mix(c,vec3(1.,.95,.76),smoothstep(1.62,1.54,md)*smoothstep(1.3,1.38,cr)*(.35+.65*night));
  c+=vec3(.5,.45,.35)*exp(-md*.55)*night*.55;
  // Towering painted clouds with lit crowns.
  for(int i=0;i<3;i++){ float f=float(i); float hgt=6.4-f*2.1; vec2 q=vec2(p.x*(.13+f*.05)+t*.004*(1.+f)+f*13.7,y*(.2+f*.03)+f*3.);
   // Heaps: tall where the slow noise is high, flat underneath, scalloped on top.
   float heap=n2(vec2(q.x*.9,f*5.))*hgt*1.9-hgt*.22; float puff=soft(q*1.5)*1.9+fbm(q*3.7)*.55;
   float d=heap+puff*1.5-y-1.; float m=smoothstep(0.,.14,d)*smoothstep(-.2,1.6,y-(2.2-f*.9)+puff*.6);
   vec3 hi=vec3(1.,.86,.72)*dusk+vec3(1.,.96,.9)*dawn+vec3(.50,.54,.80)*night, sh=vec3(.80,.47,.58)*dusk+vec3(.78,.76,.88)*dawn+vec3(.24,.27,.53)*night;
   float crown=soft(q*1.5+vec2(-.12,.2))*1.9; float lit=smoothstep(1.7,.2,d)*.75+.5*smoothstep(.0,.2,puff-crown);
   vec3 cc=mix(sh,hi,clamp(floor(lit*3.+.5)/3.,0.,1.)); cc=mix(cc,mid,.2*(2.-f)); c=mix(c,cc,m*.93); }
#if LAND==1
  vec3 veil=mix(mix(low,vec3(1.,.98,.97),.5+.2*dawn-.32*night),mix(mid,top,.35)*1.05+.06,.5);
  // Snowy peaks, one behind another, with mist pooling between them.
  for(int i=0;i<3;i++){float f=float(i), jag=(n2(vec2(p.x*1.1+f*9.,y*1.3))-.5)*.5+(n2(vec2(p.x*2.7,y*2.6+f*4.))-.5)*.25;
   #define PEAK(X) ((9.6-f*2.9)*pow(1.-abs(n2(vec2((X)*(.105+.04*f)+f*31.+4.,f*9.))*2.-1.),1.35)*(.55+.45*n2(vec2((X)*.21+f*3.,2.)))+2.1*(1.-abs(n2(vec2((X)*(.38+.1*f)+f*7.,f*5.))*2.-1.))+.55*(1.-abs(n2(vec2((X)*1.25,f*5.))*2.-1.))-2.1+.7*f)
   float hgt=PEAK(p.x), m=smoothstep(.07,0.,y-hgt), e=hgt-y;
   // One face catches the light; the edge between them runs down like a ridge.
   float face=step(0.,PEAK(p.x+jag+.35)-PEAK(p.x+jag-.35));
   vec3 snow=mix(mix(top,mid,.62)+.12,mix(low,vec3(1.,.97,.96),.42),face), rock=mix(top,mid,.5+.14*f)*mix(.82,1.,face);
   float cover=smoothstep(.0,.12,hgt*.55+1.1-e+jag*3.2);
   vec3 mt=mix(rock,snow,cover); mt=mix(mt,mix(low,vec3(1.),.22),smoothstep(3.6,-.4,y)*.82); c=mix(c,mt,m*(.7+.12*f)); }
  c=mix(c,veil,smoothstep(2.6+n2(vec2(p.x*.5+t*.02,3.))*1.6,-.2,y));
#else
  // Far islands.
  for(int i=0;i<2;i++){float f=float(i); float hgt=(2.6-f*1.)*pow(n2(vec2(p.x*(.22+.1*f)+f*31.,f)),2.)*2.-.35; c=mix(c,mix(low,top,.42+.25*f),smoothstep(.06,0.,y-hgt));}
#endif
 } else {
#if LAND==1
  // A sea of cloud fills the valley.
  float d=-y; vec3 hi=mix(low,vec3(1.,.98,.97),.5+.2*dawn-.32*night), sh=mix(mid,top,.35)*1.05+.06; c=mix(hi,sh,.5);
  for(int i=0;i<5;i++){ float f=float(i), z=1.+f*.75; vec2 q=vec2(p.x*(.34/z)+t*.006*(1.+f*.5)+f*7.3,f*3.1);
   float topl=f*2.5-.4-(n2(q*vec2(1.3,1.))*1.7+soft(vec2(q.x*3.1,f))*1.5)*(.55+.22*f); float dd=d-topl; float m=smoothstep(0.,.09,dd);
   float lit=smoothstep(2.6*(.6+.25*f),0.,dd+soft(vec2(q.x*4.3,d*.42/z+f))*1.3-.5); vec3 cc=mix(sh,hi,floor(lit*3.+.5)/3.); c=mix(c,mix(cc,sh,.06*f),m); }
#else
  float d=-y; float k=1./(.35+d*.16); float w=n2(vec2(p.x*.75*k+t*.05,d*7.*k+t*.35))*.6+.4*n2(vec2(p.x*1.6*k-t*.1,d*15.*k-t*.25)); float w2=n2(vec2(p.x*2.6*k+t*.2,d*19.*k+t*.5));
  vec3 deep=mix(low*.34+mid*.3+vec3(-.04,.05,.08),vec3(.07,.27,.38),clamp(d/7.,0.,.88)); c=mix(deep,low*.95,smoothstep(.62,.66,w)*(1.-clamp(d/15.,0.,.9))*.55);
  c=mix(c,vec3(.66,.86,.84)*(.45+.4*(1.-night)),smoothstep(.86,.9,w2)*.35);
  c+=vec3(1.,.9,.6)*smoothstep(.55,.6,w)*exp(-pow(abs(mod(p.x-4.6+18.85,37.7)-18.85)*.8/(1.+d*.1),2.))*night*.5;
#if LAND==2
  // A clear lagoon over sand, darker where the reef is.
  float reef=soft(vec2(p.x*.34*k*2.,d*1.5*k)+3.); vec3 lag=mix(vec3(.16,.72,.74),vec3(.52,.93,.86),smoothstep(.35,.75,reef)); lag=mix(lag,vec3(.07,.44,.58),smoothstep(.62,.7,n2(vec2(p.x*.5*k*2.+9.,d*2.2*k)))*.7);
  lag*=mix(vec3(1.),vec3(.4,.5,.82),night)*mix(vec3(1.),vec3(1.04,.84,.86),dusk); lag+=vec3(.9,1.,.95)*smoothstep(.86,.9,w2)*.28+low*smoothstep(.62,.66,w)*.14;
  c=mix(c,lag,smoothstep(.0,3.2,d)*.86);
#endif
#endif
 }
#if LAND==3
 vec2 sky=vec2(vUv.x*uAspect+uTurn*.09,vUv.y);
 float mist=fbm(sky*vec2(5.,9.)+vec2(.014*t,0.));
 float veil=smoothstep(.34,.88,1.-vUv.y+.3*mist);
 c=mix(vec3(.11,.085,.29)+vec3(.22,.12,.31)*mist,vec3(.66,.63,.94)+.18*mist,veil);
 c+=vec3(.18,.62,.59)*pow(max(0.,1.-abs(vUv.y-.74+.08*sin(sky.x*10.+t*.17))*6.),3.)*mist;
 vec2 st=sky*53.;
 c+=vec3(.95,.89,.65)*step(.88,h(floor(st)))*(1.-smoothstep(.01,.091,length(fract(st)-.5)));
 float luna=length(sky-vec2(.22*uAspect,.81));c+=vec3(.85,.65,.39)*(1.-smoothstep(.066,.069,luna))+.13*exp(-luna*9.);
#endif
 c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.52,.58,.72),uStorm*.75);
 float g=texture(uTex,vec3(vUv*vec2(uAspect,1.)*2.2,0.)).r; c*=.9+.12*(g-.4)*1.6;
 o=vec4(c,1.);
}`;
const blurFrag = `precision highp float; uniform sampler2D uSrc; uniform vec2 uDir; uniform float uPick; in vec2 vUv; out vec4 o;
void main(){vec3 c=vec3(0); float w[5]=float[](.227,.195,.122,.054,.016); for(int i=-4;i<=4;i++){vec4 s=texture(uSrc,vUv+uDir*float(i)); c+=w[abs(i)]*(uPick>.5?s.rgb*s.a:s.rgb);} o=vec4(c,1.);}`;
const inkFrag = /* glsl */ `
precision highp float; precision highp sampler2DArray; uniform sampler2DArray uTex; uniform sampler2D uC,uI,uSky,uB1,uB2; uniform vec2 uPx; uniform float uWidth,uAspect,uNight,uFlash,uTime; in vec2 vUv; out vec4 o;
void main(){
 vec2 paper=vUv*vec2(uAspect,1.);
 vec2 wob=(vec2(texture(uTex,vec3(paper*2.3,0.)).r,texture(uTex,vec3(paper*2.3+.37,0.)).r)-.9)*uPx*6.;
 vec4 col=texture(uC,vUv); vec2 u=vUv+wob; vec2 d=uPx*uWidth;
 vec4 m=texture(uI,u),a=texture(uI,u+vec2(d.x,0)),b=texture(uI,u-vec2(d.x,0)),e=texture(uI,u+vec2(0,d.y)),f=texture(uI,u-vec2(0,d.y));
 float z=max(min(m.z,min(min(a.z,b.z),min(e.z,f.z))),1.);
 float dep=(abs(a.z+b.z-2.*m.z)+abs(e.z+f.z-2.*m.z))/z;
 float nor=length(a.xy-b.xy)+length(e.xy-f.xy);
 float idd=step(.004,abs(a.w-b.w))+step(.004,abs(e.w-f.w));
 float far=smoothstep(120.,26.,z);
 float line=max(max(smoothstep(.012,.03,dep),.8*smoothstep(.5,1.1,nor)),.62*min(idd,1.))*mix(.22,1.,far);
 vec3 c=mix(texture(uSky,vUv).rgb,col.rgb,step(.5,texture(uI,vUv).z));
 c=mix(c,c*vec3(.27,.17,.22)+vec3(.035,.012,.02),line*.88*(1.-.55*clamp(col.a,0.,1.)));
 vec3 bloom=texture(uB1,vUv).rgb*.42+texture(uB2,vUv).rgb*.75; c+=bloom*vec3(1.,.77,.5)*(.55+.35*uNight)*(1.-c*.45);
 // Grade: lifted violet darks, warm lights, then paper tooth and a soft vignette.
 float l=dot(c,vec3(.3,.55,.15)); c=mix(c,mix(vec3(l),c,1.16),1.); c+=vec3(.035,.018,.05)*(1.-smoothstep(0.,.45,l));
 float g=texture(uTex,vec3(paper*3.1,0.)).r; c*=1.+(g-.9)*.38;
 vec2 v=vUv-.5; c*=1.-dot(v,v)*.42; c+=uFlash;
 o=vec4(c,1.);
}`;
const pass = (fragmentShader, uniforms) =>
  new T.ShaderMaterial({ glslVersion: T.GLSL3, vertexShader: full, fragmentShader, uniforms, depthTest: false, depthWrite: false });
export function painter(renderer) {
  const quad = new T.Mesh(new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)));
  quad.frustumCulled = false;
  const flat = new T.Scene(), eye = new T.Camera();
  flat.add(quad);
  const target = (o = {}) => new T.WebGLRenderTarget(4, 4, { depthBuffer: false, ...o });
  const main = new T.WebGLRenderTarget(4, 4, { count: 2, samples: 4 });
  main.textures[1].type = T.HalfFloatType;
  main.textures[1].minFilter = main.textures[1].magFilter = T.NearestFilter;
  const skyT = target(), b = [target(), target(), target(), target()];
  const sky = pass(skyFrag, { ...shared, uPhase: { value: new T.Vector3(1, 0, 0) }, uHorizon: { value: 4 }, uAspect: { value: 1 }, uTurn: { value: 0 }, uSpan: { value: 28 } });
  const blur = pass(blurFrag, { uSrc: { value: null }, uDir: { value: new T.Vector2() }, uPick: { value: 0 } });
  const ink = pass(inkFrag, {
    ...shared, uC: { value: main.textures[0] }, uI: { value: main.textures[1] }, uSky: { value: skyT.texture },
    uB1: { value: b[1].texture }, uB2: { value: b[3].texture }, uPx: { value: new T.Vector2() }, uWidth: { value: 1 }, uAspect: { value: 1 }, uFlash: { value: 0 },
  });
  const draw = (mat, to) => {
    quad.material = mat;
    renderer.setRenderTarget(to);
    renderer.render(flat, eye);
  };
  return {
    sky: sky.uniforms,
    ink: ink.uniforms,
    resize(w, h) {
      main.setSize(w, h);
      skyT.setSize(Math.ceil(w / 2.5), Math.ceil(h / 2.5));
      b.forEach((t, i) => t.setSize(Math.ceil(w / (i < 2 ? 4 : 12)), Math.ceil(h / (i < 2 ? 4 : 12))));
      ink.uniforms.uPx.value.set(1 / w, 1 / h);
      ink.uniforms.uAspect.value = sky.uniforms.uAspect.value = w / h;
    },
    render(scene, cam) {
      draw(sky, skyT);
      renderer.setRenderTarget(main);
      renderer.setClearColor(0, 0);
      renderer.clear();
      renderer.render(scene, cam);
      const step = (src, to, x, y, pick) => {
        blur.uniforms.uSrc.value = src.texture || src;
        blur.uniforms.uDir.value.set(x / to.width, y / to.height);
        blur.uniforms.uPick.value = pick;
        draw(blur, to);
      };
      step(main.textures[0], b[0], 1.2, 0, 1);
      step(b[0], b[1], 0, 1.2, 0);
      step(b[1], b[2], 1.4, 0, 0);
      step(b[2], b[3], 0, 1.4, 0);
      draw(ink, null);
    },
  };
}
