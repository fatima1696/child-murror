import { clamp, lerp, easeOutCubic, easeInOutCubic, easeOutBack } from './math.js';
import { COPY } from './i18n.js';
import {
  drawBackdropLayer,
  drawAnimatedCutout,
  drawForegroundProp,
  drawEmotionalWaves,
  drawLensCutaway,
  drawDualECGStrip,
  drawCleanLabel,
  drawDustMotes,
  drawSoftVignette,
} from './layers.js';

const SCENE_ANCHORS = [
  { id: 0,  en: ['neuroscience', 'absorb'],          es: ['neurociencia', 'absorben'] },
  { id: 1,  en: ['before', 'imitate'],               es: ['antes', 'imitar'] },
  { id: 2,  en: ['young', 'cannot'],                 es: ['pequeño', 'todavía'] },
  { id: 3,  en: ['regions', 'years'],                es: ['zonas', 'años'] },
  { id: 4,  en: ['rely', 'steadiness'],              es: ['dependen', 'calma'] },
  { id: 5,  en: ['single', 'word'],                  es: ['sola', 'palabra'] },
  { id: 6,  en: ['study', 'mothers'],                es: ['estudio', 'madres'] },
  { id: 7,  en: ['separate', 'room'],                es: ['otra', 'habitación'] },
  { id: 8,  en: ['reunited', 'mirroring'],           es: ['reunirse', 'reflejar'] },
  { id: 9,  en: ['hard', 'moment'],                  es: ['momento', 'difícil'] },
  { id: 10, en: ['reading', 'signals'],              es: ['leyendo', 'señales'] },
  { id: 11, en: ['grounded', 'blueprint'],           es: ['sereno', 'modelo'] },
  { id: 12, en: ['repeat', 'steadiness'],            es: ['tiempo', 'repetida'] },
  { id: 13, en: ['self-calming', 'skill'],           es: ['propia', 'tranquilizarse'] },
  { id: 14, en: ['right', 'every'],                  es: ['cien', 'veces'] },
  { id: 15, en: ['observed', 'three-year'],          es: ['observaron', 'tres'] },
  { id: 16, en: ['half', 'tough'],                   es: ['mitad', 'difíciles'] },
  { id: 17, en: ['repaired', 'steadied'],            es: ['frecuencia', 'manejaban'] },
  { id: 18, en: ['four', 'months'],                  es: ['cuatro', 'meses'] },
  { id: 19, en: ['year', 'borrow'],                  es: ['año', 'prestada'] },
  { id: 20, en: ['build', 'own'],                    es: ['generar', 'mismos'] },
  { id: 21, en: ['send', 'parent'],                  es: ['envíale', 'padre'] },
];

export function buildWordLockedTimeline(captionsData, duration, lang = 'en') {
  const N = SCENE_ANCHORS.length;
  const words = [];
  if (captionsData && Array.isArray(captionsData.phrases)) {
    for (const p of captionsData.phrases) {
      for (const w of p.words || []) {
        words.push({
          t: Number(w.start) || 0,
          tok: String(w.text || '').toLowerCase().replace(/[^a-z0-9áéíóúüñ%]+/gi, ''),
        });
      }
    }
  }

  const starts = new Array(N).fill(0);
  let searchIdx = 0;

  for (let i = 0; i < N; i++) {
    const fallback = (i / N) * duration;
    if (i === 0) {
      starts[0] = 0;
      continue;
    }
    const keys = SCENE_ANCHORS[i][lang] || SCENE_ANCHORS[i].en;
    const minT = starts[i - 1] + 1.3;
    const maxT = Math.min(duration - 1.2, fallback + 5.5);
    let matched = -1;

    for (let j = searchIdx; j < words.length; j++) {
      if (words[j].t < minT) continue;
      if (words[j].t > maxT) break;
      if (keys.some((k) => words[j].tok.includes(k))) {
        matched = Math.max(minT, words[j].t - 0.14);
        searchIdx = j + 1;
        break;
      }
    }
    starts[i] = matched > 0 ? matched : Math.max(minT, fallback);
  }

  return starts.map((s, i) => ({
    id: i,
    start: s,
    end: i < N - 1 ? starts[i + 1] : duration,
  }));
}

