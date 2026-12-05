// BLACKOUT: Censor's Desk — Illustrated 1950s Bureau Desk Scene (Canvas 2D)
// Renders dark mahogany grain, stitched emerald leather blotter with riveted brass corners,
// an illustrated brass-and-emerald banker's lamp casting a warm directional pool of light,
// a brass inkwell, resting censor tools, and gently drifting golden dust motes.

export function createDeskScene(canvas) {
  let width = 1280;
  let height = 720;
  let rafId = null;
  let elapsed = 0;

  const motes = Array.from({ length: 28 }, (_, i) => ({
    x: ((i * 197 + 43) % 1000) / 1000,
    y: ((i * 313 + 71) % 1000) / 1000,
    r: 1.0 + (i % 3) * 0.65,
    speed: 0.00016 + (i % 5) * 0.000045,
    phase: i * 1.41,
  }));

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderFrame(ctx, elapsed);
  }

  function drawMahoganyWood(ctx) {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#2a1b13');
    grad.addColorStop(0.5, '#1d120c');
    grad.addColorStop(1, '#120b07');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < height; y += 6) {
      const alpha = 0.03 + ((y * 17) % 5) * 0.008;
      ctx.fillStyle = y % 12 === 0 ? `rgba(110, 66, 36, ${alpha})` : `rgba(8, 4, 2, ${alpha})`;
      ctx.fillRect(0, y, width, 2 + (y % 2));
    }
  }

  function drawLeatherBlotter(ctx) {
    const padX = Math.max(16, (width - 1248) * 0.5);
    const padY = 10;
    const bw = width - padX * 2;
    const bh = height - padY * 2;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.62)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 8;

    const grad = ctx.createRadialGradient(
      width * 0.24,
      height * 0.14,
      36,
      width * 0.52,
      height * 0.52,
      Math.max(width, height) * 0.74,
    );
    grad.addColorStop(0, '#2a4135');
    grad.addColorStop(0.42, '#1d2e26');
    grad.addColorStop(0.78, '#14201a');
    grad.addColorStop(1, '#0e1612');

    roundRect(ctx, padX, padY, bw, bh, 14);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.restore();

    // Double gold-tooled leather border
    ctx.save();
    roundRect(ctx, padX + 7, padY + 7, bw - 14, bh - 14, 10);
    ctx.strokeStyle = 'rgba(214, 168, 72, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    roundRect(ctx, padX + 12, padY + 12, bw - 24, bh - 24, 8);
    ctx.strokeStyle = 'rgba(214, 168, 72, 0.18)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Riveted brass corner protectors
    const corners = [
      [padX + 2, padY + 2, 1, 1],
      [padX + bw - 2, padY + 2, -1, 1],
      [padX + 2, padY + bh - 2, 1, -1],
      [padX + bw - 2, padY + bh - 2, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dx * 38, cy);
      ctx.lineTo(cx, cy + dy * 38);
      ctx.closePath();
      const brass = ctx.createLinearGradient(cx, cy, cx + dx * 32, cy + dy * 32);
      brass.addColorStop(0, '#f0ce7c');
      brass.addColorStop(0.48, '#ba882d');
      brass.addColorStop(1, '#6f4c12');
      ctx.fillStyle = brass;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 244, 204, 0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Tiny brass rivet dot
      ctx.beginPath();
      ctx.arc(cx + dx * 10, cy + dy * 10, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fff0be';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBankersLampAndLight(ctx) {
    // Warm directional tungsten glow cone across upper-left desk & telegram
    ctx.save();
    const glow = ctx.createRadialGradient(148, 22, 14, 340, 210, 680);
    glow.addColorStop(0, 'rgba(255, 226, 144, 0.28)');
    glow.addColorStop(0.28, 'rgba(226, 184, 96, 0.12)');
    glow.addColorStop(0.62, 'rgba(42, 132, 90, 0.045)');
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Emerald glass banker's lamp hood at top-left rim
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 12;
    const hood = ctx.createLinearGradient(34, 0, 186, 18);
    hood.addColorStop(0, '#0d472f');
    hood.addColorStop(0.35, '#229664');
    hood.addColorStop(0.65, '#19784e');
    hood.addColorStop(1, '#093422');
    ctx.fillStyle = hood;
    ctx.beginPath();
    ctx.ellipse(110, 4, 72, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9ac4b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Warm glowing filament rim beneath hood
    ctx.fillStyle = 'rgba(255, 236, 174, 0.72)';
    ctx.beginPath();
    ctx.ellipse(110, 14, 52, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDeskProps(ctx) {
    // Right desk edge: vintage crimson stamp pad & brass inkwell
    const rightX = width - 28;
    ctx.save();
    ctx.translate(rightX, height * 0.44);
    ctx.rotate(0.06);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    roundRect(ctx, -16, -38, 30, 76, 6);
    ctx.fillStyle = '#2c1915';
    ctx.fill();
    roundRect(ctx, -12, -32, 22, 64, 4);
    ctx.fillStyle = '#a6261c';
    ctx.fill();
    ctx.strokeStyle = 'rgba(218, 172, 74, 0.55)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, -16, -38, 30, 76, 6);
    ctx.stroke();
    ctx.restore();

    // Brass circular inkwell cap below stamp pad
    ctx.save();
    ctx.translate(rightX + 2, height * 0.62);
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 10;
    const cap = ctx.createRadialGradient(-3, -3, 2, 0, 0, 16);
    cap.addColorStop(0, '#f3d383');
    cap.addColorStop(0.55, '#a87823');
    cap.addColorStop(1, '#4f350a');
    ctx.fillStyle = cap;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 240, 194, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function drawDustMotes(ctx, timeSec) {
    ctx.save();
    for (const m of motes) {
      const mx = ((m.x + timeSec * m.speed) % 1) * width;
      const my = (m.y + Math.sin(timeSec * 0.45 + m.phase) * 0.014) * height;
      const d = Math.hypot(mx - 200, my - 110);
      const alpha = Math.max(0, 1 - d / 680) * 0.36;
      if (alpha <= 0.01) continue;
      ctx.fillStyle = `rgba(255, 234, 170, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderFrame(ctx, timeSec) {
    ctx.clearRect(0, 0, width, height);
    drawMahoganyWood(ctx);
    drawLeatherBlotter(ctx);
    drawBankersLampAndLight(ctx);
    drawDeskProps(ctx);
    drawDustMotes(ctx, timeSec);
  }

  function start() {
    resize();
    let last = performance.now();
    function loop(now) {
      elapsed += (now - last) * 0.001;
      last = now;
      renderFrame(canvas.getContext('2d'), elapsed);
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  return { start, stop, resize };
}

function roundRect(ctx, x, y, w, h, r) {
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
