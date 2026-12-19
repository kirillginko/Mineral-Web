// Canvas-2D renderers for the live device screens. These are placeholders for
// the real Mineral UI: swap them for video/screenshots via `src/content.ts`.
import { fmt, player, tracks, type Track } from "./player";
import { stationAt } from "@/content";

/** Green accent used for Bitcount text on the dark device screens. */
const DOT = "#5ef09a";

export type Fonts = { display: string; sans: string; mono: string };

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Animated "album art": drifting colour blobs + a Bitcount glyph. */
function art(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, r: number, t: number, track: Track, f: Fonts) {
  ctx.save();
  rr(ctx, x, y, s, s, r);
  ctx.clip();
  ctx.fillStyle = track.colors[2];
  ctx.fillRect(x, y, s, s);
  for (let i = 0; i < 3; i++) {
    const cx = x + s * (0.5 + 0.32 * Math.sin(t * (0.35 + i * 0.13) + i * 2.1));
    const cy = y + s * (0.5 + 0.32 * Math.cos(t * (0.29 + i * 0.17) + i));
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 0.75);
    g.addColorStop(0, track.colors[i % 2]);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = g;
    ctx.fillRect(x, y, s, s);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(10,16,30,0.82)";
  ctx.font = `${Math.round(s * 0.11)}px ${f.display}`;
  ctx.textBaseline = "top";
  ctx.fillText(track.album.toUpperCase(), x + s * 0.07, y + s * 0.07);
  ctx.font = `${Math.round(s * 0.045)}px ${f.mono}`;
  ctx.fillText(track.artist, x + s * 0.07, y + s * 0.88);
  ctx.restore();
  ctx.textBaseline = "alphabetic";
}

function bars(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, n: number, t: number, color: string, mirror = false) {
  const bw = w / n;
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const v =
      0.25 +
      0.35 * Math.abs(Math.sin(t * 2.1 + i * 0.37)) +
      0.25 * Math.abs(Math.sin(t * 3.7 + i * 0.91)) * Math.abs(Math.sin(t * 0.7 + i * 0.13));
    const bh = Math.max(2, v * h);
    rr(ctx, x + i * bw + bw * 0.2, mirror ? y + (h - bh) / 2 : y + h - bh, bw * 0.6, bh, bw * 0.3);
    ctx.fill();
  }
}

function pauseIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.fillRect(cx - s * 0.45, cy - s * 0.5, s * 0.3, s);
  ctx.fillRect(cx + s * 0.15, cy - s * 0.5, s * 0.3, s);
}

function skipIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number, dir: 1 | -1) {
  for (let k = 0; k < 2; k++) {
    const ox = cx + dir * (k * s * 0.5 - s * 0.25);
    ctx.beginPath();
    ctx.moveTo(ox - dir * s * 0.25, cy - s * 0.4);
    ctx.lineTo(ox + dir * s * 0.25, cy);
    ctx.lineTo(ox - dir * s * 0.25, cy + s * 0.4);
    ctx.fill();
  }
}

export function drawPhone(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, f: Fonts) {
  const track = player.track();
  const el = Math.min(player.elapsed(), track.duration);

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, track.colors[0]);
  bg.addColorStop(0.45, "#101726");
  bg.addColorStop(1, "#070a12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(7,10,18,0.55)";
  ctx.fillRect(0, 0, W, H);

  const pad = W * 0.085;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#fff";
  ctx.font = `600 ${W * 0.05}px ${f.sans}`;
  ctx.fillText("9:41", pad, H * 0.045);

  ctx.font = `${W * 0.045}px ${f.display}`;
  ctx.fillStyle = DOT;
  ctx.fillText("MINERAL", pad, H * 0.115);
  ctx.font = `${W * 0.03}px ${f.mono}`;
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.textAlign = "right";
  ctx.fillText(stationAt(player.getStation()).toUpperCase(), W - pad, H * 0.113);
  ctx.textAlign = "left";

  const s = W - pad * 2;
  art(ctx, pad, H * 0.14, s, W * 0.06, t, track, f);

  const ty = H * 0.14 + s + H * 0.06;
  ctx.fillStyle = "#fff";
  ctx.font = `600 ${W * 0.068}px ${f.sans}`;
  ctx.fillText(track.title, pad, ty);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = `${W * 0.045}px ${f.sans}`;
  ctx.fillText(track.artist, pad, ty + W * 0.07);

  // progress
  const py = ty + W * 0.15;
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  rr(ctx, pad, py, s, W * 0.012, W * 0.006);
  ctx.fill();
  ctx.fillStyle = "#fff";
  rr(ctx, pad, py, s * (el / track.duration), W * 0.012, W * 0.006);
  ctx.fill();
  ctx.font = `${W * 0.03}px ${f.mono}`;
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillText(fmt(el), pad, py + W * 0.06);
  ctx.textAlign = "right";
  ctx.fillText(`-${fmt(track.duration - el)}`, W - pad, py + W * 0.06);
  ctx.textAlign = "left";

  // controls
  const cy = py + W * 0.2;
  ctx.fillStyle = "#fff";
  skipIcon(ctx, W * 0.25, cy, W * 0.07, -1);
  pauseIcon(ctx, W * 0.5, cy, W * 0.085);
  skipIcon(ctx, W * 0.75, cy, W * 0.07, 1);

  // visualizer
  bars(ctx, pad, cy + W * 0.1, s, W * 0.16, 36, t, "rgba(255,255,255,0.75)", true);

  // up next
  const uy = cy + W * 0.36;
  ctx.font = `${W * 0.03}px ${f.mono}`;
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillText("UP NEXT", pad, uy);
  for (let i = 1; i <= 2; i++) {
    const n = player.peek(i);
    const ry = uy + W * 0.04 + (i - 1) * W * 0.15;
    ctx.fillStyle = n.colors[0];
    rr(ctx, pad, ry, W * 0.11, W * 0.11, W * 0.02);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `500 ${W * 0.042}px ${f.sans}`;
    ctx.fillText(n.title, pad + W * 0.15, ry + W * 0.048);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = `${W * 0.035}px ${f.sans}`;
    ctx.fillText(n.artist, pad + W * 0.15, ry + W * 0.095);
  }

  // home indicator
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  rr(ctx, W * 0.35, H - H * 0.018, W * 0.3, W * 0.012, W * 0.006);
  ctx.fill();
}

