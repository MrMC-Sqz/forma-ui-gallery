// Every mark in the panorama is made on an integer pixel grid.
function drawBay(hour) {
  const ctx = document.querySelector(".viewer canvas").getContext("2d");
  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const disc = (x, y, r, c) => {
    for (let j = 0; j <= r; j++) {
      const w = Math.round(Math.sqrt(r * r - j * j));
      rect(x - w, y + j, 2 * w + 1, 1, c);
      rect(x - w, y - j, 2 * w + 1, 1, c);
    }
  };
  let seed = 124;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (n) => Math.floor(random() * n);
  const [sky, sun, shadow, lit, cloud, ridge, hills, rocks, sea, glint, grass] = [
    [
      ["#5154a7", "#8176ca", "#c689d4", "#fc96ad", "#ffba91", "#ffdc9c"],
      "#fff5af",
      "#b877b4",
      "#ffe0a3",
      "#ffb299",
      "#b56896",
      "#735182",
      "#4e426c",
      "#9569a4",
      "#ffbe91",
      "#377068",
    ],
    [
      ["#216fc0", "#308dd5", "#3eaade", "#62c7e7", "#98e5ef", "#bfeff4"],
      "#fffdeb",
      "#8bc8ed",
      "#fffef1",
      "#d3f4f6",
      "#689ec0",
      "#3786a2",
      "#315576",
      "#1285b3",
      "#8ce9e1",
      "#2f8a65",
    ],
    [
      ["#202045", "#272a5c", "#31336e", "#414887", "#5d65a0", "#878cc7"],
      "#ffecca",
      "#40427e",
      "#a09fca",
      "#535992",
      "#494881",
      "#37396e",
      "#2e2a54",
      "#35386a",
      "#a8a1d4",
      "#244357",
    ],
  ][hour];
  const ink = "#232041";
  const gradient = ctx.createLinearGradient(0, 0, 0, 82);
  sky.forEach((color, i) => gradient.addColorStop(i / 5, color));
  rect(0, 0, 240, 84, gradient);
  if (hour === 2) for (let i = 0; i < 72; i++) rect((i * 89) % 240, (i * i * 7) % 65, 1, 1, lit);
  const sunX = [159, 142, 147][hour],
    sunY = [59, 33, 35][hour];
  disc(sunX, sunY, hour === 2 ? 11 : 17, sun);
  if (hour === 2) disc(sunX - 6, sunY - 4, 10, sky[2]);
  for (let i = 0; i < 53; i++) rect(pick(240), 13 + pick(56), 2 + pick(20), 1, cloud);
  // Three layers of offset disks give the clouds a warm, stepped edge.
  function bank(x, y, size) {
    const rolls = Array.from({ length: 7 }, (_, i) => [
      x + i * size,
      y + pick(3),
      size + pick(4) + (i === 3 ? size : 0),
    ]);
    for (let [dx, dy, c] of [
      [0, -2, lit],
      [-1, 0, cloud],
      [-4, 3, shadow],
    ]) {
      for (const [a, b, r] of rolls) disc(a + dx, b + dy, r, c);
    }
    rect(x - size * 2, y + size, size * 10, 2, lit);
  }
  bank(-8, 38, 12);
  bank(81, 47, 4);
  bank(197, 32, 9);
  bank(208, 52, 7);
  bank(-14, 61, 7);
  for (let x = 0; x < 240; x++) {
    const peak = Math.round(Math.max(0, 38 - Math.abs(78 - x) * 0.62)) + pick(2);
    rect(x, 82 - peak, 1, peak, ridge);
    if (peak > 25 + pick(6)) rect(x, 82 - peak, 1, peak - 25 - pick(5), lit);
    const mid = Math.round(10 + 7 * Math.sin(x / 27) + 3 * Math.cos(x / 13) + pick(3));
    rect(x, 84 - mid, 1, mid, hills);
    const front = Math.max(0, Math.floor((Math.abs(x - 120) - 50) * 0.36) + pick(3));
    rect(x, 84 - front, 1, front, rocks);
  }
  rect(0, 84, 240, 49, sea);
  for (let i = 0; i < 400; i++) {
    const x = pick(240),
      y = pick(47);
    rect(
      x,
      y + 84,
      pick(10) + 1,
      1,
      Math.abs(x - sunX) < pick(26) + 6 ? sun : [rocks, shadow, glint][pick(3)],
    );
  }
  for (let i = 0; i < 33; i++) rect(sunX - 21 + pick(29), 84 + pick(37), pick(16) + 1, 1, lit);
  for (let i = 0; i < 6; i++) {
    const x = 111 + pick(31),
      y = 18 + pick(21);
    rect(x, y, 1, 1, ink);
    rect(x + 2, y, 1, 1, ink);
    rect(x + 1, y + 1, 1, 1, ink);
  }
  // Viaduct, three carriages, and overhead lines.
  for (let x = 0; x < 240; x += 27) {
    rect(x, 121, 5, 28, ink);
    rect(x - 2, 122, 9, 4, ink);
    rect(x + 4, 126, 1, 19, rocks);
  }
  rect(0, 118, 240, 5, ink);
  rect(0, 120, 240, 1, rocks);
  for (let x = 76; x <= 197; x += 55) {
    rect(x - 1, 103, 54, 14, ink);
    rect(x + 1, 102, 50, 2, ink);
    rect(x + 1, 104, 50, 11, "#f5e4b2");
    rect(x + 1, 111, 50, 4, "#d74749");
    for (let j = x + 3; j < x + 48; j += 7) {
      rect(j, 106, 5, 5, ink);
      rect(j + 1, 107, 4, 3, hour === 1 ? "#79aacc" : "#ffcd66");
      if (j === x + 10 || j === x + 38) rect(j, 111, 5, 4, "#ae4045");
    }
    rect(x + 1, 116, 50, 2, ink);
  }
  rect(74, 111, 2, 3, sun);
  for (const x of [25, 216]) {
    rect(x, 15, 3, 118, ink);
    rect(x + 2, 16, 1, 83, rocks);
    rect(x - 8, 21, 19, 2, ink);
    rect(x - 6, 28, 15, 2, ink);
    rect(x - 3, 41, 7, 11, ink);
    for (let i = x - 7; i <= x + 11; i += 5) rect(i, 18, 2, 3, ink);
    for (let j = 0; j < 3; j++) rect(x - 1, 86 + j * 5, 5, 2, glint);
  }
  for (let x = 0; x < 240; x++) {
    const f = (x - 25) / 191,
      sag = 4 * f * (1 - f);
    rect(x, 20 + 17 * sag, 1, 1, ink);
    rect(x, 28 + 12 * sag, 1, 1, ink);
    rect(x, 27 + 25 * sag, 1, 1, ink);
  }
  for (let x = 0; x < 240; x++) {
    const y = 133 + Math.floor(6 * Math.sin(x / 23)) - pick(5);
    rect(x, y, 1, 26, ink);
    for (let n = 0; n < 4; n++) {
      rect(x, y + pick(17), pick(5) + 1, 1, grass);
      if (pick(11) === 0) rect(x, y + pick(15), 1, 2, glint);
    }
  }
}
