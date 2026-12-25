import { random,shore as bank } from "../../spa/trails.mjs";
// Large scale terrain, landmark silhouettes and transport for each resort.
export function landscape({ put, origin, box, ball, cyl, ring, tree, flower }) {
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
  function bed(place, span, depth, points, plan, plots = [], decor = []) {
    bridges = plan.crossings;
    p = place;
    w = span;
    d = depth;
    origin();
    const rand = random(176 + p * 97);
    for (const { a, b, bridge } of plan.edges) {
      const dx = b[0] - a[0],
        dz = b[1] - a[1],
        len = Math.hypot(dx, dz),
        x = (a[0] + b[0]) / 2,
        z = (a[1] + b[1]) / 2;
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
            1.95,
            i % 2 ? trim[p] : road[p],
          );
          for (const side of [-1, 1]) {
            const Z = z + side * 0.94,
              c = p === 3 ? R : p > 4 ? trim[p] : B;
            box(X, h + 0.59, Z, 0.42, 0.12, 0.12, c);
            if (i % 4 === 0 || i === count) cyl(X, h + 0.29, Z, 0.087, 0.79, c);
            if (!i || i === count) orb(X, h + 0.86, Z, 0.22, G);
          }
        }
origin();continue;
      }
      for (const k of [0, 1]) {
        const rad = k ? 0.65 : 0.79,
          y = k ? 0.013 : -0.033,
          c = k ? (p === 7 ? 0x9289ef : 0xffdc9d) : p === 7 ? A : 0xd49a63;
        box(x, y, z, rad * 2, 0.045, len + 0.12, c, 0, Math.atan2(dx, dz));
        cyl(a[0], y, a[1], rad, 0.045, c);
      }
      if (rand() < 0.55)
        ball(x, 0.045, z, 0.18 + rand() * 0.17, 0.03, 0.17, 0xffefc5);
    }
    const sites = points.filter(Boolean);
    for (const plot of plots) {
      sites.push(plot);
      cyl(plot.x, -0.04, plot.z, 2.5, 0.1, road[p]);
      ring(plot.x, 0.05, plot.z, 2.44, trim[p]);
      many(10, (_, a) =>
        cyl(
          plot.x + 2.4 * Math.cos(a),
          0.22,
          plot.z + 2.4 * Math.sin(a),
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
    for (let j = 0; j < 1850; j++) {
      const size = j < 320 ? 40 : j < 960 ? 93 : 184,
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
        decor.some(s=>Math.hypot(x-s.x,z-s.z)<2.45)||sites.some((s) => (x - s.x) ** 2 + (z - s.z) ** 2 < 21) ||
        plan.edges.some((e) => (x - e.a[0]) ** 2 + (z - e.a[1]) ** 2 < 3.4)
      )
        continue;
      const far = Math.hypot(x, z) > 42;
      const h = (0.8 + rand() * 2.3) * (far ? 1.85 : 1),
        c = greens[j % 3];
      const rock = (X, Y, Z, r, H, col) => put(6, X, Y, Z, r, H, r, col);
      if (!far && rand() < 0.48) {
        rock(x, 0.04, z, 0.35, 0.31, j % 4 ? c : 0x90958e);
        for (let k = 0; k < 3; k++)
          rock(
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
      rock(
        x,
        -0.07,
        z,
        h * 0.51,
        0.12,
        p === 7
          ? D
          : p === 2
            ? 0xabc6df
            : p === 4 || p === 1
              ? 0xeaaa69
              : 0x619d65,
      );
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
      if (far && j % 4 === 0) {
        rock(x, -0.5, z, h, h * 1.24, c);
        continue;
      }
      if (p === 2) {
        cone(x, h * 0.45, z, h * 0.43, h, 0x346f70);
        cone(x, h * 0.79, z, h * 0.35, h * 0.84, W);
      } else if (p === 4) {
        rock(x, h * 0.39, z, 0.35, h * 0.66, c);
        rock(x + 0.35, h * 0.61, z, 0.24, h * 0.3, c);
        rock(x, h, z, 0.2, 0.17, P);
      } else if (p === 7 || p === 5) {
        gem(x, h * 0.42, z, h * 0.32, h * 1.4, c, 0.23);
        gem(x + 0.41, h * 0.23, z, h * 0.21, h * 0.83, A, -0.32);
      } else if (p === 6) {
        rock(x, h * 0.24, z, h * 0.67, h * 0.59, c);
        rock(x + h * 0.5, h * 0.18, z, h * 0.5, h * 0.33, W);
      } else if (p === 1 && !far && j % 3 === 0) palm(x, z, h);
      else {
        cyl(x, h * 0.29, z, h * 0.09, h * 0.66, B);
        rock(x, h * 0.77, z, h * 0.46, h * 0.53, c);
        rock(x + h * 0.3, h * 0.63, z, h * 0.3, h * 0.31, greens[(j + 1) % 3]);
      }
    }
  }
 function ornament({x,z,kind}){
 origin(x,0,z)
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
 else {gem(0,1.52,0,.67,3,V);gem(.64,.91,0,.46,1.82,A,-.41);gem(-.65,.76,0,.43,1.51,P,.46)}
 origin()
 }
 function island(x, z, i) {
    origin(x, 0, z);
    const s = surface[p];
    if (p === 0) {
      bamboo(-3.78, -3.16, 2.42);
      tree(3.16, -2.81, 2.36, L);
      cyl(-3.66, -0.05, 0, 1.56, 0.15, 0x47bec0);
      many(4, (j) => flower(-3.67, 0.17, j * 0.49 - 0.8, P));
    } else if (p === 1) {
      ball(0, -0.83, 0, 5.26, 1, 4.56, s);
      ring(0, -0.63, 0, 4.72, 0x71f7df);
      palm(-3.17, -2.03, 3.29);
      palm(3.19, -1.98, 2.56);
      many(6, (j) =>
        orb(-3.18 + 0.18 * Math.sin(j), 0.15, j * 0.39, 0.19, j % 2 ? P : W),
      );
    } else if (p === 2) {
      pine(-3.25, -2.36, 3.89);
      pine(3.34, -2.41, 3.08);
      many(4, (j) => gem(-3.41, 0.36, j * 0.65, 0.43, 0.86, A, 0.18 * j));
    } else if (p === 3) {
      tree(-3.13, -2.5, 2.8, P);
      tree(3.31, -2.67, 3.21, 0xfbb3cc);
      torii(0.1, -3.73, 0.98);
      for (let a of [-1, 1]) {
        cyl(a * 3.09, 0.41, 1.12, 0.19, 1.18, D);
        orb(a * 3.09, 1.1, 1.12, 0.36, O);
      }
    } else if (p === 4) {
      cyl(0, -0.36, 0, 4.7, 0.79, 0xe99f54);
      ring(0, 0.05, 0, 3.76, A);
      palm(-3.28, -1.3, 2.62);
      for (let a of [-1, 1]) {
        cyl(a * 3, 1.32, -2.25, 0.47, 3.06, C);
        orb(a * 3, 2.98, -2.25, 0.63, 0x1199a0);
        cone(a * 3, 3.67, -2.25, 0.21, 0.86, G);
      }
    } else if (p === 5) {
      ball(0, -0.69, 0, 4.7, 0.88, 4.65, s);
      coral(-3.27, 0.39, 2.72);
      coral(3.21, -1.9, 2.99);
      many(8, (j) =>
        ball(
          -2.83 + 0.82 * j,
          1.3,
          -3.34,
          0.51,
          1.94,
          0.44,
          j % 2 ? P : V,
          0,
          0,
          (3 - j) * 0.29,
        ),
      );
      orb(0, 2.07, -3.26, 1.22, W);
    } else if (p === 6) {
      many(12, (_, a) =>
        orb(3.04 * Math.cos(a), -0.64, 3.03 * Math.sin(a), 1.38, W),
      );
      cyl(0, -0.51, 0, 3.18, 0.97, s);
      for (let a of [-1, 1]) {
        cyl(a * 2.94, 1.53, -2.28, 0.22, 3.47, W);
        ring(a * 2.94, 3.27, -2.28, 0.53, G);
        gem(a * 2.94, 3.75, -2.28, 0.4, 0.71, G);
      }
    } else {
      for (const [y, r, c] of [
        [-0.81, 3.61, D],
        [-0.59, 3.89, A],
        [-0.39, 4.06, s],
        [-0.16, 3.86, 0x7984bf],
      ])
        cyl(0, y, 0, r, 0.27, c);
      ring(0, 0.04, 0, 3.55, A);
      for (let a of [-1, 1]) {
        many(6, (j) =>
          box(
            a * (3.71 + (j % 2) * 0.75),
            0.23,
            -1.72 + Math.floor(j / 2) * 0.85,
            0.72,
            0.13,
            0.8,
            0x273ea6,
          ),
        );
        cyl(3 * a, 1.18, -2.81, 0.1, 2.75, W);
        orb(3 * a, 2.61, -2.81, 0.28, R);
      }
    }
    if ([0, 1, 3].includes(p)) {
      cyl(0, 0.07, 0, 2.94, 0.31, B);
      many(15, (j) =>
        box(
          0,
          0.24,
          (j - 7) * 0.38,
          2 * Math.sqrt(8.7 - ((j - 7) * 0.38) ** 2),
          0.12,
          0.37,
          j % 2 ? 0xf3b677 : 0xffcd87,
        ),
      );
    } else {
      cyl(0, 0.14, 0, 3, 0.35, trim[p]);
      cyl(0, 0.29, 0, 2.81, 0.07, p === 7 ? D : road[p]);
      ring(0, 0.33, 0, 2.66, trim[p]);
    }
  }
  function motion(t) {
    origin();
    const phase = t * 0.00008;
    if (p === 1 || p === 5) {
      const x=p===1?9+3*Math.cos(phase*3):Math.sin(phase)*w,z=p===1?-3+3*Math.sin(phase*3):-6-6*Math.sin(x*.21);
      if (bridges.every((e) => Math.abs(e.a[1] - z) > 2.8))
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
  return { bed, ornament,island, motion };
}
