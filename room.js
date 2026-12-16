import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
export function room(canvas, interact) {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-5, 5, 3, -3, 0.1, 60);
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  scene.background = new T.Color(0xffe4cc);
  const sun = new T.DirectionalLight(0xfff2de, 2.05);
  sun.position.set(-4, 8, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -7,
    right: 7,
    top: 7,
    bottom: -7,
    near: 0.1,
    far: 24,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.022;
  sun.shadow.bias = -0.00045;
  sun.shadow.radius = 4;
  scene.add(sun, new T.HemisphereLight(0xfffaff, 0xffdfd3, 1.82));
  const fill = new T.DirectionalLight(0xfff0ff, 0.6);
  fill.position.set(5, 3, 5);
  scene.add(fill);
  const cream = 0xfff4df,
    orange = 0xf59a50,
    dark = 0x412525,
    pink = 0xfd8d91,
    wood = 0xce8958,
    green = 0x73ae79;
  function add(o, x, y, z, p = scene) {
    p.add(o);
    o.position.set(x, y, z);
    return o;
  }
  function group(...args) {
    return add(new T.Group(), ...args);
  }
  const sphere = new T.SphereGeometry(1, 32, 24);
  function mesh(geo, c, x, y, z, p) {
    let o = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({ color: c, roughness: 0.83 }),
    );
    o.castShadow = o.receiveShadow = true;
    return add(o, x, y, z, p);
  }
  function ball(c, x, y, z, a, b = a, d = a, p) {
    let o = mesh(sphere, c, x, y, z, p);
    o.scale.set(a, b, d);
    return o;
  }
  function box(c, x, y, z, w, h, d, r = 0.08, p) {
    return mesh(new RoundedBoxGeometry(w, h, d, 3, r), c, x, y, z, p);
  }
  function pot(c, x, y, z, r, h, p) {
    return mesh(new T.CylinderGeometry(r, r * 0.79, h, 32), c, x, y, z, p);
  }
  function curve(c, pts, r, p) {
    let path = new T.CatmullRomCurve3(pts.map((a) => new T.Vector3(...a)));
    let o = mesh(new T.TubeGeometry(path, 22, r, 10, false), c, 0, 0, 0, p);
    for (const a of [pts[0], pts.at(-1)]) ball(c, ...a, r, r, r, p);
    return o;
  }
  const map = document.createElement("canvas");
  map.width = map.height = 128;
  const ctx = map.getContext("2d"),
    fade = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
  fade.addColorStop(0, "#602b27");
  fade.addColorStop(0.6, "#602b2760");
  fade.addColorStop(1, "#602b2700");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new T.CanvasTexture(map);
  function shadow(x, y, z, w, h, opacity = 0.38) {
    let s = add(
      new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({
          map: tex,
          transparent: true,
          opacity,
          depthWrite: false,
        }),
      ),
      x,
      y,
      z,
    );
    s.rotation.x = -Math.PI / 2;
    return s;
  }
  const wall = box(0xffdfbc, 0, 3.8, -3.7, 20, 8, 0.25);
  for (let j = -3; j < 9; j++)
    for (let i = -2; i < 3; i++) {
      const tile = box(
        [0xeeb888, 0xf7c598, 0xf2bc91, 0xfac899][(i + j + 8) % 4],
        i * 4 + (j % 2) * 2,
        -0.1,
        j * 1.14,
        3.99,
        0.2,
        1.138,
        0.032,
      );
      tile.castShadow = false;
    }
  box(0xffebce, 0, 0.19, -3.42, 18, 0.38, 0.24);
  const win = group(-3.15, 2.68, -3.27);
  box(0xe4a777, 0, 0, 0, 3.68, 3.35, 0.37, 0.22, win);
  box(cream, 0, 0, 0.16, 3.55, 3.24, 0.27, 0.16, win);
  let sky = box(0xa2d9f3, 0, 0, 0.31, 3.15, 2.85, 0.12, 0.12, win);
  sky.material = new T.MeshBasicMaterial({ color: 0xace0ff });
  for (const [x, y] of [
    [-0.8, 0.4],
    [0.93, -0.49],
    [0.58, 1.05],
  ])
    for (let j = -1; j <= 1; j++)
      ball(
        0xffffff,
        x + j * 0.23,
        y - (j ? 0.07 : 0),
        0.39,
        0.29,
        j ? 0.14 : 0.23,
        0.06,
        win,
      );
  box(cream, 0, 0, 0.45, 0.12, 3, 0.15, 0.045, win);
  box(cream, 0, 0, 0.45, 3.25, 0.12, 0.15, 0.045, win);
  box(0xf3b677, 0, -1.65, 0.28, 3.98, 0.21, 1, 0.085, win);
  const curtains = [];
  for (let dir of [-1, 1])
    for (let j = 0; j < 3; j++) {
      let o = box(
        0xffa78e,
        dir * (1.45 + j * 0.22),
        0.05,
        0.62,
        0.39,
        3.4,
        0.36,
        0.19,
        win,
      );
      o.rotation.z = dir * 0.085;
      curtains.push(o);
    }
  function plant(x, y, z, s, c) {
    let p = group(x, y, z);
    p.scale.setScalar(s);
    pot(c, 0, 0.37, 0, 0.46, 0.72, p);
    pot(0x855335, 0, 0.74, 0, 0.396, 0.04, p);
    mesh(
      new T.TorusGeometry(0.435, 0.06, 10, 28),
      c,
      0,
      0.72,
      0,
      p,
    ).rotation.x = Math.PI / 2;
    for (let j = 0; j < 9; j++) {
      let a = j * 2.4,
        h = 1.5 - j * 0.08;
      let l = group(0, 0.74, 0, p);
      l.rotation.y = a;
      l.rotation.z = 0.12 + j * 0.16;
      ball(
        [green, 0x569763, 0x9ac86a][j % 3],
        0,
        h * 0.47,
        0,
        0.23,
        h * 0.56,
        0.135,
        l,
      );
    }
  }

  // floor pot and window plants
  plant(-3.55, 0, -1.46, 1.17, cream);
  shadow(-3.55, 0.009, -1.46, 2, 1.4);
  plant(-2.2, 1.14, -2.71, 0.55, 0xf79a84);
  box(wood, 3.23, 2.71, -3.19, 4.28, 0.17, 0.82);
  for (let i = 0; i < 5; i++) {
    let h = [0.87, 1, 0.69, 0.95, 0.8][i];
    box(
      [0x8bc6c4, cream, 0xff9b84, 0xeeb054, 0xa49fd9][i],
      1.65 + i * 0.29,
      2.8 + h / 2,
      -3.1,
      0.28,
      h,
      0.49,
      0.04,
    ).rotation.z = i === 4 ? -0.14 : 0;
    box(cream, 1.65 + i * 0.29, 3, -2.84, 0.22, 0.06, 0.018);
  }
  plant(3.75, 2.8, -3, 0.66, 0xffcd71);
  const picture = group(0.12, 3.07, -3.31);
  box(wood, 0, 0, 0, 1.62, 1.34, 0.16, 0.11, picture);
  box(cream, 0, 0, 0.1, 1.44, 1.16, 0.12, 0.08, picture);
  ball(0xffb34f, 0.05, 0.08, 0.2, 0.28, 0.28, 0.05, picture);
  for (let j = 0; j < 8; j++)
    ball(
      0xf7ae50,
      0.43 * Math.cos(j * 0.785),
      0.08 + 0.43 * Math.sin(j * 0.785),
      0.2,
      0.04,
      0.08,
      0.04,
      picture,
    ).rotation.z = j * 0.785 + 1.57;
  const seat = group(3.45, 0, -1.18);
  seat.rotation.y = -0.21;
  box(wood, 0, 0.43, 0, 2.64, 0.83, 1.48, 0.18, seat);
  box(0xffbca9, 0, 0.94, 0, 2.73, 0.37, 1.54, 0.17, seat);
  box(0xffcf71, -0.5, 1.49, -0.27, 1.22, 1, 0.52, 0.24, seat).rotation.z = 0.19;
  box(0xffe9ce, 0.55, 1.45, -0.2, 1.16, 0.89, 0.55, 0.24, seat).rotation.z =
    -0.19;
  for (let i = 0; i < 5; i++)
    ball(
      0xffa38e,
      0.55 + 0.19 * Math.cos(i * 1.257),
      1.51 + 0.19 * Math.sin(i * 1.257),
      0.12,
      0.135,
      0.135,
      0.08,
      seat,
    );
  ball(0xffc058, 0.55, 1.51, 0.2, 0.12, 0.12, 0.06, seat);
  shadow(3.4, 0.01, -1.18, 4.3, 3.6);
  const rug = ball(0xe88987, 0, 0.025, 0.64, 3.23, 0.14, 2.85);
  const inner = ball(0xffb1aa, 0, 0.09, 0.64, 3.11, 0.12, 2.68);
  const ring = mesh(
    new T.TorusGeometry(2.92, 0.034, 8, 100),
    0xffe4c8,
    0,
    0.159,
    0.64,
  );
  ring.rotation.x = Math.PI / 2;
  ring.scale.y = 0.85;
  ring.castShadow = false;
  shadow(0, 0.219, 0.53, 4.4, 3.7, 0.65);
  const cat = group(0, 0.22, 0.45);
  const body = ball(orange, 0, 0.82, 0, 0.96, 0.99, 0.78, cat);
  ball(cream, 0, 0.67, 0.37, 0.77, 0.72, 0.53, cat);
  const paws = [];
  for (let d of [-1, 1]) {
    ball(orange, d * 0.72, 0.39, 0, 0.45, 0.42, 0.6, cat);
    ball(cream, d * 0.78, 0.21, 0.36, 0.37, 0.21, 0.43, cat);
    paws.push(ball(cream, d * 0.43, 0.27, 0.71, 0.29, 0.32, 0.32, cat));
  }
  const tail = group(0.69, 0.37, -0.32, cat);
  curve(
    orange,
    [
      [0, 0, 0],
      [0.69, -0.08, 0.04],
      [1.13, 0.15, 0.08],
      [1.35, 0.64, 0.1],
      [1.25, 0.94, 0.14],
    ],
    0.205,
    tail,
  );
  ball(cream, 1.25, 0.94, 0.14, 0.213, 0.23, 0.21, tail);
  const head = group(0, 1.98, 0, cat);
  ball(orange, 0, 0, 0, 1.4, 1.1, 1.06, head);
  const eyes = [],
    smile = [],
    ears = [];
  for (let d of [-1, 1]) {
    const ear = group(d * 0.88, 0.64, 0, head);
    ear.rotation.z = -d * 0.34;
    ears.push(ear);
    const shape = new T.Shape();
    shape.moveTo(-0.5, 0);
    shape.quadraticCurveTo(-0.18, 1.03, 0, 1.03);
    shape.quadraticCurveTo(0.2, 1.03, 0.5, 0);
    shape.closePath();
    const eg = new T.ExtrudeGeometry(shape, {
      depth: 0.18,
      bevelSegments: 7,
      bevelThickness: 0.15,
      bevelSize: 0.1,
    });
    mesh(eg, orange, 0, -0.23, -0.13, ear);
    mesh(eg, 0xffaaa0, 0, 0.04, 0.21, ear).scale.set(0.55, 0.6, 0.42);
    ball(cream, d * 0.3, -0.385, 0.802, 0.61, 0.48, 0.253, head);
    let eye = group(d * 0.58, 0.03, 0.976, head);
    eyes.push(eye);
    ball(dark, 0, 0, 0, 0.117, 0.155, 0.07, eye);
    ball(0xffffff, -0.03, 0.047, 0.062, 0.031, 0.037, 0.024, eye);
    smile.push(
      curve(
        dark,
        [
          [d * 0.47, 0.026, 1.001],
          [d * 0.58, 0.088, 0.998],
          [d * 0.69, 0.025, 0.965],
        ],
        0.029,
        head,
      ),
    );
    ball(
      0xff9790,
      d * 0.89,
      -0.19,
      0.827,
      0.177,
      0.088,
      0.06,
      head,
    ).rotation.y = d * 0.45;
    for (let j = 0; j < 2; j++)
      curve(
        0x955732,
        [
          [d * 0.986, -0.21 - j * 0.14, 0.755],
          [d * 1.44, -0.15 - j * 0.26, 0.71],
        ],
        0.016,
        head,
      );
    curve(
      dark,
      [
        [0, -0.22, 1.083],
        [d * 0.1, -0.29, 1.082],
        [d * 0.19, -0.25, 1.07],
      ],
      0.023,
      head,
    );
  }
  ball(0x984e42, 0, -0.148, 1.084, 0.093, 0.062, 0.052, head);
  for (let j = -1; j <= 1; j++) {
    let stripe = ball(
      0xd87538,
      j * 0.3,
      0.768,
      j ? 0.706 : 0.735,
      0.094,
      j ? 0.238 : 0.31,
      0.048,
      head,
    );
    stripe.rotation.x = -0.73;
    stripe.rotation.z = j * -0.2;
  }
  ball(0xea6460, 0, 0.99, 0.56, 0.77, 0.12, 0.42, cat);
  ball(0xffbf34, 0, 0.91, 0.99, 0.155, 0.16, 0.15, cat);
  const heartShape = new T.Shape();
  heartShape.moveTo(0, -0.25);
  heartShape.bezierCurveTo(-0.54, 0.12, -0.16, 0.36, 0, 0.16);
  heartShape.bezierCurveTo(0.16, 0.36, 0.54, 0.12, 0, -0.25);
  const heart = mesh(
    new T.ExtrudeGeometry(heartShape, {
      depth: 0.065,
      bevelSize: 0.035,
      bevelThickness: 0.07,
      bevelSegments: 6,
    }),
    0xff6079,
    1.68,
    3.36,
    0.63,
  );
  heart.castShadow = false;
  heart.rotation.set(-0.32, 0, -0.24);
  const art = picture.children.slice(2);
  const flower = group(0, 0, 0.18, picture);
  for (let j = 0; j < 6; j++)
    ball(
      0xff998f,
      0.29 * Math.cos((j * Math.PI) / 3),
      0.29 * Math.sin((j * Math.PI) / 3),
      0,
      0.19,
      0.19,
      0.07,
      flower,
    );
  ball(0xffbd43, 0, 0, 0.06, 0.23, 0.23, 0.09, flower);
  const night = group(0, 0, 0.17, picture);
  box(0x8271b8, 0, 0, 0, 1.41, 1.12, 0.045, 0.04, night);
  ball(0xffde86, 0, 0, 0.03, 0.41, 0.41, 0.08, night);
  ball(0x8271b8, 0.14, 0.11, 0.095, 0.33, 0.33, 0.055, night);
  const toy = ball(0x78bed0, -2.2, 0.49, 1.21, 0.33);
  for (let i = 0; i < 3; i++)
    mesh(
      new T.TorusGeometry(0.326, 0.025, 8, 32),
      0xc7f4f2,
      0,
      0,
      0,
      toy,
    ).scale.setScalar(3.04);
  toy.children.forEach((o, i) => o.rotation.set(i * 0.45, 0.7, i * 0.83));
  shadow(-2.2, 0.18, 1.21, 1, 0.76);
  const snack = group(-1, 1, 2);
  ball(0xffbe59, 0, 0, 0, 0.37, 0.2, 0.13, snack);
  ball(0xffa455, -0.33, 0, 0, 0.13, 0.2, 0.075, snack);
  ball(dark, 0.19, 0.044, 0.125, 0.029, 0.029, 0.029, snack);
  const themes = [
    [0xffdfbc, 0xffa78e, 0xe88987, 0xffb1aa],
    [0xd7e8d6, 0x8ac5b1, 0x7cb197, 0xb5dbc2],
    [0xe6dcf5, 0xc2a7ee, 0xb39ddb, 0xd5c1fc],
  ];

  let action = "",
    start = 0,
    last = performance.now(),
    idle = false,
    px = 0,
    py = 0,
    frame = 0,
    shown = true;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    let height = Math.max(6.7, (8.25 * h) / w);
    cam.left = -(cam.right = (height * w) / h / 2);
    cam.bottom = -(cam.top = height / 2);
    cam.position.set(0, 7.65, 16);
    cam.lookAt(0, 1.43, 0);
    cam.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => (shown = e.isIntersecting)).observe(canvas);
  resize();
  let ray = new T.Raycaster();
  canvas.onpointermove = (e) => {
    const r = canvas.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width) * 2 - 1;
    py = 1 - ((e.clientY - r.top) / r.height) * 2;
  };
  canvas.onpointerleave = () => (px = py = 0);
  canvas.onclick = (e) => {
    canvas.onpointermove(e);
    ray.setFromCamera({ x: px, y: py }, cam);
    if (ray.intersectObject(toy).length) interact("play");
    else if (ray.intersectObject(cat).length) interact("pet");
  };
  function draw(now) {
    requestAnimationFrame(draw);
    if (!shown || now - frame < (reduce.matches ? 95 : 31)) return;
    frame = now;
    const t = now / 1000,
      age = (now - start) / 1000;
    const sleep = now - last > 75000;
    if (sleep !== idle) {
      idle = sleep;
      interact(idle ? "sleep" : "awake");
    }
    if (age >= 2.4) action = "";
    const wave =
      action && !reduce.matches ? Math.sin((age * Math.PI) / 2.4) : 0;
    const happy = action === "pet",
      eat = action === "food",
      play = action === "play";
    const breath = reduce.matches ? 0 : Math.sin(t * 2.45) * 0.025;
    body.scale.y = 0.99 + breath;
    cat.position.y =
      0.22 + (play ? wave * Math.abs(Math.sin(age * 6)) * 0.51 : 0);
    head.position.y = 1.98 + breath - (sleep ? 0.44 : eat ? 0.35 * wave : 0);
    head.rotation.x =
      -0.17 +
      (sleep
        ? 0.61
        : eat
          ? wave * (0.4 + 0.13 * Math.sin(age * 12))
          : reduce.matches
            ? 0
            : -py * 0.1);
    head.rotation.z = sleep
      ? -0.15
      : happy
        ? wave * 0.24
        : play
          ? -0.2 * wave
          : 0;
    head.rotation.y = reduce.matches ? 0 : play ? -0.32 * wave : px * 0.23;
    eyes.forEach((o, i) => {
      o.visible = !sleep && !happy && !eat;
      smile[i].visible = !o.visible;
      o.scale.y = !reduce.matches && t % 4.3 < 0.14 ? 0.12 : 1;
      ears[i].rotation.x = wave * Math.sin(t * 12) * 0.14;
      paws[i].position.y = 0.27 + (play && !i ? wave * 0.6 : 0);
    });
    tail.rotation.z = reduce.matches
      ? 0
      : Math.sin(t * (play ? 7 : 2)) * (sleep ? 0.045 : 0.21);
    snack.visible = eat && age < 1.75;
    snack.position.set(-1.6 + wave * 1.6, 1.22 + 0.35 * wave, 1.85);
    toy.position.x = -2.2 + (play ? wave * (2 - 2 * Math.cos(age * 5)) : 0);
    toy.position.y =
      0.49 + (play ? wave * Math.abs(Math.sin(age * 7)) * 0.74 : 0);
    toy.rotation.y = toy.position.x * 3;
    heart.visible = !sleep;
    heart.position.y = 3.37 + (reduce.matches ? 0 : 0.07 * Math.sin(t * 2.8));
    heart.scale.setScalar(0.86 + (happy ? wave * 0.52 : 0));
    renderer.render(scene, cam);
  }
  requestAnimationFrame(draw);
  return {
    act(a) {
      last = start = performance.now();
      action = a;
      idle = false;
    },
    wake() {
      last = performance.now();
    },
    theme(i) {
      art.forEach((o) => (o.visible = i === 0));
      flower.visible = i === 1;
      night.visible = i === 2;
      const [w, c, r, b] = themes[i];
      wall.material.color.set(w);
      curtains.forEach((o) => o.material.color.set(c));
      rug.material.color.set(r);
      inner.material.color.set(b);
    },
  };
}
