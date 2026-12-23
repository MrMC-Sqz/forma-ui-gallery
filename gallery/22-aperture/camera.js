// Local WebGL studio. World units describe a design model, not a physical lens prescription.
function buildCamera(canvas) {
  const T = Studio,
    scene = new T.Scene(),
    eye = new T.PerspectiveCamera(26, 1, 0.05, 80);
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const pm = new T.PMREMGenerator(renderer);
  const room = new T.RoomEnvironment();
  scene.environment = pm.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 1.05;
  pm.dispose();
  room.dispose();
  function put(parent, o, x = 0, y = 0, z = 0) {
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  }
  put(scene, new T.DirectionalLight(0xfffbf7, 2.4), -4, 1.4, 5);
  put(scene, new T.DirectionalLight(0xd6e3ff, 1.48), 4, 3, -3);
  const rig = put(scene, new T.Group()),
    model = put(rig, new T.Group());
  const std = (color, metalness = 0.6, roughness = 0.3, props = {}) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, ...props });
  const light = (color, props = {}) => new T.MeshBasicMaterial({ color, ...props });
  const TAU = 2 * Math.PI;
  const metal = std(0xbfc5ce, 0.81, 0.31),
    rim = std(0xc9cdd3, 0.92, 0.17),
    ink = std(0x17191c, 0.43, 0.28),
    jet = std(0x08090c, 0.12, 0.39),
    rubber = std(0x202125, 0.08, 0.67),
    hue = std(0x68768b, 0.65, 0.43),
    red = std(0xff5319, 0.32, 0.28);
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
    mat.bumpScale = mat === rubber ? 0.003 : 0.00085;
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
  const word = label(model, -1.59, 0.99, 0.649, 1.06, 0.241, "Aperture", "#25272d", 640);
  const one = label(model, 1.84, -1.061, 0.65, 0.56, 0.176, "ONE", "#45474e");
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
    sky.addColorStop(0, "#3972a1");
    sky.addColorStop(0.45, "#f3cfaa");
    sky.addColorStop(1, "#14213b");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff2c8";
    g.beginPath();
    g.arc(544, 170, 52, 0, TAU);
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
  box(mount, std(0x273e45), 0, 0, 0.189, 0.99, 0.72, 0.008);
  const barrel = gap[0];
  disk(barrel, ink, 0, 0, 0.328, 1.096, 0.315);
  knurl(barrel, rubber, 0, 0, 0.325, 1.096, 0.241, 170);
  ring(barrel, jet, 0, 0, 0.479, 1.085, 0.015);
  ring(barrel, hue, 0, 0, 0.211, 1.09, 0.013);
  const glass = paint(640, 640, (g, w, h) => {
    const grad = g.createRadialGradient(320, 320, 0, 320, 320, 320);
    [
      "#04030b",
      "#070815",
      "#091830",
      "#142a46",
      "#101528",
      "#040612",
      "#091a24",
      "#0b1216",
      "#030407",
    ].forEach((c, i) => grad.addColorStop(i / 8, c));
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    for (const [x, y, r, a, b, c] of [
      [196, 212, 120, 0, TAU, "#3a86d877"],
      [276, 280, 36, 0, TAU, "#9c87ffab"],
      [392, 383, 49, 0, TAU, "#466aff6b"],
      [335, 295, 20, 0, TAU, "#aca0eecc"],
      [320, 320, 295, 3.56, 5.34, "#728cc184"],
      [320, 320, 264, 0.39, 1.271, "#8393ad43"],
      [320, 320, 193, 3.86, 4.66, "#b3d9f566"],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, a, b);
      g.fill();
    }
    g.save();
    g.translate(411, 433);
    g.rotate(-0.57);
    g.fillStyle = "#0d80a965";
    g.beginPath();
    g.ellipse(0, 0, 90, 27, 0, 0, TAU);
    g.fill();
    g.restore();
  });
  function lens(p, z, r, coating = 0xffffff, rotation = 0) {
    disk(p, jet, 0, 0, z, r, 0.074);
    const surface = disk(p, light(coating, { map: glass }), 0, 0, z + 0.039, r * 0.975, 0.006);
    surface.rotateY(rotation);
    ring(p, ink, 0, 0, z + 0.04, r, 0.018);
  }
  lens(barrel, 0.462, 0.925, 0x87c7c5, 0.8);
  lens(gap[1], 0.553, 0.81, 0xd193fd, -1.5);
  ring(gap[1], rim, 0, 0, 0.554, 0.822, 0.015);
  lens(gap[2], 0.647, 0.735, 0xadfcce, 0.45);
  ring(gap[2], hue, 0, 0, 0.65, 0.75, 0.019);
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
  const chars = paint(1024, 1024, (g, w, h) => {
    g.translate(512, 512);
    g.font = "500 39px Arial";
    g.textAlign = "center";
    g.fillStyle = "#dbdcdf";
    for (const [s, side] of [
      ["A P E R T U R E    O P T I C S", 1],
      ["2 8   m m     ƒ   /   2 . 0", -1],
    ]) {
      [...s].forEach((ch, i) => {
        g.save();
        g.rotate((i - (s.length - 1) / 2) * 0.056 * side);
        g.fillText(ch, 0, -side * 423 + 12);
        g.restore();
      });
    }
    for (const x of [-427, 427]) {
      g.beginPath();
      g.arc(x, 0, 8, 0, TAU);
      g.fill();
    }
  });
  layer(bezel, 0, 0, 0.763, 1.99, 1.99, chars);
  lens(bezel, 0.727, 0.516);
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    eye.aspect = w / h;
    eye.position.z = Math.max(9.74, 12.79 / eye.aspect);
    eye.updateProjectionMatrix();
  }
  function draw(angle, tilt, spread, finish) {
    const [body, band] = [
      [0xc5c9d0, 0x777b82],
      [0x92bce5, 0x3a6088],
      [0x343741, 0x171a22],
    ][finish];
    metal.color.setHex(body);
    hue.color.setHex(band);
    for (const o of [word, one]) o.material.opacity = finish === 2 ? 0.32 : 1;
    rig.rotation.set(tilt, angle, spread * 0.09 - 0.031, "XYZ");
    model.position.z = -0.32 - spread * 0.92;
    gap.forEach((a, i) => (a.position.z = spread * [0.44, 1.22, 1.97, 2.86][i]));
    rig.scale.setScalar(1 - 0.15 * spread);
    renderer.render(scene, eye);
  }
  resize();
  return { resize, draw };
}
