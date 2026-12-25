import * as T from "three";
import { paletteOf } from "./palette.mjs";
import { WIDE } from "../../spa/trails.mjs";
// How far each spot on the map is from the nearest path. The shader turns this
// into one shape, so bends and joins are round and edges stay sharp up close.
const N = 768,
  SPAN = 232,
  FAR = 4.5;
function distances(edges) {
  let field = new Float32Array(N * N).fill(FAR);
  const cell = (v) => (v / SPAN + 0.5) * N;
  for (const { a, b, bridge } of edges) {
    if (bridge) continue;
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      len = dx * dx + dz * dz || 1;
    const from = (u, v) => Math.max(0, Math.floor(cell(Math.min(u, v) - FAR))),
      to = (u, v) => Math.min(N - 1, Math.ceil(cell(Math.max(u, v) + FAR)));
    for (let j = from(a[1], b[1]); j <= to(a[1], b[1]); j++)
      for (let i = from(a[0], b[0]); i <= to(a[0], b[0]); i++) {
        const x = ((i + 0.5) / N - 0.5) * SPAN - a[0],
          z = ((j + 0.5) / N - 0.5) * SPAN - a[1],
          k = Math.min(1, Math.max(0, (x * dx + z * dz) / len)),
          d = Math.hypot(x - k * dx, z - k * dz);
        if (d < field[j * N + i]) field[j * N + i] = d;
      }
  }
  // Averaging nearby distances fills the sharp corners where paths meet.
  for (let pass = 0; pass < 3; pass++)
    for (const [step, line] of [[1, N], [N, 1]]) {
      const next = field.slice();
      for (let l = 0; l < N; l++)
        for (let i = 2; i < N - 2; i++) {
          const n = l * line + i * step;
          next[n] = (field[n - 2 * step] + field[n - step] + field[n] + field[n + step] + field[n + 2 * step]) / 5;
        }
      field = next;
    }
  return Uint16Array.from(field, T.DataUtils.toHalfFloat);
}
export function ground(scene) {
  const map = new T.DataTexture(
    new Uint16Array(N * N).fill(T.DataUtils.toHalfFloat(FAR)),
    N,
    N,
    T.RedFormat,
    T.HalfFloatType,
  );
  map.minFilter = map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  const uniforms = {
    p: { value: 0 },
    t: { value: 0 },
    land: { value: new T.Color() },
    water: { value: new T.Color() },
    far: { value: new T.Color() },
    wash: { value: new T.Color(1, 1, 1) },
    road: { value: map },
    path: { value: new T.Color() },
    rim: { value: new T.Color() },
  };
  const mesh = new T.Mesh(
    new T.PlaneGeometry(900, 900),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec2 q;void main(){vec4 v=modelMatrix*vec4(position,1.);q=v.xz; gl_Position=projectionMatrix*viewMatrix*v;}`,
      fragmentShader: `varying vec2 q;uniform float p,t;uniform vec3 land,water,far,wash,path,rim;uniform sampler2D road;
 void main(){
 // The shoreline is worked out in small units, like the map in trails.mjs.
 vec2 g=q/${WIDE.toFixed(2)};float x=g.x,z=g.y;
 float r=3.8*sin(z*.146+p*.87)+1.55*sin(z*.26+p*2.6);
 float d=abs(x-r)-2.15-.54*sin(z*.23+p)-.24*cos(z*.36);
 float radius=length(g);
 if(p==1.) d=min(50.-radius+2.*sin(z*.3),length(g-vec2(9.,-3.))-8.);
 if(p==2.) d=min(length(vec2(x+12.,(z-6.)*.68))-6.,length(vec2(x-13.,(z+12.)*.67))-7.);
 if(p==3.) d=abs(length(vec2(x*.83,z))-14.)-1.85;
 if(p==4.) d=length(vec2(x*.65,z))-7.;
 if(p==5.) d=abs(z+6.*sin(x*.21)+6.)-3.;
 if(p==6.) d=18.-min(min(min(radius,length(g-vec2(0.,31.))),min(length(vec2(abs(x)-32.,z-16.)),length(g-vec2(0.,-36.)))),min(length(g-vec2(-23.,-15.)),length(g-vec2(23.,-15.))));
 if(p==7.) d=min(abs(radius-10.)-1.65,abs(radius-26.)-2.);
 d*=${WIDE.toFixed(2)};x=q.x;z=q.y;
 float n=sin(x*.61+sin(z*.74))+cos(z*.92+sin(x*.8))+sin(x*2.4+z*1.7)*.22;
 float rip=sin(z*5.-t*1.8+sin(x*3.+t)+n);
 vec3 c=mix(land,far,smoothstep(-36.,42.,z-x*.45))*(1.+.012*n);
 float edge=d+.05*n;
 vec3 sand=mix(c,vec3(1.,.93,.8),p>4.5?.22:.62);
 c=mix(sand,c,smoothstep(.45,.62,edge));
 float brim=max(fwidth(edge),.004);
 if(edge<brim){
 vec3 bank=c;
 c=water*(.97+.02*n+.02*rip)+.16*smoothstep(-1.5,0.,edge);
 c+=.27*smoothstep(-.16,0.,edge+.045*rip)+.12*smoothstep(.97,1.,rip)*smoothstep(.7,1.,sin(x*5.+z+t));
 c=mix(c,bank,smoothstep(-brim,brim,edge));
 }
 float f=texture2D(road,q/${SPAN.toFixed(1)}+.5).r/1.4,soft=max(fwidth(f),.004)*.8;
 c*=1.-.09*(1.-smoothstep(.95,1.45,f));
 c=mix(c,rim,1.-smoothstep(.97-soft,.97+soft,f));
 c=mix(c,path*(1.-.035*smoothstep(.45,.82,f)),1.-smoothstep(.83-soft,.83+soft,f));
 // Paths stay a little brighter after dark.
 gl_FragColor=vec4(c*mix(wash,vec3(1.),.2*(1.-smoothstep(.83,.97,f))),1.);}`,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.07;
  scene.add(mesh);
  function draw(place, time, light, moons) {
    const { land, far, water, path } = paletteOf(place, moons);
    uniforms.t.value = time * 0.001;
    uniforms.p.value = place;
    uniforms.land.value.setHex(land).convertLinearToSRGB();
    uniforms.far.value.setHex(far).convertLinearToSRGB();
    uniforms.water.value.setHex(water).convertLinearToSRGB();
    uniforms.path.value.setHex(path[0]).convertLinearToSRGB();
    uniforms.rim.value.setHex(path[1]).convertLinearToSRGB();
    // Dark resorts already look like night, so they change less.
    const k = place === 7 ? 0.25 : 1;
    uniforms.wash.value.setRGB(1, 1, 1).lerp(light.wash, light.dim * k);
  }
  // Call when the paths change.
  draw.roads = (edges) => {
    map.image.data = distances(edges);
    map.needsUpdate = true;
  };
  return draw;
}