export function drawMac(ctx: CanvasRenderingContext2D, W: number, H: number, t: number, f: Fonts) {
  const track = player.track();
  const idx = player.getIndex();
  const el = Math.min(player.elapsed(), track.duration);
  const u = W / 1600;

  // desktop wallpaper behind the window
  const wp = ctx.createLinearGradient(0, 0, W, H);
  wp.addColorStop(0, "#b9dcfa");
  wp.addColorStop(0.6, "#4a92de");
  wp.addColorStop(1, "#d9a5e8");
  ctx.fillStyle = wp;
  ctx.fillRect(0, 0, W, H);

  // menu bar
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillRect(0, 0, W, 30 * u);
  ctx.fillStyle = "#111";
  ctx.font = `700 ${16 * u}px ${f.sans}`;
  ctx.textBaseline = "middle";
  ctx.fillText("Mineral", 24 * u, 15 * u);
  ctx.font = `${16 * u}px ${f.sans}`;
  ["File", "Edit", "View", "Controls", "Window"].forEach((m, i) => ctx.fillText(m, (110 + i * 78) * u, 15 * u));
  ctx.textAlign = "right";
  ctx.fillText("Thu 9:41", W - 24 * u, 15 * u);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // window
  const wx = 60 * u, wy = 60 * u, ww = W - 120 * u, wh = H - 100 * u;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 40 * u;
  ctx.shadowOffsetY = 12 * u;
  ctx.fillStyle = "#0c111b";
  rr(ctx, wx, wy, ww, wh, 18 * u);
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, wx, wy, ww, wh, 18 * u);
  ctx.clip();

  // sidebar
  const sw = 280 * u;
  ctx.fillStyle = "#121a29";
  ctx.fillRect(wx, wy, sw, wh);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(wx + (28 + i * 24) * u, wy + 28 * u, 7 * u, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = DOT;
  ctx.font = `${30 * u}px ${f.display}`;
  ctx.fillText("MINERAL", wx + 26 * u, wy + 92 * u);

  ctx.font = `${12 * u}px ${f.mono}`;
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.fillText("LIBRARY", wx + 26 * u, wy + 140 * u);
  ["Recently Added", "Albums", "Artists", "Songs", "Crates"].forEach((s, i) => {
    const y = wy + (172 + i * 36) * u;
    if (i === 1) {
      ctx.fillStyle = "rgba(127,182,255,0.18)";
      rr(ctx, wx + 14 * u, y - 23 * u, sw - 28 * u, 32 * u, 8 * u);
      ctx.fill();
    }
    ctx.fillStyle = i === 1 ? "#fff" : "rgba(255,255,255,0.72)";
    ctx.font = `${17 * u}px ${f.sans}`;
    ctx.fillText(s, wx + 28 * u, y);
  });
  ctx.font = `${12 * u}px ${f.mono}`;
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.fillText("PLAYLISTS", wx + 26 * u, wy + 380 * u);
  tracks.slice(0, 5).forEach((tr, i) => {
    const y = wy + (412 + i * 36) * u;
    ctx.fillStyle = tr.colors[0];
    ctx.beginPath();
    ctx.arc(wx + 34 * u, y - 6 * u, 6 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.font = `${17 * u}px ${f.sans}`;
    ctx.fillText(tr.album, wx + 52 * u, y);
  });

  // main header with art
  const mx = wx + sw + 40 * u;
  const as = 280 * u;
  const hdr = ctx.createLinearGradient(wx + sw, wy, wx + ww, wy + 420 * u);
  hdr.addColorStop(0, track.colors[0] + "55");
  hdr.addColorStop(1, "rgba(12,17,27,0)");
  ctx.fillStyle = hdr;
  ctx.fillRect(wx + sw, wy, ww - sw, 420 * u);
  art(ctx, mx, wy + 50 * u, as, 14 * u, t, track, f);

  const tx = mx + as + 40 * u;
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = `${13 * u}px ${f.mono}`;
  ctx.fillText("ALBUM", tx, wy + 170 * u);
  ctx.fillStyle = DOT;
  ctx.font = `${72 * u}px ${f.display}`;
  ctx.fillText(track.album, tx, wy + 242 * u);
  ctx.font = `${20 * u}px ${f.sans}`;
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fillText(`${track.artist}  ·  2026  ·  Lossless 24-bit/96kHz`, tx, wy + 280 * u);
  ctx.strokeStyle = track.colors[1];
  ctx.lineWidth = 2.5 * u;
  ctx.beginPath();
  for (let i = 0; i <= 200; i++) {
    const x = tx + (i / 200) * (wx + ww - tx - 50 * u);
    const y = wy + 310 * u + Math.sin(i * 0.12 + t * 3) * Math.sin(i * 0.031 + t) * 14 * u;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // track list
  const ly = wy + 380 * u;
  ctx.font = `${12 * u}px ${f.mono}`;
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.fillText("#", mx, ly);
  ctx.fillText("TITLE", mx + 50 * u, ly);
  ctx.fillText("ARTIST", mx + 520 * u, ly);
  ctx.textAlign = "right";
  ctx.fillText("TIME", wx + ww - 40 * u, ly);
  ctx.textAlign = "left";
  tracks.forEach((tr, i) => {
    const y = ly + (42 + i * 40) * u;
    const cur = i === idx;
    if (cur) {
      ctx.fillStyle = "rgba(127,182,255,0.14)";
      rr(ctx, mx - 16 * u, y - 26 * u, wx + ww - mx - 24 * u, 36 * u, 8 * u);
      ctx.fill();
      bars(ctx, mx - 4 * u, y - 17 * u, 22 * u, 18 * u, 3, t * 1.5, track.colors[1]);
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.font = `${15 * u}px ${f.mono}`;
      ctx.fillText(String(i + 1).padStart(2, "0"), mx, y);
    }
    ctx.fillStyle = cur ? "#fff" : "rgba(255,255,255,0.82)";
    ctx.font = `${cur ? 600 : 400} ${17 * u}px ${f.sans}`;
    ctx.fillText(tr.title, mx + 50 * u, y);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = `${17 * u}px ${f.sans}`;
    ctx.fillText(tr.artist, mx + 520 * u, y);
    ctx.textAlign = "right";
    ctx.font = `${15 * u}px ${f.mono}`;
    ctx.fillText(fmt(tr.duration), wx + ww - 40 * u, y);
    ctx.textAlign = "left";
  });

  // player bar
  const by = wy + wh - 96 * u;
  ctx.fillStyle = "rgba(20,28,44,0.98)";
  ctx.fillRect(wx, by, ww, 96 * u);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  ctx.fillRect(wx, by, ww, 1 * u);
  art(ctx, wx + 22 * u, by + 16 * u, 64 * u, 8 * u, t, track, f);
  ctx.fillStyle = "#fff";
  ctx.font = `600 ${17 * u}px ${f.sans}`;
  ctx.fillText(track.title, wx + 104 * u, by + 44 * u);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = `${15 * u}px ${f.sans}`;
  ctx.fillText(track.artist, wx + 104 * u, by + 68 * u);

  const cx = wx + ww / 2;
  ctx.fillStyle = "#fff";
  skipIcon(ctx, cx - 60 * u, by + 36 * u, 20 * u, -1);
  pauseIcon(ctx, cx, by + 36 * u, 24 * u);
  skipIcon(ctx, cx + 60 * u, by + 36 * u, 20 * u, 1);
  const pw = 520 * u;
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  rr(ctx, cx - pw / 2, by + 66 * u, pw, 5 * u, 3 * u);
  ctx.fill();
  ctx.fillStyle = "#fff";
  rr(ctx, cx - pw / 2, by + 66 * u, pw * (el / track.duration), 5 * u, 3 * u);
  ctx.fill();
  ctx.font = `${12 * u}px ${f.mono}`;
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.textAlign = "right";
  ctx.fillText(fmt(el), cx - pw / 2 - 12 * u, by + 72 * u);
  ctx.textAlign = "left";
  ctx.fillText(fmt(track.duration), cx + pw / 2 + 12 * u, by + 72 * u);

  bars(ctx, wx + ww - 260 * u, by + 22 * u, 230 * u, 52 * u, 28, t, track.colors[1], true);

  ctx.restore();
}
