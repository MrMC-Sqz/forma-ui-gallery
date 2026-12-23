// Local WebGL studio. World units describe a design model, not a physical lens prescription.
function buildCamera(canvas) {
  const T = Studio,
    scene = new T.Scene(),
    eye = new T.PerspectiveCamera(26, 1, 0.05, 80);
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: false,
  });
  canvas.addEventListener("webglcontextlost", () => window.dispatchEvent(new Event("lostmodel")));
  const pm = new T.PMREMGenerator(renderer);
  const room = new T.RoomEnvironment();
  scene.environment = pm.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.5;
  pm.dispose();
  room.dispose();
  function put(parent, o, x = 0, y = 0, z = 0) {
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  }
  const key = put(scene, new T.DirectionalLight(0xe6f1ff, 1.32), -5, 2, 6);
  put(scene, new T.DirectionalLight(0x7792ff, 3.4), -4, 2, -4);
  put(scene, new T.DirectionalLight(0xaec5ff, 1.5), 3, -1, 3);
  put(scene, new T.DirectionalLight(0xd6e3ff, 3.1), 4, 3, -3);
  const rig = put(scene, new T.Group()),
    model = put(rig, new T.Group());
  const std = (color, metalness = 0.6, roughness = 0.3, props = {}) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, ...props });
  const light = (color, props = {}) => new T.MeshBasicMaterial({ color, ...props });
  const TAU = 2 * Math.PI;
  const metal = std(0x8aa5ce, 0.77, 0.29),
    rim = std(0xc9cdd3, 0.92, 0.17),
    ink = std(0x161923, 0.62, 0.25),
    jet = std(0x08090c, 0.12, 0.39),
    rubber = std(0x202125, 0.08, 0.67),
    hue = std(0x68768b, 0.65, 0.43),
    red = std(0xff6722, 0.32, 0.28);
  function paint(w, h, fn) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    fn(c.getContext("2d"), w, h);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }
  const grit = paint(256, 256, (g, w, h) => {
    let seed = 317;
    const a = g.createImageData(w, h);
    for (let i = 0; i < a.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      a.data[i] = a.data[i + 1] = a.data[i + 2] = Math.floor((seed / 2147483647) * 256);
      a.data[i + 3] = 255;
    }
    g.putImageData(a, 0, 0);
  });
  grit.wrapS = grit.wrapT = T.RepeatWrapping;
  grit.repeat.set(5, 3);
  for (const mat of [metal, hue, rubber]) {
    mat.bumpMap = grit;
    mat.bumpScale = mat === rubber ? 0.0024 : 0.00024;
  }
  const mesh = (p, geom, mat, ...xyz) => put(p, new T.Mesh(geom, mat), ...xyz);
  const box = (p, m, x, y, z, w, h, d, r = 0.02) =>
    mesh(p, new T.RoundedBoxGeometry(w, h, d, 5, r), m, x, y, z);
  function disk(p, m, x, y, z, r, d, vertical = false) {
    const a = mesh(p, new T.CylinderGeometry(r, r, d, 128), m, x, y, z);
    if (!vertical) a.rotation.x = Math.PI / 2;
    return a;
  }
  function ring(p, m, x, y, z, r, thick) {
    return mesh(p, new T.TorusGeometry(r, thick, 12, 144), m, x, y, z);
  }
  function layer(p, x, y, z, w, h, map) {
    return mesh(
      p,
      new T.PlaneGeometry(w, h),
      light(0xffffff, { map, transparent: true, depthWrite: false }),
      x,
      y,
      z,
    );
  }
  function label(p, x, y, z, w, h, str, tone = "#272932", weight = 560) {
    return layer(
      p,
      x,
      y,
      z,
      w,
      h,
      paint(Math.round((140 * w) / h), 140, (g, w, h) => {
        g.font = weight + " 108px system-ui";
        g.fillStyle = tone;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(str, w / 2, h / 2, w * 0.98);
      }),
    );
  }
  // Each milled dial is a single draw call for all of its ridges.
  function knurl(p, m, x, y, z, r, depth, n, vertical = false) {
    const step = (TAU * r) / n;
    const inst = put(
      p,
      new T.InstancedMesh(new T.RoundedBoxGeometry(step * 0.52, depth, 0.016, 1, 0.003), m, n),
      x,
      y,
      z,
    );
    const local = new T.Object3D();
    for (let i = 0; i < n; i++) {
      const t = (TAU * i) / n;
      local.position.set(r * Math.sin(t), 0, r * Math.cos(t));
      local.rotation.y = t;
      local.updateMatrix();
      inst.setMatrixAt(i, local.matrix);
    }
    if (!vertical) inst.rotation.x = Math.PI / 2;
  }
  // Unibody, inset rail, flash, optical viewfinder and microphone ports.
  box(model, metal, 0, 0, 0, 4.98, 2.89, 1.27, 0.275);
  label(model, -1.59, 0.99, 0.649, 1.06, 0.241, "Aperture", "#25272d", 640);
  label(model, 1.84, -1.061, 0.65, 0.56, 0.176, "ONE", "#45474e");
  box(model, ink, 1.81, 0.945, 0.638, 0.84, 0.436, 0.068, 0.033);
  box(model, jet, 1.81, 0.945, 0.68, 0.77, 0.363, 0.045, 0.02);
  const pane = paint(260, 120, (g, w, h) => {
    const d = g.createLinearGradient(60, 0, 120, 140);
    ["#191b23", "#484954", "#171728", "#090b14"].forEach((c, i) => d.addColorStop(i / 3, c));
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
  });
  layer(model, 1.81, 0.945, 0.706, 0.693, 0.297, pane);
  disk(model, jet, 1.72, 0.945, 0.708, 0.135, 0.008);
  disk(model, light(0x283555), 1.72, 0.945, 0.715, 0.079, 0.008);
  disk(model, light(0xa2abe2), 1.689, 0.982, 0.72, 0.019, 0.008);
  disk(model, ink, -2.01, 0.414, 0.651, 0.119, 0.045);
  disk(model, light(0xfb672a), -2.01, 0.414, 0.677, 0.066, 0.015);
  for (let i = 0; i < 5; i++) disk(model, jet, -1.702 + i * 0.074, 0.414, 0.646, 0.017, 0.008);
  // Recessed grip with a fine ribbed surface.
  box(model, rubber, -1.924, -0.46, 0.645, 0.488, 1.234, 0.107, 0.052);
  for (let i = 0; i < 13; i++)
    box(model, ink, -2.125 + 0.0335 * i, -0.46, 0.696, 0.019, 1.14, 0.019, 0.009);
  for (const x of [-1.693, -0.8, 1.808]) {
    const r = x < -1 ? 0.323 : x < 0 ? 0.28 : 0.325;
    disk(model, ink, x, 1.444, 0, r + 0.018, 0.04, true);
    disk(model, x < -1 ? ink : metal, x, 1.517, 0, r, 0.115, true);
    knurl(model, x < -1 ? rim : metal, x, 1.517, 0, r, 0.1, 56, true);
    disk(model, x < -1 ? red : rim, x, 1.586, 0, r * 0.886, 0.042, true);
    if (x > 0)
      for (let j = 0; j < 12; j++)
        disk(
          model,
          jet,
          x + Math.sin((j * TAU) / 12) * r * 0.69,
          1.61,
          Math.cos((j * TAU) / 12) * r * 0.69,
          0.012,
          0.006,
          true,
        );
  }
  // Rear screen and controls.
  const back = put(model, new T.Group());
  back.rotation.y = Math.PI;
  box(back, ink, -0.459, 0, 0.643, 3.36, 2.33, 0.09, 0.044);
  const photo = paint(800, 535, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#121332");
    sky.addColorStop(0.45, "#a388a8");
    sky.addColorStop(1, "#14213b");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 800; i++) {
      const v = i / 799;
      const glow = g.createLinearGradient(0, 30, 0, 188);
      glow.addColorStop(0, "#9afbe000");
      glow.addColorStop(1, "#82ffdb88");
      g.fillStyle = glow;
      g.fillRect(i, 22, 1, 135 + 35 * Math.sin(8 * v) + 15 * Math.cos(13 * v));
      g.fillStyle = "#ffffff88";
      g.fillRect(i, (i * i * 13) % 205, 1, 1);
    }
    g.fillStyle = "#fff2e4";
    g.beginPath();
    g.arc(544, 145, 24, 0, TAU);
    g.fill();
    for (let i = 0; i < 8; i++) {
      g.fillStyle = [
        "#ba9791",
        "#bb8b79",
        "#916f73",
        "#695871",
        "#595374",
        "#3c405f",
        "#28354e",
        "#111f32",
      ][i];
      g.beginPath();
      g.moveTo(0, h);
      for (let x = 0; x <= w; x++) {
        let q = x / 128 + i * 8.52;
        g.lineTo(
          x,
          235 +
            i * 40 +
            42 * Math.sin(q) +
            16 * Math.sin(q * 3) +
            4 * Math.cos(q * 9) +
            2 * Math.sin(q * 26),
        );
      }
      g.lineTo(w, h);
      g.fill();
    }
    g.strokeStyle = "#ffffff58";
    for (let j = 1; j < 3; j++) {
      g.beginPath();
      g.moveTo((w * j) / 3, 0);
      g.lineTo((w * j) / 3, h);
      g.moveTo(0, (h * j) / 3);
      g.lineTo(w, (h * j) / 3);
      g.stroke();
    }
    g.font = "500 23px system-ui";
    g.fillStyle = "white";
    g.fillText("A    1/250      F2.0       ISO  100", 26, h - 23);
    g.fillText("RAW     24M", 24, 38);
    g.strokeStyle = "white";
    g.lineWidth = 3;
    g.strokeRect(w / 2 - 28, h / 2 - 22, 56, 44);
    g.strokeRect(w - 74, 21, 46, 21);
    g.fillRect(w - 70, 25, 30, 13);
  });
  layer(back, -0.459, 0, 0.693, 3.18, 2.122, photo);
  for (const y of [-0.88, 0.9])
    for (const x of [1.54, 1.96]) disk(back, rubber, x, y, 0.666, 0.135, 0.1);
  for (const [x, y, s] of [
    [1.54, 0.9, "+"],
    [1.96, 0.9, "−"],
    [1.54, -0.88, "▶"],
    [1.96, -0.88, "☰"],
  ])
    label(back, x, y, 0.721, 0.176, 0.18, s, "#fff");
  disk(back, jet, 1.75, 0, 0.68, 0.424, 0.124);
  knurl(back, ink, 1.75, 0, 0.68, 0.423, 0.11, 80);
  disk(back, rubber, 1.75, 0, 0.753, 0.354, 0.045);
  disk(back, ink, 1.75, 0, 0.795, 0.196, 0.06);
  label(back, 1.75, 0, 0.828, 0.24, 0.136, "OK", "#fff");
  // Concentric barrel pieces share one local optical axis.
  const mount = put(model, new T.Group(), 0.082, -0.026, 0.65);
  const gap = Array.from({ length: 4 }, () => put(mount, new T.Group()));
  const ao = paint(400, 400, (g) => {
    const c = g.createRadialGradient(200, 200, 150, 200, 200, 200);
    c.addColorStop(0, "#0009");
    c.addColorStop(1, "#0000");
    g.fillStyle = c;
    g.fillRect(0, 0, 400, 400);
  });
  layer(model, 0.115, -0.066, 0.644, 2.87, 2.67, ao);
  disk(mount, jet, 0, 0, 0.047, 1.165, 0.084);
  ring(mount, rim, 0, 0, 0.09, 1.139, 0.022);
  disk(mount, ink, 0, 0, 0.123, 1.112, 0.08);
  disk(mount, jet, 0, 0, 0.17, 0.87, 0.03);
  box(mount, ink, 0, 0, 0.191, 1.11, 0.824, 0.016);
  box(mount, std(0x34516d, 0.78, 0.24), 0, 0, 0.206, 0.995, 0.72, 0.009);
  const chip = paint(450, 322, (g) => {
    const c = g.createLinearGradient(0, 10, 375, 335);
    ["#141937", "#315779", "#9f7bf3", "#2d817b", "#243458"].forEach((v, i) =>
      c.addColorStop(i / 4, v),
    );
    g.fillStyle = c;
    g.fillRect(0, 0, 450, 322);
    g.fillStyle = "#00162d6b";
    for (let j = 0; j < 450; j += 5) {
      g.fillRect(j, 0, 1, 322);
      g.fillRect(0, j, 450, 1);
    }
  });
  layer(mount, 0, 0, 0.213, 0.99, 0.714, chip);
  const barrel = gap[0];
  disk(barrel, ink, 0, 0, 0.328, 1.096, 0.315);
  knurl(barrel, rubber, 0, 0, 0.325, 1.096, 0.241, 170);
  ring(barrel, jet, 0, 0, 0.479, 1.085, 0.015);
  ring(barrel, hue, 0, 0, 0.211, 1.09, 0.013);
  // Coated elements: a shallow curved surface catches the moving studio lights.
  function lens(p, z, r, color) {
    ring(p, ink, 0, 0, z, r, 0.032);
    ring(p, rim, 0, 0, z + 0.017, r - 0.014, 0.009);
    const lens = mesh(
      p,
      new T.SphereGeometry(r - 0.022, 88, 40),
      std(color, 0.57, 0.135, { transparent: true, opacity: 0.72, depthWrite: false }),
      0,
      0,
      z,
    );
    lens.scale.z = 0.088;
    for (let i = 0; i < 3; i++) ring(p, jet, 0, 0, z - 0.016 - i * 0.011, r + 0.01, 0.007);
  }
  lens(barrel, 0.44, 0.947, 0x447394);
  lens(gap[1], 0.549, 0.84, 0x5861bc);
  lens(gap[2], 0.643, 0.766, 0x397d90);
  for (const [i, r] of [
    [1, 0.89],
    [2, 0.813],
  ]) {
    ring(gap[i], ink, 0, 0, 0.47 + i * 0.094, r, 0.025);
    ring(gap[i], rim, 0, 0, 0.474 + i * 0.094, r + 0.013, 0.007);
  }
  const bezel = gap[3];
  disk(bezel, ink, 0, 0, 0.608, 1.073, 0.263);
  for (const [r, z, t, m] of [
    [1.055, 0.742, 0.019, jet],
    [1.027, 0.743, 0.012, rim],
    [0.998, 0.744, 0.013, jet],
    [0.75, 0.747, 0.019, rubber],
    [0.695, 0.75, 0.018, jet],
    [0.665, 0.75, 0.01, ink],
    [0.63, 0.75, 0.012, jet],
    [0.596, 0.75, 0.01, ink],
    [0.569, 0.75, 0.008, jet],
    [0.533, 0.75, 0.01, ink],
  ]) {
    ring(bezel, m, 0, 0, z, r, t);
  }
  const chars = paint(1536, 1536, (g, w, h) => {
    g.translate(768, 768);
    g.font = "500 56px system-ui";
    g.textAlign = "center";
    g.fillStyle = "#d4dbea";
    for (const [s, side] of [
      ["A P E R T U R E    O P T I C S", 1],
      ["2 8    m m     ƒ   /   2 . 0", -1],
    ]) {
      [...s].forEach((ch, i) => {
        g.save();
        g.rotate((i - (s.length - 1) / 2) * 0.056 * side);
        g.fillText(ch, 0, -side * 635 + 16);
        g.restore();
      });
    }
    for (const x of [-640, 640]) {
      g.beginPath();
      g.arc(x, 0, 10, 0, TAU);
      g.fill();
    }
  });
  layer(bezel, 0, 0, 0.767, 1.99, 1.99, chars);
  // The aperture silhouette is an annulus, with individual blade edges painted in local space.
  const optics = paint(1024, 1024, (g, w, h) => {
    const grad = g.createRadialGradient(512, 512, 0, 512, 512, 512);
    [
      "#02020b",
      "#080716",
      "#161d39",
      "#0f284b",
      "#171532",
      "#040614",
      "#183255",
      "#090b19",
      "#040610",
    ].forEach((c, i) => grad.addColorStop(i / 8, c));
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    g.translate(512, 512);
    for (let i = 0; i < 10; i++) {
      g.rotate(TAU / 10);
      const blade = g.createLinearGradient(-60, -250, 180, -455);
      blade.addColorStop(0, "#080b18");
      blade.addColorStop(1, "#222d43");
      g.fillStyle = blade;
      g.beginPath();
      g.moveTo(-98, -300);
      g.quadraticCurveTo(11, -320, 340, -380);
      g.arc(0, 0, 510, -0.84, -1.47, true);
      g.lineTo(-98, -300);
      g.fill();
      g.strokeStyle = "#96a1c74a";
      g.lineWidth = 2;
      g.stroke();
    }
  });
  const blades = disk(bezel, light(0xffffff, { map: optics }), 0, 0, 0.767, 0.524, 0.014);
  const pupil = disk(bezel, light(0x03050b), 0, 0, 0.782, 0.36, 0.006);
  const reflection = paint(1024, 1024, (g, w, h) => {
    g.translate(512, 512);
    g.globalCompositeOperation = "lighter";
    for (const [x, y, r, tone] of [
      [-195, -180, 216, "#2831a0"],
      [109, 129, 172, "#47189c"],
      [33, -70, 145, "#185ea8"],
      [-107, -37, 61, "#432bba"],
      [78, 91, 28, "#338cbe"],
    ]) {
      const glow = g.createRadialGradient(x, y, 0, x, y, r);
      glow.addColorStop(0, tone + "a1");
      glow.addColorStop(0.72, tone + "74");
      glow.addColorStop(1, tone + "00");
      g.fillStyle = glow;
      g.fillRect(-512, -512, w, h);
    }
    for (const [r, a, b, c] of [
      [479, 3.52, 5.15, "#667bd588"],
      [439, 0.27, 1.55, "#2e53a875"],
      [347, 3.61, 4.84, "#b3def46b"],
      [245, 0.4, 1.1, "#84faff60"],
      [157, 3.9, 4.71, "#92c8ff9e"],
    ]) {
      g.beginPath();
      g.arc(0, 0, r, a, b);
      g.fillStyle = c;
      g.fill();
    }
  });
  const coat = disk(
    bezel,
    light(0xffffff, { map: reflection, transparent: true, depthWrite: false }),
    0,
    0,
    0.809,
    0.521,
    0.004,
  );
  const shine = mesh(
    bezel,
    new T.SphereGeometry(0.511, 72, 40),
    std(0x334781, 0.8, 0.12, { opacity: 0.34, transparent: true, depthWrite: false }),
    0,
    0,
    0.806,
  );
  shine.scale.z = 0.15;
  ring(bezel, ink, 0, 0, 0.786, 0.533, 0.019);
  const highlights = [];
  function polish(group, z, r, phase) {
    const sheen = paint(768, 768, (g, w, h) => {
      g.translate(w / 2, h / 2);
      const color = g.createRadialGradient(-60, -150, 16, 0, 0, 380);
      ["#738bb05f", "#17315b2a", "#3c5ecc2c", "#0d38694e", "#070b2a12", "#a0c6ff74"].forEach(
        (c, i) => color.addColorStop(i / 5, c),
      );
      g.fillStyle = color;
      g.beginPath();
      g.arc(0, 0, 380, 0, TAU);
      g.fill();
      for (const [rad, start, arc, hex] of [
        [367, 3.29, 1.98, "#bdd7ff9e"],
        [343, 3.8, 1.11, "#eafdffb7"],
        [346, 0.2, 1.8, "#98f4fe84"],
        [252, 3.67, 1.32, "#859aff7e"],
        [157, 0.26, 1.23, "#e4caff88"],
      ]) {
        const c = g.createLinearGradient(0, -385, 0, 385);
        c.addColorStop(0, hex);
        c.addColorStop(0.56, "#82dfff00");
        c.addColorStop(1, hex);
        g.beginPath();
        g.arc(0, 0, rad, start, start + arc);
        g.fillStyle = c;
        g.fill();
      }
    });
    const cap = layer(group, 0, 0, z + 0.095, r * 1.96, r * 1.96, sheen);
    highlights.push({ cap, phase });
  }
  polish(barrel, 0.44, 0.947, 1.5);
  polish(gap[1], 0.549, 0.84, 0.58);
  polish(gap[2], 0.643, 0.766, -0.68);
  const dims = [0.78, 2.23, 3.63, 5.22];
  let width, height;
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(3100000 / (width * height))));
    renderer.setSize(width, height, false);
    eye.position.z = 14;
  }
  function draw(s) {
    const rad = Math.PI / 180;
    rig.rotation.set(s.pitch * rad, s.yaw * rad, s.roll * rad, "XYZ");
    const distance = s.separation.reduce((sum, v, i) => sum + v * dims[i], 0);
    model.position.set(
      -0.082 * s.focus,
      0.026 * s.focus,
      -0.34 - (0.97 * distance) / 4 - s.focus * 1.118,
    );
    gap.forEach((a, i) => (a.position.z = s.separation[i] * dims[i]));
    for (const { cap, phase } of highlights) {
      cap.rotation.z = phase + 0.026 * (s.yaw - 290);
      cap.material.opacity = clamp(s.separation[2] * 3);
    }
    coat.rotation.y = 0.05 * Math.sin(s.yaw * rad) - s.opening * 0.18;
    coat.material.opacity = 1 - s.reveal;
    blades.rotation.y = s.opening * 0.235;
    pupil.scale.setScalar(0.39 + s.opening * 0.87);
    key.position.x = -5 + 3 * Math.sin(s.yaw * rad);
    eye.zoom = (2 * eye.position.z * Math.tan((eye.fov * rad) / 2)) / s.span;
    // Move the framing window, without changing the perspective on the model.
    eye.setViewOffset(width, height, (0.5 - s.x) * width, (0.5 - s.y) * height, width, height);
    renderer.render(scene, eye);
  }
  resize();
  return { resize, draw };
}