function drawHalfRepairGrid(ctx, u, L) {
  const x = 110, y = 1180, w = 860, h = 410;
  ctx.save();
  ctx.fillStyle = 'rgba(20, 16, 14, 0.88)';
  ctx.strokeStyle = 'rgba(246, 196, 83, 0.45)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 24);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = `800 30px 'Inter', -apple-system, sans-serif`;
  ctx.fillStyle = '#fdf8ef';
  ctx.fillText(L.halfRepair, 540, y + 54);
  ctx.font = `600 22px 'Inter', -apple-system, sans-serif`;
  ctx.fillStyle = '#f6c453';
  ctx.fillText(L.notPerfect, 540, y + 92);

  // 10 moment tiles: 5 green checkmarks (recovered), 5 muted coral X's (messy)
  const cols = 5;
  const statuses = [true, false, true, false, true, false, true, false, true, false];
  for (let i = 0; i < 10; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const tx = x + 110 + col * 160;
    const ty = y + 185 + row * 130;
    const pop = easeOutBack(clamp((u * 1.6 - i * 0.07) / 0.3, 0, 1));
    if (pop <= 0.02) continue;

    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(pop, pop);
    const ok = statuses[i];
    ctx.fillStyle = ok ? 'rgba(52, 211, 153, 0.22)' : 'rgba(239, 98, 78, 0.18)';
    ctx.strokeStyle = ok ? '#34d399' : '#ef624e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-48, -44, 96, 88, 18);
    ctx.fill();
    ctx.stroke();

    ctx.font = `900 42px 'Inter', -apple-system, sans-serif`;
    ctx.fillStyle = ok ? '#34d399' : '#ef624e';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ok ? '✓' : '×', 0, 2);
    ctx.restore();
  }
  ctx.restore();
}

function drawFourMonthGrowth(ctx, u, L) {
  const x = 100, y = 1220, w = 880, h = 380;
  const p = easeOutCubic(clamp(u / 0.72, 0, 1));
  ctx.save();
  ctx.fillStyle = 'rgba(20, 16, 14, 0.88)';
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 24);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = `800 28px 'Inter', -apple-system, sans-serif`;
  ctx.fillStyle = '#34d399';
  ctx.fillText(L.monthsLater, x + 38, y + 50);
  ctx.font = `600 22px 'Inter', -apple-system, sans-serif`;
  ctx.fillStyle = '#fdf8ef';
  ctx.fillText(L.betterEmotion, x + 38, y + 84);

  const gx = x + 60, gy = y + 125, gw = w - 120, gh = 185;
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1.5;
  for (let r = 0; r <= 3; r++) {
    ctx.beginPath();
    ctx.moveTo(gx, gy + (gh / 3) * r);
    ctx.lineTo(gx + gw, gy + (gh / 3) * r);
    ctx.stroke();
  }

  // Rising emotional regulation curve across M1 -> M4
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const f = (i / 40) * p;
    const px = gx + f * gw;
    const py = gy + gh * (0.86 - 0.72 * Math.pow(f, 0.82));
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Month markers
  ctx.font = `700 20px 'Inter', -apple-system, sans-serif`;
  ctx.fillStyle = 'rgba(245, 240, 232, 0.75)';
  ctx.textAlign = 'center';
  ['M1', 'M2', 'M3', 'M4'].forEach((m, idx) => {
    ctx.fillText(m, gx + (gw / 3) * idx, y + h - 26);
  });
  ctx.restore();
}

