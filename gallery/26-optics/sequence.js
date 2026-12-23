// All values are sampled from the current scroll position. No previous frame is required.
const chapters = [
  { name: "初见", at: 0, fade: [-1, -0.1, 0.035, 0.119] },
  { name: "机身", at: 0.209, fade: [0.12, 0.18, 0.244, 0.302] },
  { name: "镜组", at: 0.46, fade: [0.313, 0.377, 0.505, 0.568] },
  { name: "光圈", at: 0.669, fade: [0.579, 0.636, 0.721, 0.768] },
  { name: "成像", at: 1, fade: [0.905, 0.963, 1.1, 1.2] },
];
const clamp = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b, x) => a + (b - a) * x;
function ease(a, b, p) {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
}
function frameAt(raw, aspect) {
  const p = clamp(raw);
  // Each row contains relative scroll position, yaw, pitch, roll, vertical span,
  // minimum horizontal span, and the optical center in screen fractions.
  const compact = aspect <= 1 ? 1 : 0;
  const backWidth = compact ? 7.12 : 8.98;
  const macroWidth = compact ? 3.58 : 4.26;
  const macroH = compact ? 4.98 : 3.22;
  const shots = [
    [0, 32, 16, -9, 6.4, 6.35, 0.5, 0.556, 0.5, 0.53],
    [0.038, 37, 17, -8, 6.35, 6.35, 0.5, 0.556, 0.5, 0.53],
    [0.194, 157, 9, 4, 5.91, backWidth, 0.675, 0.511, 0.5, 0.613],
    [0.236, 174, 7, 4, 5.85, backWidth, 0.675, 0.511, 0.5, 0.613],
    [0.357, 290, 9, -4, 6.6, 9.05, 0.477, 0.59, 0.5, 0.57],
    [0.48, 298, 8, -5, 6.85, 10.7, 0.474, 0.598, 0.468, 0.56],
    [0.555, 316, 7, -4, 6.47, 9.52, 0.47, 0.56, 0.5, 0.55],
    [0.662, 370, -5, 7, macroH, macroWidth, 0.203, 0.504, 0.5, 0.692],
    [0.718, 366, -4, 4, macroH - 0.08, macroWidth - 0.04, 0.19, 0.504, 0.5, 0.692],
    [0.797, 360, 0, 0, 2.36, 2.5, 0.5, 0.5, 0.5, 0.5],
    [0.876, 360, 0, 0, 1.08, 1.08, 0.5, 0.5, 0.5, 0.5],
    [0.923, 360, 0, 0, 0.42, 0.42, 0.5, 0.5, 0.5, 0.5],
    [1, 360, 0, 0, 0.42, 0.42, 0.5, 0.5, 0.5, 0.5],
  ];
  const i = shots.findIndex((s, j) => j > 0 && s[0] >= p);
  const prev = shots[i - 1],
    next = shots[i],
    t = ease(prev[0], next[0], p);
  const [, yaw, pitch, roll, v, h, x, y, sx, sy] = prev.map((a, j) => mix(a, next[j], t));
  // The outermost element leads on opening. Reversing p also reverses the order.
  const separation = [0, 1, 2, 3].map(
    (j) =>
      ease(0.349 - 0.012 * j, 0.452 - 0.012 * j, p) *
      (1 - ease(0.509 + 0.011 * j, 0.591 + 0.011 * j, p)),
  );
  const focus = ease(0.526, 0.623, p);
  const caption = chapters.map(({ fade: [a, b, c, d] }) => {
    const enter = ease(a, b, p),
      exit = ease(c, d, p);
    return { opacity: enter * (1 - exit), offset: 24 * (1 - enter) - 18 * exit };
  });
  const index = [0.115, 0.306, 0.564, 0.856].filter((at) => p >= at).length;
  const span = mix(Math.max(v, h / aspect), 0.7 / Math.hypot(aspect, 1), ease(0.876, 0.928, p));
  return {
    p,
    index,
    caption,
    yaw,
    pitch,
    roll,
    span,
    zoom: Math.max(6.4, 6.35 / aspect) / span,
    x: mix(x, sx, compact),
    y: mix(y, sy, compact),
    compact,
    focus,
    separation,
    opening: ease(0.674, 0.839, p),
    reveal: ease(0.836, 0.923, p),
    flood: ease(0.868, 0.971, p),
    shade: ease(0.542, 0.601, p) * (1 - ease(0.749, 0.785, p)) * (1 - compact),
    modelOpacity: 1 - ease(0.92, 0.93, p),
  };
}
