// BLACKOUT: Censor's Desk — Procedural 1950s Mahogany & Banker's Lamp Desk Renderer
// Paints a tactile walnut desk, stitched green leather blotter with brass corner guards,
// glowing emerald banker's lamp cone, felt censor marker, proofreader pencil, rubber stamp
// on crimson ink pad, and subtle drifting dust motes — 100% offline Canvas 2D.

export function createDeskScene(canvas) {
  let width = 1280;
  let height = 720;
  const motes = Array.from({ length: 24 }, (_, i) => ({
    x: ((i * 197) % 1000) / 1000,
    y: ((i * 313) % 1000) / 1000,
    r: 1.1 + (i % 3) * 0.65,
    speed: 0.00018 + (i % 5) * 0.00005,
    phase: i * 1.37,
  }));

  let rafId = null;
  let elapsed = 0;

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawStaticAndMotes(ctx, elapsed);
  }

  function drawWoodSurface(ctx) {
    // Rich dark walnut desk surface
    const base = ctx.createLinearGradient(0, 0, width, height);
    base.addColorStop(0, '#231812');
    base.addColorStop(0.5, '#1b120d');
    base.addColorStop(1, '#120c09');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, width, height);

    // Subtle horizontal mahogany grain streaks
    ctx.save();
    for (let y = 0; y < height; y += 7) {
      const alpha = 0.025 + ((y * 13) % 5) * 0.008;
      ctx.fillStyle = y % 14 === 0 ? `rgba(92, 54, 30, ${alpha})` : `rgba(8, 4, 2, ${alpha})`;
      ctx.fillRect(0, y, width, 2 + (y % 3));
    }
    ctx.restore();
  }

  function drawLeatherBlotter(ctx) {
    const padX = Math.max(18, (width - 1244) * 0.5);
    const padY = 12;
    const bw = width - padX * 2;
    const bh = height - padY * 2;

    // Blotter shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;

    const grad = ctx.createRadialGradient(
      width * 0.28,
      height * 0.16,
      40,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.72,
    );
    grad.addColorStop(0, '#26382f');
    grad.addColorStop(0.52, '#1a2721');
    grad.addColorStop(1, '#111915');

    roundRectPath(ctx, padX, padY, bw, bh, 14);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    // Subtle gold embossed border & stitched blotter trim
    ctx.save();
    roundRectPath(ctx, padX + 8, padY + 8, bw - 16, bh - 16, 10);
    ctx.strokeStyle = 'rgba(201, 154, 58, 0.28)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([6, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Four riveted brass corner protectors
    const corners = [
      [padX + 2, padY + 2, 1, 1],
      [padX + bw - 2, padY + 2, -1, 1],
      [padX + 2, padY + bh - 2, 1, -1],
      [padX + bw - 2, padY + bh - 2, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dx * 34, cy);
      ctx.lineTo(cx, cy + dy * 34);
      ctx.closePath();
      const brassGrad = ctx.createLinearGradient(cx, cy, cx + dx * 28, cy + dy * 28);
      brassGrad.addColorStop(0, '#e3be68');
      brassGrad.addColorStop(0.5, '#b6852c');
      brassGrad.addColorStop(1, '#7a5617');
      ctx.fillStyle = brassGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 195, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawDeskProps(ctx) {
    // 1. Warm Emerald Banker's Lamp glow from upper-left desk edge
    ctx.save();
    const lampGlow = ctx.createRadialGradient(135, 36, 12, 260, 180, 560);
    lampGlow.addColorStop(0, 'rgba(255, 224, 148, 0.23)');
    lampGlow.addColorStop(0.32, 'rgba(218, 178, 92, 0.09)');
    lampGlow.addColorStop(0.7, 'rgba(42, 118, 82, 0.04)');
    lampGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(0, 0, width, height);

    // Subtle brass rim of banker's lamp peeking at top-left
    const lampShade = ctx.createLinearGradient(28, 0, 128, 16);
    lampShade.addColorStop(0, '#105036');
    lampShade.addColorStop(0.5, '#1f8358');
    lampShade.addColorStop(1, '#0d3f2a');
    ctx.fillStyle = lampShade;
    ctx.beginPath();
    ctx.ellipse(80, 6, 56, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c99a3a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // 2. Left-side Felt Censor Marker & Green Proofreader Pencil (visible on wide desktop)
    const leftEdge = Math.max(12, (width - 1220) * 0.5 - 10);
    ctx.save();
    ctx.translate(leftEdge + 10, height * 0.45);
    ctx.rotate(-0.06);
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 5;

    // Thick matte black felt-tip marker body
    roundRectPath(ctx, -7, -86, 14, 132, 4);
    ctx.fillStyle = '#141311';
    ctx.fill();
    // Brass ferrule collar
    ctx.fillStyle = '#c99a3a';
    ctx.fillRect(-7, 32, 14, 9);
    // Chisel ink nib
    ctx.beginPath();
    ctx.moveTo(-5, 41);
    ctx.lineTo(5, 41);
    ctx.lineTo(3, 54);
    ctx.lineTo(-4, 51);
    ctx.closePath();
    ctx.fillStyle = '#090908';
    ctx.fill();
    // Tiny specular highlight along marker barrel
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(-4, -76, 3, 98);
    ctx.restore();

    // 3. Right-side Crimson Ink Pad & Brass Loupe Accent
    const rightEdge = width - leftEdge - 10;
    ctx.save();
    ctx.translate(rightEdge - 8, height * 0.52);
    ctx.rotate(0.08);
    ctx.shadowColor = 'rgba(0,0,0,0.48)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    roundRectPath(ctx, -18, -32, 32, 64, 5);
    ctx.fillStyle = '#2d1c19';
    ctx.fill();
    roundRectPath(ctx, -14, -26, 24, 52, 3);
    ctx.fillStyle = '#9c2319';
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 154, 58, 0.55)';
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, -18, -32, 32, 64, 5);
    ctx.stroke();
    ctx.restore();
  }

  function drawDustMotes(ctx, timeSec) {
    ctx.save();
    for (const m of motes) {
      const mx = ((m.x + timeSec * m.speed) % 1) * width;
      const my = (m.y + Math.sin(timeSec * 0.4 + m.phase) * 0.015) * height;
      const distFromLamp = Math.hypot(mx - 180, my - 100);
      const visibility = Math.max(0, 1 - distFromLamp / 620) * 0.34;
      if (visibility <= 0.01) continue;
      ctx.fillStyle = `rgba(255, 232, 168, ${visibility.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawStaticAndMotes(ctx, timeSec) {
    ctx.clearRect(0, 0, width, height);
    drawWoodSurface(ctx);
    drawLeatherBlotter(ctx);
    drawDeskProps(ctx);
    drawDustMotes(ctx, timeSec);
  }

  function start() {
    resize();
    let last = performance.now();
    function frame(now) {
      elapsed += (now - last) * 0.001;
      last = now;
      const ctx = canvas.getContext('2d');
      drawStaticAndMotes(ctx, elapsed);
      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  return { start, stop, resize };
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
