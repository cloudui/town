// Frost along the edges of the glass, with flakes falling behind the frames.
import { mk, R, rng } from "../pixel.js";
import { wash } from "../office/furniture.js";

function ice(c, p, left, right, top, bottom) {
  const { snow, frost } = p.winter;
  const r = rng(left * 29 + top);
  for (const x of [left, right]) {
    const dx = x === left ? 1 : -1;
    for (const y of [top, bottom]) {
      const dy = y === top ? 1 : -1;
      for (let j = 0; j < 10; j++) {
        const w = Math.max(0, Math.floor(6 - Math.sqrt(j) * 2 + r() * 2));
        for (let i = 0; i < w; i++) {
          R(c, x + i * dx, y + j * dy, 1, 1, r() < 0.35 ? frost : snow[2] + "a8");
        }
        if (r() < 0.35) R(c, x + (w + 1) * dx, y + j * dy, 1, 1, snow[3]);
      }
    }
  }
}

function ledge(c, p, left, right, y) {
  const { snow, frost } = p.winter;
  for (let x = left; x <= right; x++) {
    const h = 3 + Math.round(Math.sin(x / 3) + Math.cos(x / 6));
    R(c, x, y - h, 1, h, snow[2]);
    R(c, x, y - h, 1, Math.min(h, 2), frost);
  }
}

export function officeFrost(c, p, base) {
  for (const x of [22, 48]) {
    ice(c, p, x, x + 21, 49, 80);
    ice(c, p, x, x + 21, 85, base - 5);
    ice(c, p, x, x + 21, base, base + 24);
  }
  ledge(c, p, 22, 70, base + 25);
}

export function libraryFrost(c, p) {
  for (const x of [199, 221, 243, 265]) ice(c, p, x, x + 17, 98, 129);
  ice(c, p, 199, 281, 60, 80);
  ledge(c, p, 197, 283, 130);
}

function flurry(seed, count) {
  const r = rng(seed);
  return Array.from({ length: count }, () => ({
    x: r(), y: r(), speed: 0.008 + r() * 0.011,
  }));
}

function flake(c, p, x, y, i) {
  const color = i % 3 ? p.winter.frost : p.winter.snow[3];
  if (i % 11 === 0) {
    R(c, x - 1, y, 3, 1, color);
    R(c, x, y - 1, 1, 3, color);
  } else {
    R(c, x, y, i % 4 ? 1 : 2, 1, color);
  }
}

// The mall has a separate sky layer so the falling snow can pass behind
// the curved ribs, frost and hanging sign without tracing each one again.
export function snowyDome(c, p, w, arch, crossbar) {
  const sky = mk(w, 55), clouds = sky.getContext("2d");
  const { snow, frost, overcast } = p.winter;
  const r = rng(625);
  wash(clouds, 0, 0, w, 55, ...overcast);
  for (let x = 0; x < w; x++) {
    const y = arch(x);
    clouds.clearRect(x, 0, 1, y);
    // Uneven cap, thin crust on the crossbar and drifts at the low edge.
    const h = Math.round(4 + Math.sin(x / 14) + .6 * Math.sin(x / 4));
    R(c, x, y - h, 1, h, snow[1]);
    R(c, x, y - h, 1, h - 1, snow[3]);
    R(c, x, y - h, 1, 1, snow[4]);
    const crust = Math.round(1 + Math.cos(x / 6) + Math.sin(x / 13) + r());
    const seam = crossbar(y);
    if (crust > 0 && seam - crust > y + 5) {
      R(c, x, seam - crust, 1, crust, snow[2]);
      R(c, x, seam - crust, 1, 1, frost);
    }
    const drift = Math.round(6 + Math.sin(x / 11) * 2 + Math.cos(x / 4) + r() * 1.5);
    R(c, x, 55 - drift, 1, drift, snow[2]);
    R(c, x, 55 - drift, 1, 2, snow[4]);
    if (r() < .45) R(c, x, y + 6, 1, 1 + ~~(r() * 3), snow[2] + "a8");
  }
  const flakes = flurry(127, Math.round(w * .68));
  return (ctx, time) => {
    ctx.drawImage(sky, 0, 0);
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    flakes.forEach((f, i) => {
      const drift = 4 * Math.sin(time / 1500 + i) - time * .004 % w;
      const x = Math.floor((f.x * w + w + drift) % w);
      const y = Math.floor((f.y * 55 + time * f.speed) % 55);
      ctx.globalAlpha = i % 11 ? .38 + (f.speed - .008) * 55 : 1;
      flake(ctx, p, x, y, i);
    });
    ctx.restore();
  };
}

const flakes = flurry(2531, 125);

// The office height varies with the job plaques. The Library has a fixed arch.
export function windowSnow(c, p, time, base) {
  const office = base !== undefined;
  const height = office ? base - 30 : 80;
  for (let i = 0; i < (office ? 83 : flakes.length); i++) {
    const f = flakes[i];
    const y = 47 + Math.floor((f.y * height + time * f.speed) % height);
    const x = Math.round((office ? 27 + f.x * 37 : 204 + f.x * 72) + 2 * Math.sin(time / 1100 + i));
    if (office) {
      if ((x < 31 && y < 64) || (x > 60 && y < 66) || (x > 52 && y > base - 12)) continue;
      if (Math.abs(x - 46) < 4 || y < 50 || Math.abs(y - 83) < 4 || Math.abs(y - base + 2) < 4) continue;
    } else {
      const dx = Math.abs(x - 240);
      if (y < 81 && (dx ** 2 + (84 - y) ** 2 > 40 ** 2 || Math.abs(dx - (84 - y) * 0.8) < 4)) continue;
      if (dx < 4 || Math.abs(y - 83) < 4 || Math.abs(y - 96) < 4) continue;
      if ((y > 81 && Math.abs(dx - 22) < 4) || (y > 103 && dx > 26)) continue;
    }
    flake(c, p, x, y, i);
  }
}
