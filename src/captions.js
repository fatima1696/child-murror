import { clamp, easeOutCubic } from './math.js';
import { COPY } from './i18n.js';

function cleanTok(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9áéíóúüñ%]+/gi, '');
}

export function drawMinimalistCaptions(ctx, time, captionsData, lang = 'en') {
  if (!captionsData || !Array.isArray(captionsData.phrases)) return;
  const phrases = captionsData.phrases;
  let active = null;

  for (let i = 0; i < phrases.length; i++) {
    const p = phrases[i];
    const nextP = phrases[i + 1];
    const holdEnd = nextP && (nextP.start - p.end < 0.55) ? nextP.start - 0.04 : p.end + 0.16;
    if (time >= p.start - 0.04 && time <= holdEnd) {
      active = p;
      break;
    }
  }
  if (!active || !active.words || !active.words.length) return;

  const keySet = new Set((COPY[lang] || COPY.en).keyWords);
  const centerX = 540;
  const centerY = 235;
  const maxWidth = 900;
  const words = active.words;
  const gap = 16;

  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  let fontSize = 54;
  const measure = (fs) => {
    ctx.font = `800 ${fs}px 'Inter', -apple-system, BlinkMacSystemFont, sans-serif`;
    let total = 0;
    const widths = words.map((w) => {
      const m = ctx.measureText(w.text).width;
      total += m;
      return m;
    });
    total += gap * Math.max(0, words.length - 1);
    return { total, widths };
  };

  let { total, widths } = measure(fontSize);
  while (total > maxWidth && fontSize > 34) {
    fontSize -= 2;
    ({ total, widths } = measure(fontSize));
  }

  // Soft top scrim for contrast over bright sunlit walls
  const scrim = ctx.createLinearGradient(0, 60, 0, 365);
  scrim.addColorStop(0, 'rgba(18, 14, 12, 0.72)');
  scrim.addColorStop(0.55, 'rgba(18, 14, 12, 0.42)');
  scrim.addColorStop(1, 'rgba(18, 14, 12, 0)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, 1080, 365);

  let cursorX = centerX - total / 2;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const ww = widths[i];
    const isCurrent = time >= w.start - 0.03 && time <= w.end + 0.08;
    const isPast = time > w.end + 0.08;
    const pop = isCurrent ? easeOutCubic(clamp((time - (w.start - 0.03)) / 0.11, 0, 1)) : 0;
    const isKey = keySet.has(cleanTok(w.text));

    ctx.save();
    ctx.translate(cursorX + ww / 2, centerY);
    const sc = isCurrent ? 1 + 0.055 * pop : 1;
    ctx.scale(sc, sc);

    if (isCurrent && isKey) {
      const rw = ww + 28;
      const rh = fontSize + 18;
      ctx.fillStyle = 'rgba(246, 196, 83, 0.22)';
      ctx.strokeStyle = 'rgba(246, 196, 83, 0.92)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-rw / 2, -rh / 2, rw, rh, 12);
      ctx.fill();
      ctx.stroke();
    }

    ctx.font = `${isCurrent ? 900 : 700} ${fontSize}px 'Inter', -apple-system, BlinkMacSystemFont, sans-serif`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(14, 11, 9, 0.86)';
    ctx.strokeText(w.text, -ww / 2, 0);

    if (isCurrent) {
      ctx.fillStyle = isKey ? '#ffd875' : '#ffffff';
    } else if (isPast) {
      ctx.fillStyle = 'rgba(248, 244, 236, 0.90)';
    } else {
      ctx.fillStyle = 'rgba(225, 218, 206, 0.56)';
    }
    ctx.fillText(w.text, -ww / 2, 0);
    ctx.restore();

    cursorX += ww + gap;
  }
  ctx.restore();
}
