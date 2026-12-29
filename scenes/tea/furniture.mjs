// House collections, in the same order as the catalog in tea/life.js.
export function furniture(k, house, id, w, [a, b, c]) {
  const g = 0xffc968,
    iv = 0xffefd1,
    leaf = 0x529562,
    red = 0xc33d39,
    dark = 0x442843,
    water = 0x4bd7de,
    lit = { g: 0.85 };
  const box = (...v) => k.box(...v),
    ball = (...v) => k.ball(...v),
    cyl = (...v) => k.cyl(...v);
  const dot = (x, y, z, r, color, opt) => ball(x, y, z, r, r, r, color, opt);
  const rim = (y, r, color = g, z = 0) => k.ring(0, y, z, r, 0.05, color, { rx: Math.PI / 2 });
  const rope = (pts, r, color) => k.tube(pts, r, color);
  const both = (fn) => [-1, 1].forEach(fn);
  const rays = (n, fn) => {
    for (let i = 0; i < n; i++) {
      const t = (i * Math.PI * 2) / n;
      fn(Math.sin(t), Math.cos(t), t, i);
    }
  };
  const legs = (h = 0.64) => {
    both((x) => both((z) => box(0.57 * x, h / 2, 0.29 * z, 0.11, h, 0.12, w)));
    box(0, h, 0, 1.44, 0.13, 0.88, w);
  };
  const bottle = (x, y, z, color) => {
    ball(x, y + 0.18, z, 0.15, 0.2, 0.15, color, lit);
    cyl(x, y + 0.37, z, 0.067, 0.17, color);
    cyl(x, y + 0.47, z, 0.08, 0.06, g);
  };
  const book = (x, y, z, color, t = 0) => {
    box(x, y, z, 0.63, 0.15, 0.41, color, { ry: t });
    box(x, y, z, 0.64, 0.085, 0.42, iv, { ry: t });
  };
  const ringBase = () => {
    box(0, 0.12, 0, 1.4, 0.24, 0.6, w);
    box(0, 0.26, 0, 1.25, 0.06, 0.5, g);
  };
  const tree = () => {
    cyl(0, 0.16, 0, 0.44, 0.31, w, { r2: 0.53 });
    k.ring(0, 0.31, 0, 0.52, 0.04, g);
    rope(
      [
        [0, 0.27, 0],
        [-0.21, 0.72, 0],
        [0.14, 1.14, 0],
        [0, 1.56, 0],
      ],
      0.095,
      w,
    );
  };
  const pool = () => {
    cyl(0, 0.17, 0, 0.8, 0.3, w);
    k.disc(0, 0.33, 0, 0.73, water, lit);
    k.ring(0, 0.35, 0, 0.75, 0.06, g);
  };
  switch (house * 12 + id) {
    case 0:
      ringBase();
      rim(1, 0.76, w);
      rim(1, 0.67, g);
      both((s) => {
        box(s * 0.64, 0.63, 0, 0.14, 1.16, 0.22, red);
        dot(s * 0.58, 1.42, 0.15, 0.15, red, lit);
      });
      box(0, 1.8, 0, 1.65, 0.12, 0.54, w, { t: "tiles" });
      break;
    case 1:
      box(0, 0.19, 0, 1.2, 0.38, 0.6, w);
      for (let i = -1; i <= 1; i++) {
        const x = i * 0.38;
        for (let j = 0; j < 4; j++) {
          cyl(x, 0.54 + j * 0.35, 0, 0.075, 0.33, leaf);
          cyl(x, 0.7 + j * 0.35, 0, 0.087, 0.04, g);
        }
        both((s) =>
          ball(x + s * 0.17, 1.59 - i * 0.2, 0, 0.26, 0.08, 0.09, b, {
            rz: s * 0.55,
          }),
        );
      }
      break;
    case 2:
      legs(0.82);
      box(0, 0.28, 0, 1.34, 0.1, 0.78, red);
      both((s) => {
        dot(0.56 * s, 0.12, 0.34, 0.14, dark);
        cyl(0.44 * s, 1, 0, 0.16, 0.24, iv);
      });
      ball(0, 1.11, 0, 0.27, 0.23, 0.28, b);
      dot(0, 1.38, 0, 0.08, g);
      break;
    case 3:
      cyl(0, 0.1, 0, 0.38, 0.2, w);
      cyl(0, 0.85, 0, 0.04, 1.65, g);
      cyl(0, 1.54, 0, 0.88, 0.43, red, { r2: 0.03 });
      rays(10, (x, z) =>
        rope(
          [
            [0, 1.77, 0],
            [0.88 * x, 1.34, 0.88 * z],
          ],
          0.018,
          g,
        ),
      );
      dot(0, 1.8, 0, 0.08, g);
      break;
    case 4:
      box(0, 0.58, 0, 1.42, 1.16, 0.78, dark);
      for (let j = 0; j < 3; j++) {
        box(0, 0.22 + j * 0.36, 0.42, 1.31, 0.31, 0.09, red);
        dot(0, 0.22 + j * 0.36, 0.5, 0.07, g);
      }
      box(0, 1.2, 0, 1.54, 0.1, 0.9, w);
      break;
    case 5:
    case 41:
      tree();
      for (let j = 0; j < 5; j++) {
        let x = Math.sin(j * 2) * 0.48,
          y = 1 + j * 0.19;
        rope(
          [
            [0, 0.83, 0],
            [x, y, 0],
          ],
          0.05,
          w,
        );
        ball(x, y, 0, 0.36, 0.26, 0.38, house ? a : 0xff9aba);
        dot(x, y - 0.23, 0.13, 0.08, house ? water : iv, lit);
      }
      break;
    case 6:
      cyl(0, 0.47, 0, 0.51, 0.78, red);
      both((s) => {
        cyl(0, 0.47 + s * 0.39, 0, 0.56, 0.13, w);
        rays(12, (x, z) => dot(0.51 * x, 0.47 + s * 0.27, 0.51 * z, 0.039, g));
      });
      cyl(0, 0.96, 0, 0.5, 0.09, iv);
      break;
    case 7:
      for (let i = 0; i < 3; i++) {
        let y = 0.24 + i * 0.5;
        box(0, y, 0, 0.88 - i * 0.14, 0.46, 0.64, red);
        box(0, y, 0.33, 0.26, 0.34, 0.05, g, lit);
        cyl(0, y + 0.33, 0, 0.94 - i * 0.14, 0.29, w, {
          seg: 4,
          r2: 0.28,
          ry: 0.785,
        });
      }
      dot(0, 1.73, 0, 0.11, g);
      break;
    case 8:
      both((s) => box(0.64 * s, 0.9, 0, 0.09, 1.8, 0.56, w));
      for (let j = 0; j < 3; j++) {
        box(0, 0.12 + j * 0.55, 0, 1.32, 0.08, 0.58, w);
        for (let i = -1; i <= 1; i++) cyl(0.35 * i, 0.33 + j * 0.55, 0, 0.155, 0.64, iv, { rx: 1.57 });
      }
      break;
    case 9:
    case 33:
    case 45:
      pool();
      rays(5, (x, z, t, i) =>
        ball(0.49 * x, 0.39, 0.49 * z, 0.09, 0.06, 0.19, house === 2 ? c : i % 2 ? iv : red, { ry: t + 1.57 }),
      );
      if (house === 3) {
        dot(0, 1, 0, 0.37, a, lit);
        rim(1, 0.5);
      }
      if (house === 2) both((s) => ball(0.29 * s, 0.45, 0, 0.14, 0.27, 0.15, a));
      break;
    case 10:
      for (let i = 0; i < 3; i++) {
        cyl(0, 0.19 + 0.3 * i, 0, 0.56, 0.29, 0xd79045);
        k.ring(0, 0.33 + 0.3 * i, 0, 0.55, 0.04, g);
      }
      rays(5, (x, z) => dot(x * 0.32, 1, z * 0.32, 0.17, iv));
      break;
    case 11:
      ringBase();
      for (let i = -4; i <= 4; i++) {
        let t = i * 0.28;
        box(0.51 * Math.sin(t), 0.32 + 0.51 * Math.cos(t), 0, 0.29, 1.05, 0.09, i % 2 ? a : g, { rz: -t });
      }
      dot(0, 0.32, 0.1, 0.1, g);
      break;
    case 12:
      box(0, 0.68, 0, 1.46, 1.35, 0.7, 0x816662);
      box(0, 0.51, 0.36, 1, 0.93, 0.06, dark);
      box(0, 1.39, 0, 1.65, 0.16, 0.97, w);
      for (let i = -1; i <= 1; i++) ball(i * 0.26, 0.39, 0.43, 0.17, i ? 0.27 : 0.43, 0.14, i ? c : g, lit);
      break;
    case 13:
      cyl(0, 0.33, 0, 0.16, 0.66, w);
      for (let i = 0; i < 3; i++) {
        cyl(0, 0.77 + i * 0.42, 0, 0.75 - i * 0.13, 0.89, a, { r2: 0.02 });
        cyl(0, 0.94 + i * 0.42, 0, 0.51 - i * 0.09, 0.65, iv, { r2: 0.02 });
      }
      break;
    case 14:
      legs();
      both((s) => {
        k.ring(0.51 * s, 0.27, 0.39, 0.24, 0.05, w, { rx: 1.57 });
        cyl(s * 0.43, 0.91, 0, 0.16, 0.39, c);
        dot(s * 0.43, 1.12, 0, 0.12, iv);
      });
      cyl(0, 1, 0, 0.22, 0.55, g);
      cyl(0, 1.31, 0, 0.18, 0.09, w);
      break;
    case 15:
      both((s) => {
        box(s * 0.29, 1, 0, 0.23, 2, 0.15, s > 0 ? c : a, { rz: -s * 0.3 });
        dot(s * 0.58, 1.94, 0.08, 0.13, g);
        box(s * 0.15, 0.59, 0.12, 0.27, 0.18, 0.26, w);
      });
      break;
    case 16:
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3 - j; i++) {
          const x = (i - 1 + j * 0.5) * 0.49;
          cyl(x, 0.25 + j * 0.43, 0, 0.24, 1, w, { rx: 1.57 });
          dot(x, 0.25 + j * 0.43, 0.49, 0.18, g);
        }
      break;
    case 17:
    case 37:
      for (let i = -1; i <= 1; i++) {
        let h = i ? 1.14 : 1.81;
        cyl(i * 0.4, h / 2, 0, 0.31, h, i ? b : a, {
          seg: 5,
          r2: 0.01,
          g: 0.66,
          rz: -i * 0.22,
        });
      }
      if (house === 3) rim(1, 0.74);
      break;
    case 18:
      legs();
      ball(0, 0.81, 0, 0.84, 0.21, 0.51, iv);
      both((s) => {
        dot(s * 0.52, 0.93, 0.26, 0.19, iv);
        box(s * 0.68, 0.69, 0, 0.12, 0.64, 0.77, w);
      });
      break;
    case 19:
      box(0, 0.93, 0, 1, 1.22, 0.54, w);
      cyl(0, 1.68, 0, 0.88, 0.46, a, { seg: 4, r2: 0, ry: 0.78 });
      dot(0, 1, 0.25, 0.36, iv);
      box(0, 1.12, 0.61, 0.05, 0.25, 0.04, dark);
      box(0.1, 1, 0.61, 0.21, 0.04, 0.04, dark);
      dot(0, 0.18, 0, 0.16, g);
      break;
    case 20:
      dot(0, 0.44, 0, 0.47, iv);
      dot(0, 1.12, 0, 0.37, iv);
      cyl(0, 0.86, 0, 0.39, 0.13, red);
      both((s) => dot(0.13 * s, 1.19, 0.34, 0.046, dark));
      dot(0, 1.08, 0.39, 0.08, c);
      cyl(0, 1.53, 0, 0.28, 0.31, a);
      break;
    case 21:
      pool();
      both((s) => k.ring(s * 0.77, 0.44, 0, 0.15, 0.05, g, { rx: 1.57 }));
      for (let j = 0; j < 5; j++) dot(Math.sin(j) * 0.5, 0.42, 0, 0.14, iv);
      break;
    case 22:
      legs(0.44);
      both((s) =>
        rope(
          [
            [-0.75, 0.09, s * 0.32],
            [0.62, 0.09, s * 0.32],
            [0.87, 0.32, s * 0.32],
          ],
          0.07,
          red,
        ),
      );
      box(0, 0.54, 0, 1.33, 0.14, 0.67, a);
      break;
    case 23:
      cyl(0, 0.18, 0, 0.56, 0.34, a);
      cyl(0, 0.8, 0, 0.39, 0.95, g, lit);
      both((s) => box(0.42 * s, 0.82, 0, 0.08, 1, 0.14, w));
      cyl(0, 1.43, 0, 0.62, 0.42, a, { r2: 0.13 });
      rim(1.79, 0.17);
      break;
    case 24:
      ringBase();
      rim(1, 0.57, w);
      rays(8, (x, y) =>
        rope(
          [
            [0, 1, 0],
            [x * 0.8, 1 + y * 0.8, 0],
          ],
          0.05,
          w,
        ),
      );
      dot(0, 1, 0, 0.16, g);
      break;
    case 25:
      for (let i = -1; i <= 1; i++) {
        const x = i * 0.45;
        rope(
          [
            [0, 0.08, 0],
            [x, 0.59, 0],
            [x, 1.48 - i * 0.23, 0],
          ],
          0.12,
          a,
        );
        both((s) =>
          rope(
            [
              [x, 0.78, 0],
              [x + s * 0.19, 0.91, 0],
              [x + s * 0.19, 1.18, 0],
            ],
            0.069,
            a,
          ),
        );
      }
      break;
    case 26:
      ball(0, 0.26, 0, 0.76, 0.25, 0.56, a);
      for (let i = -3; i <= 3; i++) ball(i * 0.18, 0.75, -0.33, 0.19, 0.65, 0.14, iv, { rz: -i * 0.19 });
      dot(0, 0.63, 0.12, 0.32, iv, lit);
      break;
    case 27:
      ball(0, 1, 0, 0.43, 1, 0.13, c);
      box(0, 1, 0.13, 0.09, 1.89, 0.04, iv);
      ball(0.17, 0.28, -0.17, 0.09, 0.19, 0.16, b);
      break;
    case 28:
      box(0, 0.44, 0, 1.43, 0.83, 0.83, w);
      both((s) => box(s * 0.48, 0.47, 0.43, 0.12, 0.84, 0.06, g));
      box(0, 1.13, -0.43, 1.42, 0.68, 0.17, w, { rx: -0.3 });
      rays(10, (x, z) => dot(x * 0.47, 0.87, z * 0.21, 0.14, g));
      break;
    case 29:
      tree();
      rays(7, (x, z, t) =>
        ball(0.42 * x, 1.62, 0.42 * z, 0.22, 0.1, 0.52, leaf, {
          ry: t,
          rx: 0.33,
        }),
      );
      both((s) => dot(s * 0.15, 1.38, 0.14, 0.17, w));
      break;
    case 30:
      legs(0.48);
      for (let j = -2; j <= 2; j++) {
        box(j * 0.24, 1, -0.43, 0.24, 1.1, 0.14, j % 2 ? a : iv, { rx: -0.26 });
        box(j * 0.24, 0.59, 0, 0.24, 0.11, 0.74, j % 2 ? a : iv);
      }
      break;
    case 31:
      for (let i = 0; i < 4; i++) cyl(0, 0.19 + 0.33 * i, 0, 0.46 - 0.05 * i, 0.34, i % 2 ? a : iv);
      cyl(0, 1.52, 0, 0.26, 0.32, g, lit);
      cyl(0, 1.83, 0, 0.45, 0.32, w, { r2: 0.04 });
      break;
    case 32:
      ball(0, 0.28, 0, 0.82, 0.27, 0.34, w);
      cyl(0, 1, 0, 0.04, 1.59, g);
      for (let i = 0; i < 6; i++) box(0.05 * i + 0.08, 1.54 - i * 0.17, 0, 0.16 + 0.1 * i, 0.18, 0.09, iv);
      box(-0.19, 1.74, 0, 0.36, 0.18, 0.09, a);
      break;
    case 34:
      for (let j = 0; j < 3; j++) {
        k.ring(0, 0.24 + j * 0.34, 0, 0.47, 0.17, j % 2 ? iv : a);
        both((s) => box(s * 0.46, 0.24 + j * 0.34, 0, 0.36, 0.34, 0.13, b));
      }
      break;
    case 35:
      rim(1.65, 0.21);
      cyl(0, 0.86, 0, 0.09, 1.33, w);
      box(0, 1.18, 0, 0.91, 0.13, 0.14, w);
      rope(
        [
          [-0.64, 0.61, 0],
          [-0.42, 0.28, 0],
          [0, 0.15, 0],
          [0.42, 0.28, 0],
          [0.64, 0.61, 0],
        ],
        0.09,
        w,
      );
      break;
    case 36:
      ringBase();
      rim(1, 0.79);
      rim(1, 0.65, c);
      dot(0, 1, 0, 0.46, dark);
      dot(0.31, 1.31, 0.24, 0.19, b, lit);
      break;
    case 38:
      legs(0.85);
      for (let i = -1; i <= 1; i++) bottle(0.42 * i, 0.92, 0, [a, b, c][i + 1]);
      book(0, 0.19, 0, a);
      break;
    case 39:
      ringBase();
      rope(
        [
          [-0.6, 0.28, 0],
          [-0.65, 1.69, 0],
          [0.42, 1.44, 0],
          [0.59, 1.78, 0],
        ],
        0.09,
        g,
      );
      for (let j = 0; j < 6; j++) {
        let x = -0.47 + j * 0.16;
        rope(
          [
            [x, 0.3, 0],
            [x, 1.52, 0],
          ],
          0.019,
          c,
        );
      }
      break;
    case 40:
      box(0, 0.92, -0.26, 1.37, 1.81, 0.22, w);
      for (let j = 0; j < 3; j++) {
        box(0, 0.09 + j * 0.55, 0, 1.45, 0.1, 0.67, g);
        for (let i = -2; i <= 2; i++) box(i * 0.24, 0.39 + j * 0.55, 0, 0.19, 0.46, 0.46, [a, b, c][(i + j + 3) % 3]);
      }
      break;
    case 42:
      legs();
      ball(0, 1.26, -0.29, 0.61, 0.78, 0.24, a);
      both((s) => dot(0.54 * s, 0.98, 0, 0.27, iv));
      ball(0, 0.77, 0, 0.63, 0.26, 0.51, iv);
      dot(0, 1.74, 0, 0.16, g);
      break;
    case 43:
      rays(3, (x, z) =>
        rope(
          [
            [0.65 * x, 0, 0.65 * z],
            [0, 1.22, 0],
          ],
          0.061,
          g,
        ),
      );
      cyl(0, 1.4, 0, 0.21, 1.43, w, { rz: -1.09 });
      cyl(0.58, 1.71, 0, 0.26, 0.21, g, { rz: -1.09 });
      dot(0.69, 1.77, 0, 0.19, c, lit);
      break;
    case 44:
      for (let j = 0; j < 5; j++) {
        book(Math.sin(j) * 0.27, 0.19 + j * 0.36, 0, j % 2 ? a : c, j * 0.51);
        dot(-0.49, 0.17 + j * 0.38, 0, 0.05, g, lit);
      }
      break;
    case 46:
      ringBase();
      cyl(0, 1, 0, 0.04, 1.7, g);
      k.ring(0, 1.81, 0, 0.66, 0.04, g);
      rays(5, (x, z, t, i) => {
        let y = 0.68 + i * 0.18;
        cyl(x * 0.66, (1.81 + y) / 2, z * 0.66, 0.019, 1.81 - y, g);
        dot(x * 0.66, y, z * 0.66, 0.18, i % 2 ? c : a, lit);
      });
      break;
    case 47:
      ringBase();
      ball(0, 1.1, 0, 0.61, 0.83, 0.14, g);
      ball(0, 1.1, 0.06, 0.54, 0.74, 0.13, c, lit);
      both((s) => dot(s * 0.54, 1.08, 0.12, 0.11, a));
      dot(0, 1.93, 0, 0.11, iv);
      break;
  }
}
