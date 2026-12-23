// A small software renderer for closed tubular surfaces. x right, y down, z toward the viewer.
const PI = Math.PI,
  TAU = 2 * PI;
const { sin, cos, hypot } = Math;
const rings = 168,
  sides = 32;

function path(index, t) {
  if (index === 0) return [sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -1.02 * sin(3 * t)];
  if (index === 1) return [2.4 * cos(t), 2.4 * sin(t), 0.4 * sin(2 * t)];
  const r = 1.97 + 0.48 * cos(5 * t);
  return [r * cos(t), r * sin(t), 0.85 * sin(5 * t)];
}
const unit = ([x, y, z]) => {
  const d = hypot(x, y, z);
  return [x / d, y / d, z / d];
};
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const tangent = (a, b) => unit(a.map((v, i) => v - b[i]));
function model(index) {
  const data = [];
  for (let i = 0; i <= rings; i++) {
    const t = (TAU * i) / rings,
      center = path(index, t);
    const along = tangent(path(index, t + 0.001), path(index, t - 0.001));
    const side = unit(cross(along, [0, 0, 1])),
      up = cross(side, along);
    const twist = index === 1 ? t * 0.5 + 0.55 : 0;
    const a = index === 1 ? 1.17 : index === 2 ? 0.56 : 0.74,
      b = index === 1 ? 0.36 : a;
    const u = side.map((v, i) => cos(twist) * v + sin(twist) * up[i]);
    const v = up.map((x, i) => cos(twist) * x - sin(twist) * side[i]);
    for (let j = 0; j <= sides; j++) {
      const phi = (TAU * j) / sides;
      const point = center.map((n, k) => n + a * cos(phi) * u[k] + b * sin(phi) * v[k]);
      const normal = unit(u.map((n, k) => (n * cos(phi)) / a + (v[k] * sin(phi)) / b));
      data.push(...point, ...normal);
    }
  }
  const bound = [3.85, 3.72, 3.16][index];
  return { xyz: new Float32Array(data), bound };
}
// Thresholds are derived from cell coordinates. The grid stays still while lighting moves.
function rank(x, y) {
  const pair = (a, b) => (a ^ b) * 2 + b;
  return (4 * pair(x & 1, y & 1) + pair((x >> 1) & 1, (y >> 1) & 1) + 0.5) / 16;
}
function renderer(canvas, size) {
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const image = ctx.createImageData(size, size);
  const zBuffer = new Float32Array(size * size),
    shade = new Float32Array(size * size);
  const vertices = new Float32Array((rings + 1) * (sides + 1) * 4);
  const thresholds = new Float32Array(size * size);
  for (let i = 0; i < thresholds.length; i++) thresholds[i] = rank(i % size, Math.floor(i / size));
  // Interpolate depth and brightness at each visible sample.
  function triangle(i, j, k) {
    const x = vertices[i],
      y = vertices[i + 1],
      z = vertices[i + 2],
      s = vertices[i + 3];
    const u = vertices[j] - x,
      v = vertices[j + 1] - y,
      w = vertices[k] - x,
      h = vertices[k + 1] - y;
    const det = u * h - v * w;
    if (det <= 0.0001) return;
    const l = Math.max(0, Math.ceil(x + Math.min(0, u, w)));
    const r = Math.min(size - 1, Math.floor(x + Math.max(0, u, w)));
    const top = Math.max(0, Math.ceil(y + Math.min(0, v, h)));
    const bottom = Math.min(size - 1, Math.floor(y + Math.max(0, v, h)));
    const dz1 = (vertices[j + 2] - z) / det,
      dz2 = (vertices[k + 2] - z) / det;
    const ds1 = (vertices[j + 3] - s) / det,
      ds2 = (vertices[k + 3] - s) / det;
    for (let row = top; row <= bottom; row++) {
      let m = (l - x) * h - (row - y) * w,
        n = (row - y) * u - (l - x) * v;
      for (let px = l; px <= r; px++, m += h, n -= v) {
        if (m < 0 || n < 0 || m + n > det) continue;
        const ix = row * size + px,
          depth = z + dz1 * m + dz2 * n;
        if (depth > zBuffer[ix]) {
          zBuffer[ix] = depth;
          shade[ix] = s + m * ds1 + n * ds2;
        }
      }
    }
  }
  return function draw(surface, yaw, pitch, roll, colors, dither) {
    const { xyz, bound } = surface;
    const C = cos(yaw),
      S = sin(yaw),
      c = cos(pitch),
      s = sin(pitch),
      a = cos(roll),
      b = sin(roll);
    const mid = size / 2,
      scale = mid / bound;
    zBuffer.fill(-Infinity);
    for (let i = 0, k = 0; i < xyz.length; i += 6, k += 4) {
      const x = C * xyz[i] + S * xyz[i + 2],
        z = C * xyz[i + 2] - S * xyz[i],
        y = c * xyz[i + 1] - s * z;
      const depth = c * z + s * xyz[i + 1];
      const nx = C * xyz[i + 3] + S * xyz[i + 5],
        nz = C * xyz[i + 5] - S * xyz[i + 3],
        ny = c * xyz[i + 4] - s * nz;
      const X = a * nx - b * ny,
        Y = b * nx + a * ny,
        Z = c * nz + s * xyz[i + 4];
      // A broad key, two strip lights and a rim reflection.
      const key = Math.max(0, -0.38 * X - 0.78 * Y + 0.49 * Z);
      const strip = Math.max(0, 0.66 * X - 0.42 * Y + 0.62 * Z);
      const edge = Math.max(0, 0.27 * X + 0.83 * Y + 0.46 * Z);
      const rim = (1 - Math.abs(Z)) ** 3;
      vertices[k] = (a * x - b * y) * scale + mid;
      vertices[k + 1] = (b * x + a * y) * scale + mid;
      vertices[k + 2] = depth;
      vertices[k + 3] =
        0.15 +
        depth * 0.032 +
        0.63 * key +
        0.24 * key ** 8 +
        0.57 * strip ** 8 +
        0.44 * edge ** 12 +
        0.48 * rim;
    }
    for (let i = 0; i < rings; i++)
      for (let j = 0; j < sides; j++) {
        const l = (i * (sides + 1) + j) * 4,
          r = l + 4,
          down = l + (sides + 1) * 4;
        triangle(l, down, r);
        triangle(r, down, down + 4);
      }
    const out = image.data;
    for (let i = 0, k = 0; i < shade.length; i++, k += 4) {
      if (zBuffer[i] === -Infinity) {
        out[k + 3] = 0;
        continue;
      }
      const v = Math.min(0.9999, Math.max(0, shade[i])) * (colors.length - 1);
      const base = Math.floor(v),
        f = v - base;
      const A = colors[base],
        B = colors[base + 1];
      const t = dither ? Number(f > thresholds[i]) : f;
      out[k] = A[0] + (B[0] - A[0]) * t;
      out[k + 1] = A[1] + (B[1] - A[1]) * t;
      out[k + 2] = A[2] + (B[2] - A[2]) * t;
      out[k + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  };
}