function drawShareOutroCard(ctx, u, L) {
  const pop = easeOutBack(clamp(u / 0.35, 0, 1));
  ctx.save();
  ctx.translate(540, 1480);
  ctx.scale(pop, pop);

  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 32;
  ctx.fillStyle = 'rgba(20, 16, 14, 0.92)';
  ctx.strokeStyle = 'rgba(246, 196, 83, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-390, -135, 780, 270, 28);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 32px 'Inter', -apple-system, sans-serif`;
  ctx.fillStyle = '#fdf8ef';
  ctx.fillText(L.shareTitle, 0, -56);

  ctx.font = `600 23px 'Inter', -apple-system, sans-serif`;
  ctx.fillStyle = 'rgba(246, 196, 83, 0.85)';
  ctx.fillText(L.shareHandle, 0, -12);

  // Two clean pill buttons
  const sent = u > 0.35;
  ctx.fillStyle = sent ? '#f6c453' : 'rgba(246, 196, 83, 0.25)';
  ctx.beginPath();
  ctx.roundRect(-300, 34, 275, 68, 34);
  ctx.fill();
  ctx.font = `800 25px 'Inter', -apple-system, sans-serif`;
  ctx.fillStyle = sent ? '#14110f' : '#fdf8ef';
  ctx.fillText(L.sendBtn, -162, 69);

  const fol = u > 0.55;
  ctx.fillStyle = fol ? '#34d399' : 'rgba(52, 211, 153, 0.25)';
  ctx.beginPath();
  ctx.roundRect(25, 34, 275, 68, 34);
  ctx.fill();
  ctx.fillStyle = fol ? '#14110f' : '#fdf8ef';
  ctx.fillText(L.followBtn, 162, 69);
  ctx.restore();
}

