import { clamp, lerp, easeOutCubic, easeOutBack, posMod, hash01 } from './math.js';

export function drawBackdropLayer(ctx, img, {
  zoom = 1.05, panX = 0, panY = 0, time = 0, dim = 0, vibeAmp = 0,
} = {}) {
  const W = 1080, H = 1920;
  ctx.save();
  if (!img) {
    const g = ctx.createRadialGradient(540, 960, 100, 540, 960, 1220);
    g.addColorStop(0, '#241c16');
    g.addColorStop(1, '#120f0d');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    return;
  }

  // Background moves gently (0.4x parallax factor)
  const s = Math.max(1.03, zoom);
  const vibeX = vibeAmp > 0 ? Math.sin(time * 58) * vibeAmp : 0;
  const vibeY = vibeAmp > 0 ? Math.cos(time * 67) * vibeAmp * 0.75 : 0;
  const dx = Math.sin(time * 0.72) * 8 + panX * 0.4 + vibeX;
  const dy = Math.cos(time * 0.56) * 5 + panY * 0.4 + vibeY;

  const fx = clamp(540 + dx, 540 / s, W - 540 / s);
  const fy = clamp(960 + dy, 960 / s, H - 960 / s);

  ctx.translate(540, 960);
  ctx.scale(s, s);
  ctx.translate(-fx, -fy);
  ctx.drawImage(img, 0, 0, W, H);

  if (dim > 0) {
    ctx.fillStyle = `rgba(18, 14, 12, ${clamp(dim, 0, 0.92)})`;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.restore();
}

/**
 * Animates a transparent RGBA character cutout with organic breathing, gentle sway,
 * tilt pivot at bottom center, optional flipX, and smooth crossfade to a second expression.
 */
export function drawAnimatedCutout(ctx, imgA, {
  imgB = null,
  blend = 0,           // 0 = imgA, 1 = imgB (smooth expression morph!)
  x = 540,
  y = 1480,            // bottom-center anchor
  height = 820,
  flipX = false,
  time = 0,
  breathAmp = 0.012,
  breathSpeed = 2.1,
  swayAmp = 0.014,
  offset = 0,
  alpha = 1,
  shadow = true,
  vibeAmp = 0,
} = {}) {
  if (!imgA || height <= 2 || alpha <= 0.005) return;

  const breath = Math.sin(time * breathSpeed + offset) * breathAmp;
  const sway = Math.sin(time * 1.15 + offset * 1.7) * swayAmp;
  const vx = vibeAmp > 0 ? Math.sin(time * 58 + offset) * vibeAmp : 0;
  const vy = vibeAmp > 0 ? Math.cos(time * 67 + offset) * vibeAmp * 0.7 : 0;

  const aspect = imgA.naturalWidth / (imgA.naturalHeight || 1);
  const drawH = height;
  const drawW = drawH * aspect;

  ctx.save();
  ctx.translate(x + vx, y + vy);

  if (shadow) {
    ctx.save();
    ctx.fillStyle = `rgba(22, 16, 12, ${0.22 * alpha})`;
    ctx.beginPath();
    ctx.ellipse(0, -12, drawW * 0.34, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.rotate(sway);
  ctx.scale((flipX ? -1 : 1) * (1 - breath * 0.35), 1 + breath);

  const b = clamp(blend, 0, 1);
  if (imgB && b > 0.01) {
    ctx.globalAlpha = alpha * (1 - b);
    ctx.drawImage(imgA, -drawW / 2, -drawH, drawW, drawH);
    ctx.globalAlpha = alpha * b;
    ctx.drawImage(imgB, -drawW / 2, -drawH, drawW, drawH);
  } else {
    ctx.globalAlpha = alpha;
    ctx.drawImage(imgA, -drawW / 2, -drawH, drawW, drawH);
  }
  ctx.restore();
}

export function drawForegroundProp(ctx, img, {
  x = 540, y = 1925, width = 1140, panX = 0, time = 0, alpha = 1,
} = {}) {
  if (!img || alpha <= 0.01) return;
  const aspect = img.naturalHeight / (img.naturalWidth || 1);
  const drawW = width;
  const drawH = drawW * aspect;
  // Foreground moves faster (1.35x parallax)
  const dx = Math.sin(time * 0.72) * 18 + panX * 1.35;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x + dx, y);
  ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
  ctx.restore();
}

/**
 * Animated emotional signal waves flowing between parent and child
 */
export function drawEmotionalWaves(ctx, {
  x0 = 380, y0 = 1040, x1 = 720, y1 = 1160,
  time = 0, stressed = false, count = 5, alpha = 1,
} = {}) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  const col = stressed ? '239, 98, 78' : '86, 188, 228';
  const speed = stressed ? 2.4 : 0.95;

  for (let i = 0; i < count; i++) {
    const f = posMod(time * speed * 0.45 + i / count, 1);
    const cx = lerp(x0, x1, f);
    const cy = lerp(y0, y1, f);
    const r = lerp(26, 118, f);
    const a = Math.sin(f * Math.PI) * 0.72;

    ctx.strokeStyle = `rgba(${col}, ${a})`;
    ctx.lineWidth = stressed ? 5.5 : 4.2;
    ctx.beginPath();
    if (stressed) {
      // Jagged stress pulse arc
      const steps = 16;
      for (let k = 0; k <= steps; k++) {
        const ang = lerp(-0.85, 0.85, k / steps);
        const jit = (k % 2 === 0 ? 1 : -1) * 7;
        const px = cx + Math.cos(ang) * (r + jit);
        const py = cy + Math.sin(ang) * (r + jit);
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
    } else {
      ctx.arc(cx, cy, r, -0.78, 0.78);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawLensCutaway(ctx, img, {
  cx = 540, cy = 860, radius = 270, progress = 1,
  ringColor = '#f6c453', glowColor = 'rgba(246, 196, 83, 0.25)',
  time = 0, pulseScale = 0.03,
} = {}) {
  const p = easeOutBack(clamp(progress, 0, 1));
  const r = radius * p;
  if (r <= 4) return; // Crash guard before createRadialGradient

  ctx.save();
  ctx.shadowColor = ringColor;
  ctx.shadowBlur = 32;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#1b1613';
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
  ctx.clip();

  const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, r);
  bg.addColorStop(0, glowColor);
  bg.addColorStop(1, '#14100e');
  ctx.fillStyle = bg;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

  if (img) {
    const beat = 1 + Math.sin(time * 3.2) * pulseScale;
    const sz = r * 1.66 * beat;
    ctx.drawImage(img, cx - sz / 2, cy - sz / 2, sz, sz);
  }
  ctx.restore();

  ctx.strokeStyle = ringColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export function drawDualECGStrip(ctx, {
  x = 96, y = 1380, w = 888, h = 230,
  time = 0, syncProgress = 0, momLabel = 'MOTHER HR', babyLabel = 'BABY HR',
} = {}) {
  ctx.save();
  ctx.fillStyle = 'rgba(18, 14, 12, 0.88)';
  ctx.strokeStyle = 'rgba(239, 98, 78, 0.5)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 22);
  ctx.fill();
  ctx.stroke();

  const drawWave = (rowY, rate, amp, color, label) => {
    ctx.font = `800 20px 'Inter', -apple-system, sans-serif`;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.fillText(label, x + 28, rowY - 26);

    ctx.strokeStyle = color;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    const steps = 100;
    for (let i = 0; i <= steps; i++) {
      const f = i / steps;
      const px = x + 28 + f * (w - 56);
      const ph = posMod(f * 3.0 - time * rate, 1);
      let dy = 0;
      if (ph > 0.20 && ph < 0.28) dy = -8 * Math.sin(((ph - 0.20) / 0.08) * Math.PI);
      else if (ph >= 0.36 && ph < 0.40) dy = 10;
      else if (ph >= 0.40 && ph < 0.45) dy = -amp * Math.sin(((ph - 0.40) / 0.05) * Math.PI);
      else if (ph >= 0.45 && ph < 0.50) dy = 16 * Math.sin(((ph - 0.45) / 0.05) * Math.PI);
      else if (ph > 0.62 && ph < 0.78) dy = -11 * Math.sin(((ph - 0.62) / 0.16) * Math.PI);
      if (i === 0) ctx.moveTo(px, rowY + dy); else ctx.lineTo(px, rowY + dy);
    }
    ctx.stroke();
  };

  drawWave(y + 78, 1.55, 42, '#ef624e', momLabel);
  const babyRate = lerp(0.85, 1.55, easeOutCubic(syncProgress));
  const babyAmp = lerp(24, 42, easeOutCubic(syncProgress));
  const babyCol = syncProgress > 0.45 ? '#f59e0b' : '#56bce4';
  drawWave(y + 178, babyRate, babyAmp, babyCol, babyLabel);
  ctx.restore();
}

export function drawCleanLabel(ctx, cx, cy, text, accent = '#f6c453', sub = '') {
  ctx.save();
  ctx.font = `800 28px 'Inter', -apple-system, sans-serif`;
  const tw = ctx.measureText(text).width;
  const sw = sub ? (ctx.font = `600 21px 'Inter', -apple-system, sans-serif`, ctx.measureText(sub).width) : 0;
  const w = Math.min(920, Math.max(tw, sw) + 64);
  const h = sub ? 98 : 62;

  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = 'rgba(20, 16, 14, 0.86)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 16);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 28px 'Inter', -apple-system, sans-serif`;
  ctx.fillStyle = '#fdf8ef';
  ctx.fillText(text, cx, sub ? cy - 15 : cy);

  if (sub) {
    ctx.font = `600 21px 'Inter', -apple-system, sans-serif`;
    ctx.fillStyle = accent;
    ctx.fillText(sub, cx, cy + 19);
  }
  ctx.restore();
}

export function drawDustMotes(ctx, time, count = 24, color = 'rgba(255, 224, 164, 0.45)') {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const x0 = hash01(i * 13.7) * 1080;
    const y0 = hash01(i * 29.3) * 1920;
    const spd = 12 + hash01(i * 41.1) * 22;
    const r = 1.6 + hash01(i * 59.3) * 3.0;
    const x = posMod(x0 + Math.sin(time * 0.65 + i) * 24, 1080);
    const y = posMod(y0 - time * spd, 1920);
    ctx.globalAlpha = (0.3 + 0.7 * Math.sin(time * 2.0 + i) ** 2) * 0.6;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSoftVignette(ctx, alpha = 0.34) {
  ctx.save();
  const g = ctx.createRadialGradient(540, 960, 440, 540, 960, 1240);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(12, 9, 7, ${alpha})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.restore();
}
