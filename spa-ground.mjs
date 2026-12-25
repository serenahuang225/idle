import * as T from "three";
export function ground(scene) {
  const uniforms = {
    p: { value: 0 },
    t: { value: 0 },
    land: { value: new T.Color() },
    water: { value: new T.Color() },
  };
  const mesh = new T.Mesh(
    new T.PlaneGeometry(900, 900),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: `varying vec2 q;void main(){vec4 v=modelMatrix*vec4(position,1.);q=v.xz; gl_Position=projectionMatrix*viewMatrix*v;}`,
      fragmentShader: `varying vec2 q;uniform float p,t;uniform vec3 land,water;
 void main(){
 float x=q.x,z=q.y;
 float r=3.8*sin(z*.146+p*.87)+1.55*sin(z*.26+p*2.6);
 float d=abs(x-r)-2.15-.54*sin(z*.23+p)-.24*cos(z*.36);
 float radius=length(q);
 if(p==1.) d=min(34.-radius+2.*sin(z*.3),length(q-vec2(9.,-3.))-8.);
 if(p==2.) d=min(length(vec2(x+12.,(z-6.)*.68))-6.,length(vec2(x-13.,(z+12.)*.67))-7.);
 if(p==3.) d=abs(length(vec2(x*.83,z))-14.)-1.85;
 if(p==4.) d=length(vec2(x*.65,z))-7.;
 if(p==5.) d=abs(z+6.*sin(x*.21)+6.)-3.;
 if(p==6.) d=15.3-min(min(min(radius,length(q-vec2(0.,31.))),min(length(vec2(abs(x)-32.,z-16.)),length(q-vec2(0.,-36.)))),min(length(q-vec2(-23.,-15.)),length(q-vec2(23.,-15.))));
 if(p==7.) d=min(abs(radius-10.)-1.65,abs(radius-26.)-2.);
 float n=sin(x*.61+sin(z*.74))+cos(z*.92+sin(x*.8))+sin(x*2.4+z*1.7)*.22;
 float rip=sin(z*5.-t*1.8+sin(x*3.+t)+n);
 vec3 c=land*(.99+.035*n+.055*sin(.18*x+.26*z)+.03*step(.7,n));
 float edge=d+.09*n;
 vec3 sand=mix(land,vec3(1.,.87,.58),p>4.5?.16:.69);
 c=mix(sand,c,smoothstep(.45,.62,edge));
 if(edge<0.){
 c=water*(.94+.04*n+.032*rip)+.18*smoothstep(-1.3,0.,edge);
 c+=.27*smoothstep(-.16,0.,edge+.045*rip)+.26*smoothstep(.96,1.,rip)*smoothstep(.6,1.,sin(x*5.+z+t));
 }
 gl_FragColor=vec4(c,1.);}`,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = -0.07;
  scene.add(mesh);
  return (place, time) => {
    uniforms.t.value = time * 0.001;
    uniforms.p.value = place;
    uniforms.land.value
      .setHex(
        [
          0x93ce74, 0xffd989, 0xd2e8fc, 0x9cbd71, 0xf1b478, 0x4698ad, 0xc4b6ef,
          0x302957,
        ][place],
      )
      .convertLinearToSRGB();
    uniforms.water.value
      .setHex(
        [
          0x32b7c7, 0x0db6c9, 0x488dd2, 0x50b6ab, 0x16afa4, 0x225088, 0x9695df,
          0x7451dc,
        ][place],
      )
      .convertLinearToSRGB();
  };
}