export function renderSceneAt(ctx, time, timeline, L_IMG, lang = 'en') {
  const L = COPY[lang] || COPY.en;
  let seg = timeline[timeline.length - 1];
  for (let i = 0; i < timeline.length; i++) {
    if (time >= timeline[i].start && time < timeline[i].end) {
      seg = timeline[i];
      break;
    }
  }
  const u = clamp((time - seg.start) / Math.max(0.25, seg.end - seg.start), 0, 1);
  const e = easeInOutCubic(u);

  ctx.fillStyle = '#14110f';
  ctx.fillRect(0, 0, 1080, 1920);

  switch (seg.id) {
    case 0: // Hook: Living room multi-plane parallax — Mother & Toddler facing each other, emotional wave radiating
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.04, 1.18, e), panX: lerp(-20, 20, e), time });
      drawAnimatedCutout(ctx, L_IMG.mother_stressed, { x: 295, y: 1580, height: 960, time, offset: 0.2 });
      drawAnimatedCutout(ctx, L_IMG.toddler_upset, { x: 790, y: 1600, height: 730, time, offset: 1.5 });
      drawEmotionalWaves(ctx, { x0: 410, y0: 1020, x1: 685, y1: 1120, time, stressed: true });
      drawForegroundProp(ctx, L_IMG.fg_blocks_table, { panX: lerp(-20, 20, e), time });
      drawDustMotes(ctx, time, 20);
      break;

    case 1: // Tighter push-in on toddler absorbing emotional state before actions
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.18, 1.36, e), panX: 30, time, dim: 0.14 });
      drawAnimatedCutout(ctx, L_IMG.mother_stressed, { x: 225, y: 1620, height: 1040, time, alpha: 0.85 });
      drawAnimatedCutout(ctx, L_IMG.toddler_upset, { x: 710, y: 1650, height: 860, time, offset: 1.1 });
      drawEmotionalWaves(ctx, { x0: 360, y0: 1040, x1: 620, y1: 1120, time, stressed: true });
      break;

    case 2: // Young child cannot calm their own brain yet — circular cutaway into developing child brain
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.12, 1.24, e), dim: 0.58, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_upset, { x: 540, y: 1680, height: 820, time, alpha: 0.55 });
      drawLensCutaway(ctx, L_IMG.brain_child, {
        cx: 540, cy: 860, radius: 295, progress: u * 2.2,
        ringColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.28)', time,
      });
      break;

    case 3: // Regions for intense emotions take years to develop
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.24, 1.34, e), dim: 0.72, time });
      drawLensCutaway(ctx, L_IMG.brain_child, {
        cx: 540, cy: 860, radius: 315, progress: 1,
        ringColor: '#f59e0b', glowColor: 'rgba(245, 158, 11, 0.34)', time, pulseScale: 0.04,
      });
      drawCleanLabel(ctx, 540, 1340, L.developingFront, '#f6c453', L.yearsToGrow);
      break;

    case 4: // Kids rely on steadiness of adults around them — calm mother & toddler with sky-blue wave
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.04, 1.18, e), panX: lerp(20, -20, e), time });
      drawAnimatedCutout(ctx, L_IMG.mother_calm, { x: 300, y: 1580, height: 960, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_upset, { imgB: L_IMG.toddler_calm, blend: e, x: 785, y: 1600, height: 730, time, offset: 1.2 });
      drawEmotionalWaves(ctx, { x0: 415, y0: 1020, x1: 685, y1: 1120, time, stressed: false });
      drawForegroundProp(ctx, L_IMG.fg_blocks_table, { panX: lerp(20, -20, e), time });
      drawCleanLabel(ctx, 540, 1545, L.adultCalm, '#56bce4');
      break;

    case 5: // Doesn't take a single spoken word — quiet close-up on calm face + soft comforting hand entering
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.16, 1.32, e), time, dim: 0.16 });
      drawAnimatedCutout(ctx, L_IMG.mother_calm, { x: 310, y: 1620, height: 1020, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_calm, { x: 780, y: 1620, height: 790, time, offset: 0.8 });
      drawAnimatedCutout(ctx, L_IMG.hand_comfort, {
        x: lerp(240, 470, easeOutCubic(u)), y: 1470, height: 340, time, shadow: false, breathAmp: 0.005,
      });
      break;

    case 6: // Study: mothers placed under stress in one room, baby in separate room
      drawBackdropLayer(ctx, L_IMG.bg_split_rooms, { zoom: lerp(1.04, 1.16, e), time });
      drawAnimatedCutout(ctx, L_IMG.mother_stressed, { x: 265, y: 1540, height: 840, time, vibeAmp: 2.2 });
      drawAnimatedCutout(ctx, L_IMG.baby, { x: 815, y: 1540, height: 610, time, offset: 1.4 });
      drawCleanLabel(ctx, 270, 560, L.stressRoom, '#ef624e');
      drawCleanLabel(ctx, 810, 560, L.babyRoom, '#56bce4');
      break;

    case 7: // Tight focus on stressed mother's pounding heart in the separate room
      drawBackdropLayer(ctx, L_IMG.bg_split_rooms, { zoom: lerp(1.16, 1.34, e), panX: -50 * e, dim: 0.45, time, vibeAmp: 2.4 });
      drawAnimatedCutout(ctx, L_IMG.mother_stressed, { x: 320, y: 1600, height: 920, time, vibeAmp: 2.0 });
      drawLensCutaway(ctx, L_IMG.heart_anatomy, {
        cx: 720, cy: 960, radius: 225, progress: u * 2.2,
        ringColor: '#ef624e', glowColor: 'rgba(239, 98, 78, 0.34)', time, pulseScale: 0.08,
      });
      drawCleanLabel(ctx, 540, 1520, L.separateRoom, '#ef624e');
      break;

    case 8: // Reunited! Baby's body physically mirrors the exact stress (Dual ECG locking together)
      drawBackdropLayer(ctx, L_IMG.bg_study_room, { zoom: lerp(1.04, 1.18, e), time, dim: 0.25 });
      drawAnimatedCutout(ctx, L_IMG.mother_stressed, { x: 325, y: 1360, height: 780, time, vibeAmp: 1.6 });
      drawAnimatedCutout(ctx, L_IMG.baby, { x: 760, y: 1360, height: 590, time, vibeAmp: u > 0.3 ? 1.8 : 0 });
      drawEmotionalWaves(ctx, { x0: 430, y0: 940, x1: 660, y1: 1020, time, stressed: true });
      drawDualECGStrip(ctx, { time, syncProgress: u, momLabel: L.momPulse, babyLabel: L.babyPulse });
      drawCleanLabel(ctx, 540, 520, L.reunited, '#ef624e');
      break;

    case 9: // Hard moment hits — child isn't just listening to words
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.06, 1.24, e), time, dim: 0.18, vibeAmp: 1.5 });
      drawAnimatedCutout(ctx, L_IMG.mother_stressed, { x: 295, y: 1580, height: 960, time, vibeAmp: 1.4 });
      drawAnimatedCutout(ctx, L_IMG.toddler_upset, { x: 785, y: 1600, height: 750, time, vibeAmp: 1.4 });
      drawForegroundProp(ctx, L_IMG.fg_blocks_table, { time });
      break;

    case 10: // Reading signals coming from your body — heart cutaway + wave radiating
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.16, 1.32, e), dim: 0.52, time });
      drawAnimatedCutout(ctx, L_IMG.mother_stressed, { imgB: L_IMG.mother_calm, blend: e * 0.5, x: 260, y: 1620, height: 920, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_upset, { x: 820, y: 1620, height: 740, time });
      drawLensCutaway(ctx, L_IMG.heart_anatomy, {
        cx: 540, cy: 960, radius: 220, progress: u * 2.0,
        ringColor: '#f6c453', glowColor: 'rgba(246, 196, 83, 0.25)', time, pulseScale: 0.05,
      });
      drawCleanLabel(ctx, 540, 1495, L.bodySignals, '#f6c453');
      break;

    case 11: // When you stay grounded — mother shifts to calm, live calming blueprint streams to child's brain
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.04, 1.20, e), time });
      drawAnimatedCutout(ctx, L_IMG.mother_stressed, { imgB: L_IMG.mother_calm, blend: clamp(u * 1.8, 0, 1), x: 300, y: 1580, height: 960, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_upset, { imgB: L_IMG.toddler_calm, blend: clamp((u - 0.2) * 1.6, 0, 1), x: 785, y: 1600, height: 740, time });
      drawEmotionalWaves(ctx, { x0: 415, y0: 990, x1: 685, y1: 1090, time, stressed: false });
      drawCleanLabel(ctx, 540, 1545, L.blueprint, '#56bce4');
      break;

    case 12: // Adult calm brain blueprint -> Child developing brain copying the pattern
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.06, 1.22, e), dim: 0.72, time });
      drawLensCutaway(ctx, L_IMG.brain_adult, {
        cx: 295, cy: 910, radius: 205, progress: 1,
        ringColor: '#56bce4', glowColor: 'rgba(86, 188, 228, 0.3)', time,
      });
      drawLensCutaway(ctx, L_IMG.brain_child, {
        cx: 785, cy: 910, radius: 205, progress: 1,
        ringColor: '#f6c453', glowColor: 'rgba(246, 196, 83, 0.3)', time,
      });
      drawEmotionalWaves(ctx, { x0: 470, y0: 910, x1: 610, y1: 910, time, stressed: false, count: 4 });
      drawCleanLabel(ctx, 540, 1340, L.blueprint, '#56bce4');
      break;

    case 13: // Repeat enough times -> becomes their own self-calming skill
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.08, 1.24, e), dim: 0.56, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_calm, { x: 540, y: 1640, height: 840, time });
      drawLensCutaway(ctx, L_IMG.brain_adult, {
        cx: 540, cy: 740, radius: 235, progress: u * 2.0,
        ringColor: '#34d399', glowColor: 'rgba(52, 211, 153, 0.28)', time,
      });
      drawCleanLabel(ctx, 540, 1525, L.selfSkill, '#34d399');
      break;

    case 14: // You don't have to get it right every time
      drawBackdropLayer(ctx, L_IMG.bg_study_room, { zoom: lerp(1.04, 1.18, e), time, dim: 0.16 });
      drawAnimatedCutout(ctx, L_IMG.mother_stressed, { imgB: L_IMG.mother_calm, blend: e, x: 320, y: 1580, height: 940, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_calm, { x: 775, y: 1600, height: 730, time });
      drawCleanLabel(ctx, 540, 1540, L.notPerfect, '#f6c453');
      break;

    case 15: // Researchers observed mothers with their 3-year-olds in study room
      drawBackdropLayer(ctx, L_IMG.bg_study_room, { zoom: lerp(1.06, 1.22, e), panX: lerp(-20, 20, e), time });
      drawAnimatedCutout(ctx, L_IMG.mother_calm, { x: 315, y: 1580, height: 930, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_upset, { imgB: L_IMG.toddler_calm, blend: e, x: 775, y: 1600, height: 730, time });
      drawForegroundProp(ctx, L_IMG.fg_blocks_table, { panX: lerp(-20, 20, e), time });
      break;

    case 16: // Only recovered smoothly after about half of tough moments (50% check/X grid)
      drawBackdropLayer(ctx, L_IMG.bg_study_room, { zoom: lerp(1.08, 1.20, e), dim: 0.56, time });
      drawAnimatedCutout(ctx, L_IMG.mother_calm, { x: 300, y: 1180, height: 680, time, alpha: 0.82 });
      drawAnimatedCutout(ctx, L_IMG.toddler_calm, { x: 780, y: 1180, height: 550, time, alpha: 0.82 });
      drawHalfRepairGrid(ctx, u, L);
      break;

    case 17: // Kids whose mothers repaired & steadied more often
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.04, 1.22, e), time });
      drawAnimatedCutout(ctx, L_IMG.mother_calm, { x: 310, y: 1580, height: 960, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_calm, { x: 775, y: 1600, height: 740, time });
      drawAnimatedCutout(ctx, L_IMG.hand_comfort, {
        x: lerp(280, 480, easeOutCubic(u)), y: 1465, height: 330, time, shadow: false,
      });
      drawEmotionalWaves(ctx, { x0: 420, y0: 990, x1: 680, y1: 1090, time, stressed: false });
      break;

    case 18: // Handled their emotions noticeably better 4 months later
      drawBackdropLayer(ctx, L_IMG.bg_living_room, { zoom: lerp(1.06, 1.20, e), dim: 0.52, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_calm, { x: 540, y: 1220, height: 700, time });
      drawFourMonthGrowth(ctx, u, L);
      break;

    case 19: // Year after year, the calm they borrow from you...
      drawBackdropLayer(ctx, L_IMG.bg_golden_park, { zoom: lerp(1.04, 1.20, e), panX: lerp(-25, 25, e), time });
      drawAnimatedCutout(ctx, L_IMG.mother_calm, { x: 310, y: 1600, height: 950, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_calm, { x: 765, y: 1610, height: 760, time });
      drawEmotionalWaves(ctx, { x0: 420, y0: 1010, x1: 670, y1: 1110, time, stressed: false });
      drawDustMotes(ctx, time, 28, 'rgba(255, 232, 168, 0.65)');
      break;

    case 20: // ...becomes the calm they can build on their own (glowing calm brain)
      drawBackdropLayer(ctx, L_IMG.bg_golden_park, { zoom: lerp(1.16, 1.32, e), dim: 0.48, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_calm, { x: 540, y: 1680, height: 860, time });
      drawLensCutaway(ctx, L_IMG.brain_adult, {
        cx: 540, cy: 760, radius: 245, progress: u * 2.2,
        ringColor: '#f6c453', glowColor: 'rgba(246, 196, 83, 0.34)', time,
      });
      drawCleanLabel(ctx, 540, 1540, L.borrowedToOwn, '#f6c453');
      drawDustMotes(ctx, time, 32, 'rgba(255, 232, 168, 0.7)');
      break;

    case 21: // Send to a parent doing their best + Follow outro
    default:
      drawBackdropLayer(ctx, L_IMG.bg_golden_park, { zoom: lerp(1.06, 1.18, e), dim: 0.34, time });
      drawAnimatedCutout(ctx, L_IMG.mother_calm, { x: 325, y: 1360, height: 780, time });
      drawAnimatedCutout(ctx, L_IMG.toddler_calm, { x: 755, y: 1360, height: 620, time });
      drawShareOutroCard(ctx, u, L);
      drawDustMotes(ctx, time, 26);
      break;
  }

  drawSoftVignette(ctx, 0.32);
}
