import { WIDE, random, shore as bank } from "../../spa/trails.mjs";
import { outlines, shapeOf } from "./bases.mjs";
import { createLand } from "./land.mjs";
import { heightAt, sizeAt } from "./sizes.mjs";
// Large scale terrain, landmark silhouettes and transport for each resort.
export function landscape(kit, tone) {
  const { put, origin, box, ball, cyl, ring, slab, tree, flower } = kit;
  const W = 0xfffbec,
    D = 0x282544,
    L = 0x39814c,
    P = 0xff8ca8,
    A = 0x3fdbe8,
    G = 0xffc030,
    O = 0xf4812a,
    R = 0xda3426,
    V = 0xa185fa,
    B = 0x8a4d31,
    C = 0xf7ce88;
  const many = (n, fn) => {
    for (let j = 0; j < n; j++) fn(j, (j * 2 * Math.PI) / n);
  };
  const cone = (x, y, z, r, h, c) => put(4, x, y, z, r, h, r, c);
  const gem = (x, y, z, r, h, c, tilt = 0) =>
    put(5, x, y, z, r, h, r, c, 0, 0, tilt);
  const orb = (x, y, z, r, c) => ball(x, y, z, r, r, r, c);
  function cloud(x, y, z, r) {
    many(5, (j) =>
      orb(x + (j - 2) * r * 0.75, y + Math.sin(j * 0.77) * r * 0.43, z, r, W),
    );
  }
  function palm(x, z, h) {
    cyl(x, h * 0.46, z, 0.18, h, B);
    many(7, (j, a) =>
      ball(
        x + 0.72 * Math.sin(a),
        h - 0.19,
        z + 0.72 * Math.cos(a),
        0.39,
        0.14,
        1.18,
        j % 2 ? L : 0x82c23d,
        0.37,
        a,
      ),
    );
  }
  function pine(x, z, h) {
    many(3, (j) =>
      cone(
        x,
        h * (0.23 + j * 0.29),
        z,
        h * (0.31 - 0.05 * j),
        h * 0.62,
        j === 2 ? W : 0x306560,
      ),
    );
  }
  function torii(x, z, s) {
    for (const a of [-1, 1])
      cyl(x + s * a * 1.53, 1.54 * s, z, 0.19 * s, 3.45 * s, R);
    box(x, 2.6 * s, z, 4.7 * s, 0.24 * s, 0.35 * s, R);
    box(x, 3.4 * s, z, 5.14 * s, 0.42 * s, 0.43 * s, R);
    box(x, 3.72 * s, z, 5.48 * s, 0.24 * s, 0.71 * s, D);
  }
  function coral(x, z, h) {
    many(5, (j) =>
      ball(
        x + (j - 2) * 0.31,
        h * 0.38,
        z,
        0.24,
        h * (0.42 + Math.sin(j) * 0.15),
        0.24,
        j % 2 ? P : 0xef6352,
        0,
        0,
        (2 - j) * 0.39,
      ),
    );
  }
  function bamboo(x, z, h) {
    many(6, (j) => {
      let a = x + 0.38 * j,
        b = h + 0.58 * Math.sin(j * 4);
      cyl(a, b * 0.5, z, 0.14, b, j % 2 ? L : 0x73ad40);
      ball(a + 0.16, b, z, 0.23, 0.84, 0.14, L, 0, 0, j % 2 ? 0.7 : -0.7);
    });
  }
  const land = createLand(kit, { palm, pine, torii, coral, bamboo, tree });
  const surface = [
    0x80bc65, 0xffd487, 0xe4f8ff, 0x95bc66, 0xffc975, 0x59b9c2, 0xefdeff,
    0x40436e,
  ];
  const road = [
    0xb56a38, 0xe0a95e, 0x577895, 0xce3c32, 0xe49b4c, 0x5488a4, 0xffe2ab,
    0x5558a1,
  ];
  const trim = [
    0xf2bb75, 0xffefaf, 0xdeffff, 0x472c41, 0x12b3ac, 0x66ffef, 0xffffff,
    0x42f6ff,
  ];
  let bridges = [],
    p = 0,
    w = 1,
    d = 1;
  function bed(place, span, depth, points, plan, plots = [], decor = [], lit = false) {
    bridges = plan.crossings;
    p = place;
    w = span;
    d = depth;
    origin();
    const rand = random(176 + p * 97);
    // The ground draws the paths themselves. Only bridges stand on their own.
    for (const { a, b, bridge } of plan.edges) {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        len = Math.hypot(dx, dz);
      if (bridge) {
        origin(a[0],0,a[1],-Math.atan2(dz,dx));const count = Math.ceil(len / 0.38);
        for (let i = 0; i <= count; i++) {
          const z=0,X = len*i/count,
            h = 0.13 + 0.48 * Math.sin((Math.PI * i) / count);
          box(
            X,
            h - 0.09,
            z,
            (len / count) * 0.97,
            0.18,
            2.7,
            i % 2 ? trim[p] : road[p],
          );
          for (const side of [-1, 1]) {
            const Z = z + side * 1.3,
              c = p === 3 ? R : p > 4 ? trim[p] : B;
            box(X, h + 0.76, Z, 0.42, 0.14, 0.14, c);
            if (i % 4 === 0 || i === count) cyl(X, h + 0.36, Z, 0.1, 0.98, c);
            if (!i || i === count) orb(X, h + 1.08, Z, 0.26, G);
          }
        }
origin();continue;
      }
    }
    const sites = points.filter(Boolean);
    for (const plot of plots) {
      sites.push(plot);
      cyl(plot.x, -0.04, plot.z, 5.4, 0.1, road[p]);
      ring(plot.x, 0.05, plot.z, 5.3, trim[p]);
      many(16, (_, a) =>
        cyl(
          plot.x + 5.25 * Math.cos(a),
          0.22,
          plot.z + 5.25 * Math.sin(a),
          0.11,
          0.55,
          trim[p],
        ),
      );
    }
    const greens = [
      [0x358856, 0x66b941, 0xa6d84b],
      [L, 0x66c548, 0x218b72],
      [0x477c82, W, 0x84abbb],
      [P, 0xffcee3, 0xe85c96],
      [0x65a279, 0x45895b, L],
      [P, V, O],
      [W, 0xffdcf1, 0xaccfff],
      [V, 0x5865b6, 0xc871ee],
    ][p];
    heights(sites, decor, plan);
    placeLantern(sites, decor, plan, lit);
    land.scatter(p, sites, decor, plan, cliffs);
    origin();
    for (let j = 0; j < 2300; j++) {
      const size = j < 500 ? 76 : j < 1650 ? 172 : 320,
        x = (rand() - 0.5) * size,
        z = (rand() - 0.5) * size,
        shore = bank(p,x,z);
      if (shore < 0.36) {
        if (
          shore < -0.5 &&
          rand() < 0.24 &&
          plan.crossings.every((e) => Math.abs(e.a[1] - z) > 1.5)
        ) {
          cyl(x, -0.045, z, 0.31, 0.08, p > 4 ? A : L);
          orb(x, 0.09, z, 0.15, j % 2 ? P : W);
        }
        continue;
      }
      if (
        decor.some(s=>Math.hypot(x-s.x,z-s.z)<3.4)||sites.some((s) => (x - s.x) ** 2 + (z - s.z) ** 2 < 150) ||
        plan.edges.some((e) => (x - e.a[0]) ** 2 + (z - e.a[1]) ** 2 < 7.3)
      )
        continue;
      if (cliffs.some((s) => Math.hypot(x - s.x, z - s.z) < (s.small ? 4 : 11))) continue;
      if (land.at(x, z)) continue;
      const far = Math.hypot(x, z) > 80;
      // Plants gather in groves, leaving open ground between them.
      const grove = Math.sin(x * 0.13 + p) + Math.sin(z * 0.155 + p * 2.1) + 0.6 * Math.sin((x - z) * 0.075);
      if (grove < (far ? -0.7 : 0.1)) continue;
      const h = (1 + rand() * 2.9) * (far ? 1.7 : 1),
        c = greens[j % 3];
      const rock = (X, Y, Z, r, H, col) => put(6, X, Y, Z, r, H, r, col),
        // Rounded leaves. Distant ones use a simpler shape.
        bush = (X, Y, Z, r, H, col) => put(far ? 7 : 0, X, Y, Z, r, H, r, col);
      if (!far && rand() < 0.16) {
        bush(x, 0.04, z, 0.38, 0.33, c);
        for (let k = 0; k < 3; k++)
          bush(
            x + 0.45 * rand(),
            0.28,
            z + 0.45 * rand(),
            0.11,
            0.14,
            [W, G, P][j % 3],
          );
        continue;
      }
      if (shore < 1.2) {
        rock(x, 0.07, z, 0.46, 0.41, 0x899993);
        continue;
      }
      if (p === 7 && j % 19 === 0) {
        orb(x, h, z, h * 0.62, j % 2 ? O : A);
        put(3, x, h, z, h, h, h, W, 1.23, 0, 0.42);
        continue;
      }
      if (p === 3 && far && j % 21 === 0) {
        torii(x, z, 1.45);
        continue;
      }
      if (p === 6 && far && j % 6 === 0) {
        cloud(x, 0.25, z, 1.65);
        continue;
      }
      if (p === 2) {
        cone(x, h * 0.45, z, h * 0.43, h, 0x346f70);
        cone(x, h * 0.79, z, h * 0.35, h * 0.84, W);
      } else if (p === 4) {
        bush(x, h * 0.39, z, 0.35, h * 0.66, c);
        bush(x + 0.35, h * 0.61, z, 0.24, h * 0.3, c);
        bush(x, h, z, 0.2, 0.17, P);
      } else if (p === 7 || p === 5) {
        gem(x, h * 0.42, z, h * 0.32, h * 1.4, c, 0.23);
        gem(x + 0.41, h * 0.23, z, h * 0.21, h * 0.83, A, -0.32);
      } else if (p === 6) {
        bush(x, h * 0.24, z, h * 0.67, h * 0.59, c);
        bush(x + h * 0.5, h * 0.18, z, h * 0.5, h * 0.33, W);
      } else if (p === 1 && !far && j % 3 === 0) palm(x, z, h);
      else {
        cyl(x, h * 0.29, z, h * 0.09, h * 0.66, B);
        bush(x, h * 0.77, z, h * 0.46, h * 0.53, c);
        bush(x + h * 0.3, h * 0.63, z, h * 0.3, h * 0.31, c);
      }
    }
  }
  // Stepped cliffs, stairs, arches and falls around the edge of each resort.
  // The resort's own lantern: dark at first, and lit when its chapter ends.
  const lantern = { at: null };
  function placeLantern(sites, decor, plan, lit) {
    let spot = null;
    for (let n = 0; n < 220 && !spot; n++) {
      const a = 2.6 + n * 2.4,
        d = 13.5 + n * 0.24,
        x = Math.round(d * Math.sin(a) * 2) / 2,
        z = Math.round(d * Math.cos(a) * 2) / 2;
      if (
        bank(p, x, z) > 2.4 &&
        sites.every((s) => Math.hypot(x - s.x, z - s.z) > 14) &&
        decor.every((s) => Math.hypot(x - s.x, z - s.z) > 5.5) &&
        cliffs.every((s) => Math.hypot(x - s.x, z - s.z) > 13) &&
        plan.edges.every((e) => Math.hypot(x - e.a[0], z - e.a[1]) > 4.8)
      )
        spot = { x, z };
    }
    lantern.at = spot && { ...spot, y: 4.4 };
    if (!spot) return;
    cliffs.push({ ...spot, small: true });
    origin(spot.x, 0, spot.z, 0.3, 1.65);
    const stone = p === 7 ? 0x7b66c9 : 0xf0e2d2;
    cyl(0, 0.12, 0, 1.6, 0.3, stone);
    cyl(0, 0.4, 0, 1.15, 0.3, trim[p]);
    cyl(0, 1.2, 0, 0.32, 1.5, stone);
    box(0, 2.02, 0, 1.4, 0.2, 1.4, stone);
    for (const a of [-1, 1]) for (const b of [-1, 1]) cyl(a * 0.52, 2.65, b * 0.52, 0.09, 1.1, D);
    orb(0, 2.65, 0, 0.5, lit ? 0xffc23d : 0x8c8796);
    cone(0, 3.6, 0, 1.25, 0.85, lit ? 0xe8604a : 0x8b7488);
    orb(0, 4.1, 0, 0.17, lit ? G : 0xa9a2b0);
    if (lit)
      many(8, (_, a) => gem(1.15 * Math.cos(a), 2.65, 1.15 * Math.sin(a), 0.1, 0.16, G));
    origin();
  }
  let cliffs = [];
  function heights(sites, decor, plan) {
    cliffs = [];
    const [c, dark, lit] = [
      [0xf3dcb6, 0xd98d6a, 0xfff3dc],
      [0xffe3b0, 0xe8956b, 0xfff6e2],
      [0xe9effc, 0x98a9dc, 0xffffff],
      [0xfbd9d2, 0xd97f92, 0xfff1ea],
      [0xf7c68c, 0xd97a55, 0xffe6c0],
      [0x6fc4cc, 0x4b6fb0, 0xbfeef0],
      [0xf6e6ff, 0xb9a4e6, 0xffffff],
      [0x6a5cb5, 0x453a8c, 0xf0a6c8],
    ][p];
    // Like the plants, a terrace makes way for anything the player puts there.
    for (const [u, v, turn, tall] of [
      [-15, -37, 0.35, 3],
      [19, -41, -0.4, 4],
      [-41, -20, 0.5, 4],
      [43, -12, -0.5, 3],
      [-19, 37, 0.3, 2],
      [21, 40, -0.3, 2],
      [-46, 22, 0.8, 2],
      [46, 26, -0.8, 2],
    ]) {
      const x = u * WIDE,
        z = v * WIDE;
      if (
        bank(p, x, z) < 2.2 ||
        sites.some((s) => Math.hypot(x - s.x, z - s.z) < 20) ||
        decor.some((s) => Math.hypot(x - s.x, z - s.z) < 14) ||
        plan.edges.some((e) => Math.hypot(x - e.a[0], z - e.a[1]) < 14)
      )
        continue;
      cliffs.push({ x, z });
      origin(x, 0, z, turn, 1.25);
      for (let j = 0; j < tall; j++) {
        const w = 9.5 - j * 2,
          y = j * 2.2;
        box(-j * 0.8, y + 1.1, -j * 0.7, w, 2.2, w * 0.8, c);
        box(-j * 0.8, y + 2.24, -j * 0.7, w + 0.35, 0.2, w * 0.8 + 0.35, lit);
        // A flight of steps up the front of each terrace.
        for (let k = 0; k < 6; k++)
          box(2 - j * 1.6, y + 0.18 + k * 0.36, w * 0.4 - j * 0.7 + 1.5 - k * 0.27, 1.8, 0.36, 0.5, k % 2 ? lit : dark);
      }
      const top = tall * 2.2 + 0.2,
        bx = -(tall - 1) * 0.8,
        bz = -(tall - 1) * 0.7;
      // An arched gate with a little dome.
      for (const s of [-1, 1]) box(bx + s * 0.95, top + 1.1, bz, 0.5, 2.2, 0.7, dark);
      box(bx, top + 2.35, bz, 2.7, 0.4, 0.95, lit);
      orb(bx, top + 2.75, bz, 0.72, p === 7 ? A : O);
      cone(bx, top + 3.75, bz, 0.13, 0.9, G);
      if (tall > 2)
        for (let j = 0; j < tall; j++)
          box(-j * 0.8 - (9.5 - j * 2) * 0.28, j * 2.2 + 1.1, -j * 0.7 + (9.5 - j * 2) * 0.4 + 0.1, 1.15, 2.25, 0.16, A);
    }
  }
 function ornament({x,z,kind}){
 origin(x,0,z,0,1.3)
 cyl(0,.02,0,1.34,.14,trim[p])
 if(kind===0){
 cyl(0,.14,0,1.17,.22,A);ring(0,.26,0,1.13,W);cyl(0,.71,0,.16,1.2,W)
 cyl(0,1.24,0,.65,.15,W);orb(0,1.55,0,.32,A)
 many(8,(_,a)=>{for(let j=1;j<5;j++)orb(.24*j*Math.cos(a),1.78-.09*j*j,.24*j*Math.sin(a),.115,A)})
 }else if(kind===1){tree(0,0,2.8,P);many(6,(_,a)=>orb(.88*Math.cos(a),2.24,.88*Math.sin(a),.6,0xffadce))}
 else if(kind===2){cyl(0,1,0,.19,2,B);cyl(0,1.76,0,.62,.98,O);cone(0,2.52,0,1,.66,R);orb(0,2.91,0,.19,G)}
 else if(kind===3){cyl(0,.17,0,1.13,.21,L);many(9,(j,a)=>flower(.8*Math.cos(a),.48,.8*Math.sin(a),[P,W,G][j%3]));flower(0,.67,0,V)}
 else if(kind===4){cyl(0,1.13,0,.08,2.27,B);cone(0,2.42,0,1.48,.72,P);many(8,(_,a)=>orb(1.27*Math.cos(a),2.07,1.27*Math.sin(a),.22,W))}
 else if(kind===6){tree(0,0,2.8,L);many(7,(j,a)=>orb(.95*Math.cos(a),2.1+.35*(j%2),.95*Math.sin(a),.2,O))}
 else if(kind===7){for(const s of [-1,1])cyl(s*.85,1.15,0,.1,2.3,B);box(0,2.32,0,2.1,.17,.28,B);cone(0,1.6,0,.62,1,G);cyl(0,1.1,0,.68,.14,G);orb(0,.95,0,.15,B)}
 else if(kind===8){orb(0,.65,0,.75,W);orb(0,1.6,0,.55,W);orb(0,2.3,0,.4,W);cone(0,2.3,.42,.09,.35,O);cyl(0,1.98,0,.44,.16,R);cyl(0,2.68,0,.4,.08,D);cyl(0,2.88,0,.27,.4,D)
 for(const s of [-1,1])orb(s*.15,2.4,.35,.06,D)}
 else if(kind===9){for(const s of [-1,1]){cyl(s*1.05,.9,0,.09,1.8,B)};many(7,j=>box((j-3)*.27,.72+.07*(j-3)**2,0,.3,.09,.8,j%2?P:W));box(-.62,1.24,0,.32,.2,.6,A)}
 else if(kind===10){cyl(0,.14,0,1.22,.18,A);many(9,(j,a)=>orb(1.2*Math.cos(a),.22,1.2*Math.sin(a),.25,0x9aa7a5));ball(.3,.27,.2,.13,.08,.38,O,0,.7);ball(-.35,.27,-.25,.13,.08,.38,W,0,-.8);cyl(-.4,.26,.5,.26,.05,L);orb(-.4,.34,.5,.1,P)}
 else if(kind===11){for(let j=0;j<3;j++)put(2,.35*Math.cos(j*2.1),.65,.35*Math.sin(j*2.1),.06,1.4,.06,B,.3*Math.sin(j*2.1),0,-.3*Math.cos(j*2.1));put(2,0,1.65,.1,.24,1.7,.24,D,1);put(2,0,2.02,.68,.3,.3,.3,G,1)}
 else if(kind===12){ball(0,.6,0,.75,.42,.45,0xcfeeff);put(0,.62,1.25,0,.16,.75,.16,0xcfeeff,0,0,-.35);orb(.86,1.95,0,.26,0xe8f8ff);cone(1.18,1.92,0,.09,.28,O);for(const s of [-1,1])ball(-.2,.95,s*.35,.6,.38,.1,W,0,0,.4)}
 else if(kind===13){many(11,(j)=>{const t=j/10*Math.PI*2,q=.092;orb(16*Math.sin(t)**3*q,1.75+q*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)),0,.36,j%2?P:R)});cyl(0,.25,0,.12,.5,B)}
 else if(kind===14){put(2,0,1.3,0,.05,2.6,.05,B);put(5,.35,2.95,0,.62,.85,.14,R,0,0,.5);put(5,.35,2.95,.05,.3,.42,.14,G,0,0,.5);many(4,j=>orb(-.1-.22*j,2.2-.3*j,0,.1,[P,A,G,W][j]))}
 else if(kind===15){cyl(0,1,0,.12,2,B);for(const [x,y,z,c] of [[0,2.35,0,A],[-.7,1.85,.3,P],[.7,1.75,-.2,G]]){cone(x,y,z,.68,.46,c);orb(x,y+.27,z,.08,W)}}
 else if(kind===16){cyl(0,1.35,0,.09,2.7,W);orb(0,2.8,0,.24,G);many(8,(j,a)=>{put(2,.42*Math.cos(a),1.55,.42*Math.sin(a),.04,2.35,.04,[P,A,G,V][j%4],.34*Math.sin(a),0,-.34*Math.cos(a));flower(.85*Math.cos(a),.36,.85*Math.sin(a),[P,W][j%2])})}
 else if(kind===17){many(4,j=>cyl(0,.4+j*.38,0,.75-.12*j,.36,j%2?0xf5b83d:G));orb(0,.62,.72,.18,B);for(let j=0;j<4;j++)orb(Math.cos(j*2)*1.05,1.1+.35*j,Math.sin(j*2)*1.05,.11,j%2?D:G)}
 else if(kind===18){cyl(0,.35,0,.95,.5,C);cyl(0,.64,0,.8,.1,W);put(4,0,.95,0,.13,.75,.32,G,.4);many(12,(_,a)=>orb(.66*Math.cos(a),.72,.66*Math.sin(a),.07,O))}
 else if(kind===19){ball(0,.45,.1,.85,.32,.7,0xffd2b0);many(7,j=>ball((j-3)*.27,1.15-.05*Math.abs(j-3),-.5,.17,.85-.07*Math.abs(j-3),.13,j%2?P:W,-.2,0,(3-j)*.19));orb(0,.85,.05,.2,W)}
 else if(kind===20){cyl(0,.4,0,.85,.6,B);ring(0,.72,0,.85,C);many(6,(j,a)=>orb(.42*Math.cos(a),.88,.42*Math.sin(a),.3,[R,O,G,L][j%4]));orb(0,1.1,0,.3,V)}
 else if(kind===21){many(8,(_,a)=>ball(.42*Math.cos(a),.72,.42*Math.sin(a),.4,.62,.4,O));cyl(0,1.42,0,.1,.35,L);for(const s of [-1,1])put(5,s*.3,.85,.82,.15,.2,.08,G);box(0,.52,.84,.55,.12,.08,G)}
 else if(kind===22){for(const s of [-1,1])put(2,s*.95,1.25,0,.09,2.55,.09,B,0,0,s*.12);cyl(0,2.45,0,.06,.01,B);box(0,2.45,0,2.1,.14,.16,B);for(const s of [-1,1])box(s*.42,1.6,0,.05,1.7,.05,W);box(0,.72,0,1.1,.12,.5,O);many(7,j=>ball((j-3)*.3,2.62,0,.24,.18,.24,[O,R,G][j%3]))}
 else if(kind===23){cyl(0,.3,0,.16,.6,B);many(3,j=>cone(0,.95+j*.62,0,.95-.24*j,.95,0x3f7f68));put(5,0,2.85,0,.22,.3,.1,G);many(9,(j,a)=>orb(.72*(1-j*.07)*Math.cos(a*2.6),.75+j*.19,.72*(1-j*.07)*Math.sin(a*2.6),.1,[R,G,W][j%3]))}
 else if(kind===24){box(0,.5,0,1.7,.8,1.05,B);box(0,1,0,1.76,.28,1.1,0xa86544);for(const s of [-1,1])box(s*.5,.62,0,.16,1.15,1.14,G);box(0,.82,.56,.25,.28,.1,G);put(4,.5,1.4,.1,.12,.6,.12,L);orb(-.35,1.25,0,.2,P)}
 else {gem(0,1.52,0,.67,3,V);gem(.64,.91,0,.46,1.82,A,-.41);gem(-.65,.76,0,.43,1.51,P,.46)}
 origin()
 }
  // What a station stands on. A new one is a single slab on the grass. Later
  // ones gain steps, lamps and planters, then the plants of the resort, then a
  // tall podium with a gold edge.
  function island(x, z, i, tier, accent, raise = 0) {
    const s = sizeAt(tier),
      lift = heightAt(tier),
      shape = shapeOf(i, p),
      reach = outlines[shape],
      tall = lift / s + 0.12;
    origin(x, lift + raise, z, 0, s);
    const [stone, edge, lamp] = [
      [0xf6e6c8, 0xc99a6b, 0xffd98a],
      [0xfff1d6, 0xe0a173, 0xffd98a],
      [0xf4f7ff, 0xa3b4de, 0xffe3a6],
      [0xfdebe2, 0xc97f86, 0xffc27a],
      [0xffe7bf, 0xcf7a55, 0xffd27a],
      [0xd8f3ee, 0x4b86ad, 0xffc6d8],
      [0xffffff, 0xc3b2ec, 0xffe08f],
      [0x8f83dc, 0x43398a, 0x7ff0ea],
    ][p];
    const layers = tier < 3 ? 1 : tier < 5 ? 2 : 3,
      each = tall / layers;
    for (let j = 0; j < layers; j++) {
      const r = 3.72 + j * 0.26,
        y = -each * (j + 0.5) + 0.1;
      slab(shape, y, r, each + 0.04, tier ? edge : 0xc9a276);
      slab(shape, y + each / 2 + 0.01, r - 0.1, 0.1, j || tier < 2 ? stone : tier > 6 ? G : stone);
    }
    // The floor: planks, tiles or plain, tinted to suit the station.
    const floor = tone(tier ? stone : 0xe8d3ae, accent, 0.3),
      seam = tone(edge, accent, 0.45);
    slab(shape, 0.15, 3.28, 0.12, seam);
    slab(shape, 0.19, 3.14, 0.12, floor);
    if (shape === "square" || shape === "cross") {
      const wide = shape === "cross" ? 2.2 : 2.85;
      if (i === 8) many(5, (j) => (box((j - 2) * 1.12, 0.25, 0, 0.09, 0.05, 5.7, seam), box(0, 0.25, (j - 2) * 1.12, 5.7, 0.05, 0.09, seam)));
      else many(9, (j) => box(0, 0.25, (j - 4) * 0.62, wide * 2, 0.05, 0.07, seam));
    } else if (shape === "circle") many(12, (_, a) => box(1.55 * Math.sin(a), 0.25, 1.55 * Math.cos(a), 0.08, 0.05, 2.9, seam, 0, a));
    else slab(shape, 0.24, 2.7, 0.05, tone(floor, 0xffffff, 0.35));
    const front = 3.72 * reach(0),
      steps = tier < 3 ? 1 : 3;
    for (let j = 0; j < steps; j++)
      box(0, 0.02 - tall * ((j + 0.6) / (steps + 0.2)), front + 0.16 + j * 0.3, 2 + j * 0.18, Math.max(0.12, tall / steps), 0.44, j % 2 ? edge : stone);
    if (!tier) {
      // Just a hand-painted sign to start with.
      cyl(-2.5, 0.75, 2.2, 0.07, 1.1, B);
      box(-2.5, 1.25, 2.24, 0.95, 0.5, 0.1, accent, 0, 0.2);
      orb(2.6, 0.45, 2, 0.32, L);
      return;
    }
    // A wider terrace behind, once there is a building to stand on it.
    if (tier > 1 && !["square", "cross"].includes(shape)) {
      box(0, 0.08 - tall / 2, -2.95, tier > 3 ? 6.9 : 5.6, tall, 2.3, edge);
      box(0, 0.09, -2.95, tier > 3 ? 6.7 : 5.4, 0.12, 2.12, stone);
    }
    for (const a of [-1, 1]) {
      for (let b = 0; b < (tier < 3 ? 1 : 2); b++) {
        const u = a * (1.3 + b * 0.62),
          r = 3.42 * reach(u),
          X = r * Math.sin(u),
          Z = r * Math.cos(u);
        cyl(X, 0.3, Z, 0.3, 0.32, edge);
        if (p === 2) cone(X, 0.79, Z, 0.32, 0.8, 0x6d9aa6);
        else if (p === 5) gem(X, 0.74, Z, 0.24, 0.6, b ? P : V);
        else if (p === 7) gem(X, 0.74, Z, 0.24, 0.6, b ? A : V);
        else {
          orb(X, 0.6, Z, 0.34, [0x4f9d58, 0x3f9f68, 0, 0xf08aa4, 0x5fa27a, 0, 0xffc4dc][p]);
          orb(X + 0.12, 0.84, Z + 0.12, 0.1, [W, P, 0, W, P, 0, W][p]);
        }
      }
      if (tier < 3) continue;
      const Z = front - 0.1;
      box(a * 1.5, 0.02, Z, 0.46, 0.8, 0.46, stone);
      box(a * 1.5, 0.45, Z, 0.58, 0.12, 0.58, tier > 5 ? G : edge);
      cyl(a * 1.5, 0.85, Z, 0.06, 0.72, edge);
      orb(a * 1.5, 1.35, Z, 0.23, lamp);
      cone(a * 1.5, 1.63, Z, 0.22, 0.24, tier > 5 ? G : edge);
    }
    if (tier < 4) return;
    if (p === 0) {
      bamboo(-4.1, -2.2, 2.9);
      tree(4.05, -2.1, 3, L);
    } else if (p === 1 || p === 4) {
      palm(-4.05, -1.7, 3.6);
      palm(4.05, -1.6, 3);
    } else if (p === 2) {
      pine(-4.1, -1.9, 3.9);
      pine(4.1, -2, 3.2);
    } else if (p === 3) {
      tree(-4.05, -1.9, 3.1, P);
      tree(4.05, -2, 3.4, 0xfbb3cc);
      if (tier > 5) torii(0, front + 0.5, 0.8);
    } else if (p === 5) {
      coral(-4, -1.3, 2.9);
      coral(4, -1.5, 3.1);
    } else if (p === 6) {
      many(14, (_, a) => orb(3.9 * Math.cos(a), -0.6, 3.9 * Math.sin(a), 0.7, W));
    } else
      for (const a of [-1, 1]) {
        cyl(4 * a, 1.1, -1.7, 0.1, 2.9, W);
        orb(4 * a, 2.65, -1.7, 0.3, R);
      }
  }
  // Small flocks cross the sky, or shoals the sea, far apart from each other.
  function flocks(t) {
    const [body, wing] = [[W, 0x5d6b75], [W, 0x8fa3ad], [0x51618a, 0x8b9ccc], [W, 0xe88aa6], [0x7d5a44, 0xb98a62], [O, 0xffd98a], [W, 0xb7c9ff], [A, 0xd6fff8]][p];
    for (let f = 0; f < 3; f++) {
      const way = f % 2 ? -1 : 1,
        at = ((t * 0.0042 + f * 90) % 270) - 135,
        lane = (f - 1) * 44 + 9 * Math.sin(at * 0.05 + f),
        y = p === 5 ? 6 : 12;
      for (let j = 0; j < 5; j++) {
        const back = Math.abs(j - 2) * 1.5,
          x = way * (at - back),
          z = lane + (j - 2) * 1.5,
          flap = 0.55 * Math.sin(t * 0.008 + j * 0.9 + f);
        origin(x, y + 0.3 * Math.sin(t * 0.002 + j), z, 0);
        ball(0, 0, 0, 0.55, 0.2, 0.2, body);
        for (const s of [-1, 1]) ball(0, 0.12 + 0.3 * Math.abs(flap), s * 0.6, 0.22, 0.06, 0.62, wing, s * flap, 0, 0);
      }
    }
    origin();
  }
  function motion(t) {
    flocks(t);
    origin();
    const phase = t * 0.00008;
    if (p === 1 || p === 5) {
      const x=p===1?WIDE*(9+3*Math.cos(phase*3)):Math.sin(phase)*w,z=p===1?WIDE*(-3+3*Math.sin(phase*3)):-WIDE*(6+6*Math.sin(x/WIDE*.21));
      if (bridges.every((e) => Math.abs(e.a[1] - z) > 4))
        if (p === 1) {
          box(x, 0.01, z, 3, 0.59, 1.38, B);
          cone(x, 1, z, 0.91, 2.96, W);
          box(x + 0.47, 2.5, z, 0.98, 0.46, 0.15, R);
        } else {
          ball(x, 0.81, z, 2.62, 1.11, 1.07, 0x6f89ee);
          ball(x + 2.31, 1.23, z, 0.99, 0.36, 1.36, A);
          orb(x - 1.42, 1, z + 0.91, 0.12, D);
        }
    }
    if (p === 2) {
      let x = Math.sin(phase * 2) * w;
      box(x, 2.29, -d, 2.12, 1.67, 1.28, R);
      box(x, 2.51, -d + 0.59, 1.81, 0.71, 0.19, A);
      cyl(x, 3.22, -d, 0.08, 0.56, D);
    }
    if (p === 6 || p === 7) {
      let x = Math.cos(phase) * w;
      orb(x, 3.16, d + 1, 1.59, p === 6 ? P : V);
      if (p === 6) box(x, 1.05, d + 1, 0.97, 0.84, 0.97, B);
      else put(3, x, 3.16, d + 1, 2.67, 2.67, 2.67, O, 1.39);
    }
    many(Math.min(60, Math.floor(w * 2)), (j) => {
      let u = (t * 0.00017 + j * 0.27) % 1;
      orb(
        Math.sin(j * 42) * w + Math.sin(u * 6),
        p === 5 ? u * 6 : (1 - u) * 6,
        Math.cos(j * 19.4) * d,
        0.055 + (j % 3) * 0.026,
        [G, W, W, P, C, A, W, V][p],
      );
    });
  }
  return { bed, ornament, island, motion, lantern };
}
