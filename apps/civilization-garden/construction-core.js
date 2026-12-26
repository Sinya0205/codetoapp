window.ConstructionCore = (() => {
  let faces = [],
    night = false;
  const sub = (a, b) => a.map((v, i) => v - b[i]),
    cross = (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0],
    ],
    norm = (a) => {
      let l = Math.hypot(...a) || 1;
      return a.map((v) => v / l);
    },
    dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  function face(p, col) {
    faces.push({ p, col });
  }
  function ring(z, r, n = 32, phase = 0) {
    return Array.from({ length: n }, (_, i) => [
      r * Math.cos((i * 2 * Math.PI) / n + phase),
      r * Math.sin((i * 2 * Math.PI) / n + phase),
      z,
    ]);
  }
  function shell(a, b, col, cap = true) {
    for (let i = 0; i < a.length; i++) {
      let j = (i + 1) % a.length;
      face([a[i], a[j], b[j], b[i]], col);
    }
    if (cap) face(b, col);
  }
  function tube(a, b, r, col) {
    let d = norm(sub(b, a)),
      u = norm(cross(d, Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])),
      v = cross(d, u);
    let rr = (p) =>
      Array.from({ length: 6 }, (_, i) =>
        p.map(
          (x, k) =>
            x +
            r *
              (u[k] * Math.cos((i * Math.PI) / 3) +
                v[k] * Math.sin((i * Math.PI) / 3)),
        ),
      );
    shell(rr(a), rr(b), col, false);
    segments++;
  }
  function cyl(z, h, r1, r2, col, n = 32) {
    shell(ring(z, r1, n), ring(z + h, r2, n), col);
  }
  let phase = 0;
  function cub(x, y, z, w, d, h, col) {
    let a = [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z],
      ],
      b = a.map((p) => [p[0], p[1], p[2] + h]);
    shell(a, b, col);
  }

  function rand(s) {
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  const roofs = [
    "切妻",
    "寄棟",
    "片流れ",
    "陸屋根",
    "段状",
    "L字",
    "円筒",
    "複合",
  ];
  const walls = [
      "#d7c9ad",
      "#c2cbd0",
      "#ad806a",
      "#e0dfd4",
      "#8e9eaa",
      "#b9a18a",
    ],
    roofColors = ["#a65b45", "#576b7a", "#777c66", "#474c50", "#a6b1b6"];
  function recipe(category, seed, i) {
    let id = (seed + i) >>> 0,
      r = rand(id ^ Math.imul(i + 1, 2654435761));
    return {
      id,
      category,
      roof: i % 8,
      wall: Math.floor(r() * 6),
      color: Math.floor(r() * 5),
      floors: 1 + Math.floor(r() * 3),
      w: 14 + r() * 8,
      d: 13 + r() * 8,
      detail: Math.floor(r() * 4),
      window: Math.floor(r() * 3),
    };
  }
  function house(p) {
    faces = [];
    let w = p.w,
      d = p.d,
      h = p.floors * 6,
      z = 1,
      x = -w / 2,
      y = -d / 2,
      wall = walls[p.wall],
      roof = roofColors[p.color],
      glass = night ? "#f6d29a" : "#537b91";
    cub(-17, -17, 0, 34, 34, 0.6, "#93a886");
    cub(x - 1, y - 1, 0.6, w + 2, d + 2, 0.5, "#a4a49b");
    cub(x, y, z, w, d, h, wall);
    let Z = z + h,
      A = [x - 0.6, y - 0.6, Z],
      B = [x + w + 0.6, y - 0.6, Z],
      C = [x + w + 0.6, y + d + 0.6, Z],
      D = [x - 0.6, y + d + 0.6, Z],
      E = [0, y - 0.6, Z + 5],
      F = [0, y + d + 0.6, Z + 5];
    if (p.roof === 0 || p.roof === 7) {
      face([A, D, F, E], roof);
      face([B, C, F, E], roof);
      face([A, B, E], wall);
      face([D, C, F], wall);
    } else if (p.roof === 1) {
      E = [0, -d * 0.22, Z + 5];
      F = [0, d * 0.22, Z + 5];
      face([A, D, F, E], roof);
      face([B, C, F, E], roof);
      face([A, B, E], roof);
      face([D, C, F], roof);
    } else if (p.roof === 2) {
      let a = [x - 0.6, y - 0.6, Z + 4],
        b = [x - 0.6, y + d + 0.6, Z + 4];
      face([a, B, C, b], roof);
      face([A, a, B], wall);
      face([D, b, C], wall);
      face([A, D, b, a], wall);
    } else if (p.roof === 4) {
      cub(x - 0.5, y - 0.5, Z, w + 1, d + 1, 0.7, roof);
      cub(-w * 0.3, -d * 0.3, Z + 0.7, w * 0.6, d * 0.6, 4, wall);
      cub(-w * 0.32, -d * 0.32, Z + 4.7, w * 0.64, d * 0.64, 0.6, roof);
    } else if (p.roof === 6) {
      cyl(Z, 3, Math.min(w, d) * 0.42, Math.min(w, d) * 0.42, roof, 24);
      cyl(Z + 3, 3, Math.min(w, d) * 0.42, 0.3, roof, 24);
    } else {
      cub(x - 0.5, y - 0.5, Z, w + 1, d + 1, 0.8, roof);
      for (let yy of [y, y + d - 0.5]) cub(x, yy, Z + 0.8, w, 0.5, 1, wall);
      for (let xx of [x, x + w - 0.5]) cub(xx, y, Z + 0.8, 0.5, d, 1, wall);
    }
    for (let f = 0; f < p.floors; f++) {
      let zz = 3 + f * 6;
      for (let j = 0; j < 3; j++) {
        let xx = x + 1 + (j * (w - 2)) / 3,
          ww = ((w - 2) / 3) * 0.62;
        for (let yy of [y - 0.04, y + d + 0.04]) {
          face(
            [
              [xx, yy, zz],
              [xx + ww, yy, zz],
              [xx + ww, yy, zz + 2.5],
              [xx, yy, zz + 2.5],
            ],
            glass,
          );
          if (p.window === 1)
            cub(xx + ww * 0.48, yy - 0.06, zz, 0.18, 0.12, 2.5, "#dce0d7");
        }
      }
      for (let j = 0; j < 2; j++) {
        let yy = y + 1 + (j * (d - 2)) / 2;
        for (let xx of [x - 0.04, x + w + 0.04])
          face(
            [
              [xx, yy, zz],
              [xx, yy + 2.5, zz],
              [xx, yy + 2.5, zz + 2.5],
              [xx, yy, zz + 2.5],
            ],
            glass,
          );
      }
    }
    cub(-1.6, y - 0.12, 1, 3.2, 0.2, 4, "#665448");
    cub(-2, y - 2, 0.6, 4, 2, 0.5, "#c4c5bc");
    if (p.detail === 1 || p.roof === 5 || p.roof === 7) {
      cub(x + w * 0.5, y + d * 0.25, 1, w * 0.65, d * 0.65, 5, wall);
      cub(
        x + w * 0.5 - 0.4,
        y + d * 0.25 - 0.4,
        6,
        w * 0.65 + 0.8,
        d * 0.65 + 0.8,
        0.8,
        roof,
      );
    }
    if (p.detail === 2 && p.floors > 1) {
      cub(x, y - 2.5, 7, w, 2.5, 0.5, "#b9c3c1");
      for (let j = 0; j <= 6; j++)
        cub(x + (j * w) / 6, y - 2.5, 7.5, 0.15, 0.15, 1.8, "#64767a");
      cub(x, y - 2.5, 9.2, w, 0.15, 0.15, "#64767a");
    }
    if (p.detail === 3) cub(x + 2, y + 2, Z, 2, 2, 6, "#8e6756");
    for (let xx of [-13, 13]) {
      cub(xx, 12, 0.6, 0.6, 0.6, 3, "#806a50");
      shell(
        ring(3, 2.8, 8).map((q) => [q[0] + xx, q[1] + 12, q[2]]),
        ring(8, 0.2, 8).map((q) => [q[0] + xx, q[1] + 12, q[2]]),
        "#527d53",
      );
    }
  }
  function standard(p) {
    let k = p.category || 0;
    if (k === 0) {
      house(p);
      return;
    }
    if (k === 1) {
      house({ ...p, w: 23, d: 19, floors: 2 });
      cub(-15, -12, 1, 6, 10, 5, walls[p.wall]);
      cub(-15.5, -12.5, 6, 7, 11, 1, roofColors[p.color]);
      cub(9, -15, 0.7, 6, 10, 0.3, "#68b7c9");
      return;
    }
    faces = [];
    let w = p.w,
      d = p.d,
      r = rand(p.id),
      glass = night ? "#eacb8c" : "#608ca3",
      wall = walls[p.wall],
      metal = "#c7d1d2";
    cub(-17, -17, 0, 34, 34, 0.6, "#929f90");
    function block(x, y, z, W, D, H, col) {
      cub(x, y, z, W, D, H, col);
      for (let f = 2; f < H - 1; f += 3.5) {
        for (let j = 1; j < W - 1; j += 3) {
          for (let yy of [y - 0.03, y + D + 0.03])
            face(
              [
                [x + j, yy, z + f],
                [x + j + 1.8, yy, z + f],
                [x + j + 1.8, yy, z + f + 2],
                [x + j, yy, z + f + 2],
              ],
              glass,
            );
        }
        for (let j = 1; j < D - 1; j += 3)
          for (let xx of [x - 0.03, x + W + 0.03])
            face(
              [
                [xx, y + j, z + f],
                [xx, y + j + 1.8, z + f],
                [xx, y + j + 1.8, z + f + 2],
                [xx, y + j, z + f + 2],
              ],
              glass,
            );
      }
    }
    function roof(x, y, z, W, D) {
      cub(x - 0.4, y - 0.4, z, W + 0.8, D + 0.8, 0.7, metal);
    }
    function pillar(x, y, z, h) {
      cub(x, y, z, 1, 1, h, metal);
    }
    if (k === 2) {
      let h = 6 + p.floors * 3;
      block(-w / 2, -d / 2, 1, w, d, h, wall);
      roof(-w / 2, -d / 2, h + 1, w, d);
      cub(-w / 2, -d / 2 - 0.2, 1, w, 0.25, 4, glass);
      cub(-w / 2 - 1, -d / 2 - 3, 5, w + 2, 3, 0.6, roofColors[p.color]);
      cub(-w / 2, -d / 2 - 0.5, 6, w, 0.5, 1.5, roofColors[p.color]);
      for (let j = 0; j < 4; j++)
        pillar(-w / 2 + (j * w) / 3, -d / 2 - 2.7, 1, 4);
    } else if (k === 3 || k === 4) {
      let h = k === 3 ? 14 + p.floors * 5 : 28 + p.floors * 9;
      block(-w / 2, -d / 2, 1, w, d, h * 0.35, wall);
      let W = w * (0.65 + r() * 0.25),
        D = d * 0.8;
      block(
        -W / 2,
        -D / 2,
        1 + h * 0.35,
        W,
        D,
        h * 0.65,
        p.detail % 2 ? "#718f9e" : wall,
      );
      for (let z = 5; z < h; z += 5) roof(-W / 2, -D / 2, z, W, D);
      roof(-W / 2, -D / 2, h + 1, W, D);
      if (k === 4) {
        cub(-W * 0.25, -D * 0.25, h + 1, W * 0.5, D * 0.5, 4, metal);
        tube([0, 0, h + 5], [0, 0, h + 10], 0.25, metal);
      }
    } else if (k === 5) {
      cub(-13, -10, 1, 26, 20, 7, wall);
      for (let j = 0; j < 3; j++) {
        let x = -13 + (j * 26) / 3,
          X = x + 26 / 3;
        face(
          [
            [x, -10, 8],
            [x, 10, 8],
            [X, 10, 12],
            [X, -10, 12],
          ],
          roofColors[p.color],
        );
        face(
          [
            [x, -10, 8],
            [X, -10, 8],
            [X, -10, 12],
          ],
          wall,
        );
        face(
          [
            [x, 10, 8],
            [X, 10, 8],
            [X, 10, 12],
          ],
          wall,
        );
        cub(X - 0.2, -10, 8, 0.2, 20, 4, metal);
      }
      for (let j = 0; j < 3; j++)
        cub(-11 + j * 8, -10.1, 1, 5, 0.2, 5, "#65777d");
      for (let j = 0; j < 2; j++) {
        let start = faces.length;
        cyl(1, 14 + j * 5, 1.6, 1.1, "#a58373", 16);
        for (let f of faces.slice(start))
          f.p = f.p.map((q) => [q[0] + 11 - j * 4, q[1] + 12, q[2]]);
      }
    } else if (k === 6 || k === 8) {
      let h = 8 + p.floors * 2;
      block(-12, -8, 1, 24, 16, h, wall);
      for (let j = 0; j < 6; j++) pillar(-11 + j * 4.2, -11, 1, h);
      cub(-13, -12, h + 1, 26, 25, 1, metal);
      face(
        [
          [-13, -12, h + 2],
          [13, -12, h + 2],
          [0, -12, h + 8],
        ],
        roofColors[p.color],
      );
      face(
        [
          [-13, -12, h + 2],
          [0, -12, h + 8],
          [0, 13, h + 8],
          [-13, 13, h + 2],
        ],
        roofColors[p.color],
      );
      face(
        [
          [13, -12, h + 2],
          [13, 13, h + 2],
          [0, 13, h + 8],
          [0, -12, h + 8],
        ],
        roofColors[p.color],
      );
      face(
        [
          [-13, 13, h + 2],
          [13, 13, h + 2],
          [0, 13, h + 8],
        ],
        wall,
      );
      if (k === 8) {
        for (let x of [-10, 10]) {
          cub(x - 3, 7, 1, 6, 6, h + 5, wall);
          for (let j = 0; j < 4; j++)
            cub(x - 3 + j * 1.6, 7, h + 6, 1, 1, 2, wall);
        }
      } else cub(-4, -13, 0.6, 8, 3, 0.5, metal);
    } else {
      let h = 12 + p.floors * 6;
      for (let j = 0; j < 5; j++) {
        let z = 1 + (j * h) / 5,
          R = 12 - j * 0.9;
        cyl(z, h / 5 - 0.6, R, R * 0.92, j % 2 ? glass : metal, 24);
        cyl(z + h / 5 - 0.6, 0.6, R + 0.5, R + 0.5, metal, 24);
      }
      cyl(h + 1, 5, 7, 1, glass, 24);
      for (let j = 0; j < 8; j++) {
        let a = (j * Math.PI) / 4;
        tube(
          [14 * Math.cos(a), 14 * Math.sin(a), 1],
          [6 * Math.cos(a), 6 * Math.sin(a), h + 4],
          0.4,
          metal,
        );
      }
    }
  }
  function structure(p) {
    let k = p.category || 0,
      v = p.roof;
    if (!k || v === 0) {
      standard(p);
      return;
    }
    if (k === 1) {
      house({
        ...p,
        w: 18 + (v % 3) * 3,
        d: 16 + (v % 2) * 4,
        floors: 1 + (v % 3),
      });
      if (v % 2) cub(-15, -13, 1, 8, 11, 5, walls[p.wall]);
      if (v % 3 === 0) {
        cub(-13, -15, 0.6, 26, 5, 0.4, "#68b7c9");
        for (let x of [-12, 12]) cub(x, -10, 1, 1, 1, 6, "#d8d5c9");
      }
      return;
    }
    faces = [];
    let wall = walls[p.wall],
      roof = roofColors[p.color],
      glass = night ? "#f3d398" : "#608da5",
      metal = "#c4d0d1";
    cub(-17, -17, 0, 34, 34, 0.6, "#94a18e");
    function block(x, y, z, w, d, h, col = wall) {
      cub(x, y, z, w, d, h, col);
      for (let f = 2; f < h - 1; f += 4) {
        for (let j = 1; j < w - 2; j += 3)
          for (let yy of [y - 0.04, y + d + 0.04])
            face(
              [
                [x + j, yy, z + f],
                [x + j + 1.8, yy, z + f],
                [x + j + 1.8, yy, z + f + 2],
                [x + j, yy, z + f + 2],
              ],
              glass,
            );
        for (let j = 1; j < d - 2; j += 3)
          for (let xx of [x - 0.04, x + w + 0.04])
            face(
              [
                [xx, y + j, z + f],
                [xx, y + j + 1.8, z + f],
                [xx, y + j + 1.8, z + f + 2],
                [xx, y + j, z + f + 2],
              ],
              glass,
            );
      }
      cub(x - 0.3, y - 0.3, z + h, w + 0.6, d + 0.6, 0.6, metal);
    }
    function round(x, y, z, h, r1, r2, col, n = 24) {
      let a = faces.length;
      cyl(z, h, r1, r2, col, n);
      for (let i = a; i < faces.length; i++)
        faces[i].p = faces[i].p.map((q) => [q[0] + x, q[1] + y, q[2]]);
    }
    function dome(x, y, z, R) {
      for (let j = 0; j < 8; j++) {
        let a = (j * Math.PI) / 16,
          b = ((j + 1) * Math.PI) / 16;
        round(
          x,
          y,
          z + R * Math.sin(a),
          R * (Math.sin(b) - Math.sin(a)),
          R * Math.cos(a),
          Math.max(0.01, R * Math.cos(b)),
          glass,
        );
      }
    }
    function gable(x, y, z, w, d, h) {
      cub(x, y, z, w, d, h, wall);
      let Z = z + h,
        A = [x, y, Z],
        B = [x + w, y, Z],
        C = [x + w, y + d, Z],
        D = [x, y + d, Z],
        E = [x + w / 2, y, Z + 4],
        F = [x + w / 2, y + d, Z + 4];
      face([A, D, F, E], roof);
      face([B, C, F, E], roof);
      face([A, B, E], wall);
      face([D, C, F], wall);
    }
    if (k === 2) {
      if (v === 1) {
        block(-14, -10, 1, 28, 20, 6);
        for (let j = 0; j < 4; j++) cub(-13 + j * 7, -13, 5, 6, 3, 0.6, roof);
      } else if (v === 2) {
        block(-14, -10, 1, 10, 23, 10);
        block(4, -10, 1, 10, 23, 10);
        cub(-4, -10, 8, 8, 23, 2, glass);
      } else if (v === 3) {
        round(0, 0, 1, 8, 13, 13, glass);
        dome(0, 0, 9, 12);
      } else if (v === 4) {
        for (let j = 0; j < 3; j++)
          block(-14 + j * 10, -9, 1, 9, 18, 5 + j * 4);
      } else if (v === 5) {
        gable(-13, -10, 1, 26, 20, 6);
        cub(-13, -13, 5, 26, 3, 0.6, roof);
      } else if (v === 6) {
        block(-14, -12, 1, 28, 24, 5);
        block(-10, -8, 6, 20, 16, 5);
        block(-6, -4, 11, 12, 8, 4);
      } else {
        block(-12, -12, 1, 24, 24, 9);
        dome(0, 0, 10, 8);
      }
    } else if (k === 3 || k === 4) {
      let h = (k === 4 ? 32 : 16) + p.floors * (k === 4 ? 8 : 4);
      if (v === 1) {
        for (let j = 0; j < 4; j++)
          block(
            -12 + j * 2,
            -12 + j * 2,
            1 + (j * h) / 4,
            24 - j * 4,
            24 - j * 4,
            h / 4,
          );
      } else if (v === 2) {
        for (let x of [-8, 8])
          block(x - 5, -6, 1, 10, 12, h * (x < 0 ? 1 : 0.75));
        cub(-8, -3, h * 0.6, 16, 6, 3, glass);
      } else if (v === 3) {
        for (let z = 1; z < h; z += 4) {
          round(0, 0, z, 3.5, 10, 10, glass);
          round(0, 0, z + 3.5, 0.5, 10.5, 10.5, metal);
        }
      } else if (v === 4) {
        block(-13, -8, 1, 26, 16, h * 0.45);
        block(-6, -6, 1 + h * 0.45, 12, 12, h * 0.55);
        tube([0, 0, h + 2], [0, 0, h + 9], 0.4, metal);
      } else if (v === 5) {
        block(-10, -10, 1, 20, 20, h, glass);
        for (let x of [-10, 10])
          for (let z = 1; z < h - 5; z += 10) {
            tube([x, -10, z], [x, 10, z + 10], 0.35, metal);
            tube([x, 10, z], [x, -10, z + 10], 0.35, metal);
          }
      } else if (v === 6) {
        for (let j = 0; j < 5; j++)
          round(
            0,
            0,
            1 + (j * h) / 5,
            h / 5,
            12 - j * 1.5,
            10.5 - j * 1.5,
            j % 2 ? glass : metal,
            8,
          );
      } else {
        block(-12, -12, 1, 24, 24, h * 0.22);
        block(-10, -4, 1 + h * 0.22, 20, 8, h * 0.78);
        block(-4, -10, 1 + h * 0.22, 8, 20, h * 0.65);
      }
    } else if (k === 5) {
      if (v === 1 || v === 2) {
        for (let x of [-9, 0, 9]) {
          round(x, 5, 1, 12 + v * 3, 3.5, 3.5, metal);
          round(x, 5, 13 + v * 3, 2, 3.5, 0.5, metal);
        }
        gable(-14, -12, 1, 28, 10, 5);
      } else if (v === 3) {
        for (let x of [-8, 8]) {
          round(x, 3, 1, 6, 6, 4, metal);
          round(x, 3, 7, 9, 4, 5, metal);
        }
        block(-13, -12, 1, 26, 8, 5);
      } else if (v === 4) {
        for (let j = 0; j < 3; j++) gable(-14 + j * 9, -11, 1, 8, 22, 6);
      } else if (v === 5) {
        block(-14, -12, 1, 28, 24, 5);
        for (let x of [-10, 0, 10]) round(x, 0, 6, 12, 1.5, 1, roof);
      } else if (v === 6) {
        for (let x of [-10, 0, 10]) cub(x - 4, -10, 1, 8, 20, 6, roof);
        cub(-14, -12, 7, 28, 24, 0.8, metal);
      } else {
        round(0, 0, 1, 8, 12, 12, metal);
        round(0, 0, 9, 4, 12, 1, metal);
        block(-14, -14, 1, 8, 8, 5);
      }
    } else if (k === 6 || k === 8) {
      if (v === 1) {
        gable(-12, -9, 1, 24, 18, 8);
        for (let x = -10; x <= 10; x += 4) cub(x, -12, 1, 1, 1, 8, metal);
        cub(-14, -13, 9, 28, 4, 1, roof);
      } else if (v === 2) {
        block(-13, -11, 1, 9, 22, 10);
        block(4, -11, 1, 9, 22, 10);
        block(-4, 3, 1, 8, 8, 10);
      } else if (v === 3) {
        round(0, 0, 1, 8, 12, 12, wall);
        dome(0, 0, 9, 12);
      } else if (v === 4) {
        gable(-9, -12, 1, 18, 24, 9);
        cub(-4, -12, 10, 8, 8, 9, wall);
        round(0, -8, 19, 7, 5, 0.1, roof, 4);
      } else if (v === 5) {
        for (let j = 0; j < 5; j++)
          cub(
            -14 + j * 2,
            -14 + j * 2,
            1 + j * 3,
            28 - j * 4,
            28 - j * 4,
            3,
            wall,
          );
      } else if (v === 6) {
        block(-13, -13, 1, 26, 26, 6);
        for (let x of [-11, 11])
          for (let y of [-11, 11]) {
            round(x, y, 1, 13, 3, 3, wall, 12);
            round(x, y, 14, 4, 3, 0.1, roof, 12);
          }
      } else {
        gable(-13, -8, 1, 26, 16, 7);
        block(-5, -12, 1, 10, 8, 15);
        round(0, -8, 16, 5, 5, 0.1, roof, 8);
      }
    } else {
      let h = 18 + p.floors * 5;
      if (v === 1) {
        dome(0, 0, 1, 14);
        round(0, 0, 1, 2, 15, 15, metal);
      } else if (v === 2) {
        for (let x of [-9, 9]) round(x, 0, 1, h, 5, 2, glass);
        cub(-9, -3, h * 0.7, 18, 6, 3, metal);
      } else if (v === 3) {
        for (let j = 0; j < 4; j++) {
          round(0, 0, 1 + j * 6, 4, 12 - j, 12 - j, glass);
          round(0, 0, 5 + j * 6, 1, 14 - j, 14 - j, metal);
        }
      } else if (v === 4) {
        round(0, 0, 1, h, 3, 3, metal);
        round(0, 0, h, 4, 14, 12, glass);
        dome(0, 0, h + 4, 10);
      } else if (v === 5) {
        round(0, 0, 1, h, 13, 1, glass, 6);
        for (let j = 0; j < 6; j++) {
          let a = (j * Math.PI) / 3;
          tube([13 * Math.cos(a), 13 * Math.sin(a), 1], [0, 0, h], 0.4, metal);
        }
      } else if (v === 6) {
        for (let j = 0; j < 3; j++) {
          let a = (j * 2 * Math.PI) / 3;
          round(9 * Math.cos(a), 9 * Math.sin(a), 1, 10 + j * 5, 5, 4, glass);
          dome(9 * Math.cos(a), 9 * Math.sin(a), 11 + j * 5, 4);
        }
      } else {
        block(-12, -12, 1, 24, 24, 4, metal);
        for (let j = 0; j < 3; j++)
          round(0, 0, 5 + j * 8, 7, 5 + j * 2, 7 + j * 2, glass);
      }
    }
  }
  function build(p) {
    structure(p);
    let k = p.category || 0;
    if (!k) return;
    let rng = rand(p.id ^ 0x913b),
      metal = "#aebfc2",
      dark = "#52646a",
      glass = night ? "#ffe1a3" : "#709aaa";
    let original = faces.slice();
    let maxZ = Math.max(...original.flatMap((f) => f.p.map((q) => q[2])));
    function ringAt(x, y, z, r, h, col) {
      let start = faces.length;
      cyl(z, h, r, r, col, 12);
      for (let f of faces.slice(start))
        f.p = f.p.map((q) => [q[0] + x, q[1] + y, q[2]]);
    }
    function tree(x, y) {
      cub(x - 0.25, y - 0.25, 0.6, 0.5, 0.5, 2.5, "#82694e");
      let start = faces.length;
      cyl(2, 3, 1.7, 0.3, "#547b54", 9);
      for (let f of faces.slice(start))
        f.p = f.p.map((q) => [q[0] + x, q[1] + y, q[2]]);
    }
    function occupied(x, y, z) {
      return original.some((f) => {
        let xs = f.p.map((q) => q[0]),
          ys = f.p.map((q) => q[1]),
          zs = f.p.map((q) => q[2]);
        return (
          x >= Math.min(...xs) - 0.2 &&
          x <= Math.max(...xs) + 0.2 &&
          y >= Math.min(...ys) - 0.2 &&
          y <= Math.max(...ys) + 0.2 &&
          z >= Math.min(...zs) - 0.2 &&
          z <= Math.max(...zs) + 0.2
        );
      });
    }
    cub(-16, -16, 0.61, 32, 2, 0.09, "#c5c5b8");
    cub(-16, -14, 0.61, 2, 28, 0.09, "#bfc2b7");
    for (let x of [-15, 15]) {
      if (k !== 5) tree(x, 14);
      else {
        cub(x - 1, 12, 0.6, 2, 3, 2, dark);
        cub(x - 1, 12, 2.6, 2, 3, 0.2, metal);
      }
    }
    for (let x of [-12, 0, 12]) {
      cub(x, -15, 0.7, 0.18, 0.18, 3, dark);
      cub(x - 0.4, -15.3, 3.7, 0.8, 0.6, 0.25, glass);
    }
    if (k === 2 || k === 3 || k === 4 || k === 6) {
      for (let x of [-9, -5, 5, 9]) {
        cub(x, -13, 0.7, 2.3, 3, 0.12, "#a5aaa4");
        cub(x, -13, 0.83, 0.12, 3, 0.03, "#e5e4d9");
      }
      if (k === 2) {
        for (let x of [-10, 0, 10]) {
          cub(x, -14, 0.8, 2, 0.3, 2.4, dark);
          cub(
            x + 0.1,
            -14.2,
            1.1,
            1.8,
            0.2,
            1.8,
            roofColors[(p.color + 1) % 5],
          );
        }
      }
    }
    if (k === 5) {
      for (let x of [-13, 13]) {
        for (let j = 0; j < 3; j++) ringAt(x, 9 + j * 2, 0.7, 0.8, 2.3, metal);
        tube([x, 9, 3], [x, 13, 3], 0.22, dark);
      }
      for (let j = 0; j < 3; j++)
        cub(-8 + j * 6, -15, 0.7, 4, 2, 1.5, roofColors[(p.color + j) % 5]);
    }
    if (k === 7) {
      for (let j = 0; j < 8; j++) {
        let a = (j * Math.PI) / 4;
        ringAt(15 * Math.cos(a), 15 * Math.sin(a), 0.7, 0.6, 1.4, glass);
      }
    }
    if (k === 8) {
      for (let x of [-13, 13]) {
        cub(x - 1, -13, 0.7, 2, 2, 0.5, metal);
        cub(x - 0.4, -12.4, 1.2, 0.8, 0.8, 2.6, wallColor());
        ringAt(x, -12, 3.8, 0.6, 0.4, metal);
      }
    }
    function wallColor() {
      return walls[p.wall];
    } // add trim to actual vertical facade polygons, never floating on guessed bounding boxes
    for (let f of original) {
      if (f.p.length !== 4) continue;
      let zs = f.p.map((q) => q[2]),
        lo = Math.min(...zs),
        hi = Math.max(...zs);
      if (hi - lo < 5 || lo < 0.9) continue;
      let xs = f.p.map((q) => q[0]),
        ys = f.p.map((q) => q[1]),
        dx = Math.max(...xs) - Math.min(...xs),
        dy = Math.max(...ys) - Math.min(...ys);
      if (Math.max(dx, dy) < 5 || Math.min(dx, dy) > 0.001) continue;
      let center = f.p.reduce(
          (a, q) => a.map((v, i) => v + q[i] / 4),
          [0, 0, 0],
        ),
        offset = (dx < 0.001 ? center[0] : center[1]) >= 0 ? 0.065 : -0.065;
      let along = dx < 0.001 ? dy : dx;
      for (let z = lo + 3.8; z < hi - 0.5; z += 4) {
        if (dx < 0.001)
          cub(
            center[0] + offset - 0.06,
            Math.min(...ys),
            z,
            0.12,
            along,
            0.16,
            metal,
          );
        else
          cub(
            Math.min(...xs),
            center[1] + offset - 0.06,
            z,
            along,
            0.12,
            0.16,
            metal,
          );
      }
      if (k === 3 || k === 4 || k === 6 || k === 8) {
        let n = Math.max(2, Math.floor(along / 5));
        for (let j = 0; j <= n; j++) {
          let t = j / n;
          if (dx < 0.001)
            cub(
              center[0] + offset - 0.09,
              Math.min(...ys) + along * t - 0.09,
              lo,
              0.18,
              0.18,
              hi - lo,
              metal,
            );
          else
            cub(
              Math.min(...xs) + along * t - 0.09,
              center[1] + offset - 0.09,
              lo,
              0.18,
              0.18,
              hi - lo,
              metal,
            );
        }
      }
    }
  }

  function valid(p) {
    return (
      !!p &&
      [
        "id",
        "category",
        "roof",
        "wall",
        "color",
        "floors",
        "detail",
        "window",
      ].every(
        (k, i) =>
          Number.isInteger(p[k]) &&
          p[k] >= 0 &&
          p[k] < [4294967296, 9, 8, 6, 5, 4, 4, 3][i],
      ) &&
      p.floors > 0 &&
      [p.w, p.d].every((x) => Number.isFinite(x) && x >= 8 && x <= 32)
    );
  }
  function mesh(p, dark = false, stage = 3) {
    if (!valid(p)) throw Error("建築レシピの値が範囲外です");
    night = dark;
    faces = [];
    build(p);
    if (!p.category) {
      const y = p.d / 2,
        trim = "#f0dfbe",
        steel = "#384b52";
      cub(-1.7, y, 1, 3.4, 0.32, 4.35, steel);
      cub(-1.35, y + 0.33, 1.1, 2.7, 0.15, 4, "#995934");
      cub(0.68, y + 0.48, 2.5, 0.21, 0.14, 0.7, trim);
      cub(-2.5, y, 5.45, 5, 2.25, 0.33, steel);
      cub(-1.85, y, 0.62, 3.7, 17 - y, 0.32, "#d8cab1");
      for (const sign of [-1, 1]) {
        cub(sign * 2.18 - 0.1, y + 1.75, 0.89, 0.2, 0.2, 4.6, trim);
        cub(sign * 8 - 4, 15, 0.6, 8, 1.25, 1.6, "#59785b");
        for (let floor = 0; floor < p.floors; floor++) {
          const z = 3 + 6 * floor;
          cub((sign * p.w) / 2 - 0.13, -y, z - 0.3, 0.26, p.d, 0.28, trim);
          for (let j = 0; j < 2; j++)
            cub(
              (sign * p.w) / 2 - 0.14,
              2.25 - y + (j * (p.d - 2)) / 2,
              z,
              0.28,
              0.18,
              2.5,
              steel,
            );
        }
      }
    }
    if (stage === 3) return faces;
    let top = 0;
    for (let f of faces) for (let v of f.p) top = Math.max(top, v[2]);
    faces = faces.filter((f) => f.p.every((v) => v[2] <= 0.61));
    cub(-11, -10, 0.61, 22, 20, 0.55, "#a7aaa5");
    if (stage > 0) {
      let h = ((top - 1) * stage) / 2;
      for (let x of [-10, 0, 10])
        for (let y of [-9, 9])
          cub(x - 0.24, y - 0.24, 1, 0.48, 0.48, h, "#a76541");
      for (let z = 4; z < h + 1; z += 5)
        cub(-10.5, -9.5, z, 21, 19, 0.35, "#c8cbbe");
      if (stage === 2)
        for (let x of [-10, 10])
          cub(x - 0.12, -9, 1, 0.24, 18, h * 0.76, "#728e97");
    }
    return faces;
  }
  return { mesh, valid, recipe, roofs };
})();
