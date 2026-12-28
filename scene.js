import * as THREE from './three.module.min.js';

const SCREEN_W = 1400;
const SCREEN_H = 875;
const PHONE_W = 480;
const PHONE_H = 960;
const STAGE_COUNT = 5;
const TAU = Math.PI * 2;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

async function loadFonts() {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('400 80px Newsreader'),
      document.fonts.load('500 24px Newsreader'),
      document.fonts.load('400 20px Archivo'),
      document.fonts.load('500 20px Archivo'),
      document.fonts.load('600 20px Archivo'),
    ]);
    await document.fonts.ready;
  } catch {
    /* canvas text falls back to system fonts */
  }
}

function makeTexture(width, height, draw, renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  return texture;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function fillRoundRect(ctx, x, y, w, h, r, fill) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRoundRect(ctx, x, y, w, h, r, stroke, lineWidth = 1) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawCover(ctx, img, x, y, w, h) {
  if (!img) {
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#D8C7B0');
    g.addColorStop(0.55, '#B79B7A');
    g.addColorStop(1, '#6F5A45');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    return;
  }
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (img.width - sw) / 2;
  const sy = (img.height - sh) / 2;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawNav(ctx, w, { light = true } = {}) {
  const bone = '#F4F1EA';
  const forest = '#143D33';
  const ink = light ? bone : forest;
  const linkColor = light ? 'rgba(244,241,234,0.86)' : 'rgba(27,29,27,0.72)';
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  ctx.font = "500 30px 'Newsreader', Georgia, serif";
  ctx.fillText('HARTWELL & CO.', 64, 62);

  const links = ['Projects', 'Studio', 'Journal', 'Contact'];
  ctx.font = "500 16px 'Archivo', sans-serif";
  ctx.fillStyle = linkColor;
  let right = w - 64 - 140 - 36;
  for (let i = links.length - 1; i >= 0; i--) {
    const tw = ctx.measureText(links[i]).width;
    ctx.fillText(links[i], right - tw, 62);
    right -= tw + 34;
  }

  const bx = w - 64 - 140;
  fillRoundRect(ctx, bx, 38, 140, 46, 4, light ? bone : forest);
  ctx.fillStyle = light ? forest : bone;
  ctx.font = "600 16px 'Archivo', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('Enquire', bx + 70, 62);
  ctx.restore();
}

function drawStatusCard(ctx, w, h, stage) {
  const cw = 360;
  const ch = 150;
  const x = w - 64 - cw;
  const y = h - 64 - ch;
  ctx.save();
  ctx.shadowColor = 'rgba(8, 28, 23, 0.35)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  fillRoundRect(ctx, x, y, cw, ch, 12, '#FBF9F5');
  ctx.restore();

  ctx.fillStyle = '#2E7D5B';
  ctx.beginPath();
  ctx.arc(x + 28, y + 36, 5, 0, TAU);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#143D33';
  ctx.font = "600 16px 'Archivo', sans-serif";
  ctx.fillText(stage === 4 ? 'Site ready' : 'New enquiry', x + 44, y + 36);

  ctx.fillStyle = '#1B1D1B';
  ctx.font = "500 15px 'Archivo', sans-serif";
  ctx.fillText(stage === 4 ? 'Complete files, ready to publish.' : 'Kitchen commission — Hartwell & Co.', x + 24, y + 76);

  ctx.fillStyle = '#5E625C';
  ctx.font = "400 13px 'Archivo', sans-serif";
  ctx.fillText(stage === 4 ? 'Yours to host anywhere.' : 'Form, CRM and reply today', x + 24, y + 104);

  const pill = stage === 4 ? 'Handover' : 'Connected';
  ctx.font = "600 11px 'Archivo', sans-serif";
  const pw = ctx.measureText(pill).width + 20;
  fillRoundRect(ctx, x + cw - 24 - pw, y + ch - 38, pw, 24, 12, stage === 4 ? '#143D33' : '#EAE5DA');
  ctx.fillStyle = stage === 4 ? '#F4F1EA' : '#143D33';
  ctx.textAlign = 'center';
  ctx.fillText(pill, x + cw - 24 - pw / 2, y + ch - 25);
}

function drawPolishedScreen(ctx, w, h, image, stage) {
  drawCover(ctx, image, 0, 0, w, h);

  let g = ctx.createLinearGradient(0, 0, w * 0.82, 0);
  g.addColorStop(0, 'rgba(8, 28, 23, 0.84)');
  g.addColorStop(0.42, 'rgba(8, 28, 23, 0.58)');
  g.addColorStop(0.72, 'rgba(8, 28, 23, 0.18)');
  g.addColorStop(1, 'rgba(8, 28, 23, 0.02)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  g = ctx.createLinearGradient(0, h * 0.55, 0, h);
  g.addColorStop(0, 'rgba(8, 28, 23, 0)');
  g.addColorStop(1, 'rgba(8, 28, 23, 0.62)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  g = ctx.createLinearGradient(0, 0, 0, 150);
  g.addColorStop(0, 'rgba(8, 28, 23, 0.55)');
  g.addColorStop(1, 'rgba(8, 28, 23, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, 150);

  drawNav(ctx, w, { light: true });

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = 'rgba(244,241,234,0.82)';
  ctx.font = "500 17px 'Archivo', sans-serif";
  ctx.fillText('Bespoke joinery and interiors', 72, 270);

  ctx.fillStyle = '#F4F1EA';
  ctx.font = "400 96px 'Newsreader', Georgia, serif";
  ctx.fillText('Spaces made', 68, 365);
  ctx.fillText('to last.', 68, 455);

  ctx.fillStyle = 'rgba(244,241,234,0.86)';
  ctx.font = "400 21px 'Archivo', sans-serif";
  ctx.fillText('Hand-built kitchens, staircases and furniture', 72, 520);
  ctx.fillText('for homes that are meant to be lived in.', 72, 550);

  fillRoundRect(ctx, 72, 612, 214, 56, 4, '#F4F1EA');
  ctx.fillStyle = '#143D33';
  ctx.font = "600 18px 'Archivo', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('Start a project', 72 + 107, 646);

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(244,241,234,0.9)';
  ctx.font = "500 17px 'Archivo', sans-serif";
  ctx.fillText('View our work', 322, 646);

  ctx.strokeStyle = 'rgba(244,241,234,0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(448, 640);
  ctx.lineTo(466, 640);
  ctx.moveTo(460, 634);
  ctx.lineTo(466, 640);
  ctx.lineTo(460, 646);
  ctx.stroke();

  ctx.fillStyle = 'rgba(244,241,234,0.72)';
  ctx.font = "500 14px 'Archivo', sans-serif";
  ctx.fillText('Recent project — Oak, lime plaster and light', 72, 820);
  ctx.restore();

  if (stage === 3 || stage === 4) drawStatusCard(ctx, w, h, stage);
}

function drawWireframeScreen(ctx, w, h) {
  ctx.fillStyle = '#F6F2EA';
  ctx.fillRect(0, 0, w, h);

  fillRoundRect(ctx, 64, 48, 190, 20, 4, '#D8D2C5');
  const navWidths = [70, 58, 64, 70];
  let nx = w - 64 - 140 - 36;
  for (let i = navWidths.length - 1; i >= 0; i--) {
    fillRoundRect(ctx, nx - navWidths[i], 52, navWidths[i], 12, 3, '#D8D2C5');
    nx -= navWidths[i] + 34;
  }
  fillRoundRect(ctx, w - 64 - 140, 38, 140, 46, 4, '#143D33');

  fillRoundRect(ctx, 72, 250, 190, 12, 3, '#C9C2B4');
  fillRoundRect(ctx, 72, 300, 520, 58, 6, '#D8D2C5');
  fillRoundRect(ctx, 72, 372, 420, 58, 6, '#D8D2C5');
  fillRoundRect(ctx, 72, 470, 460, 12, 3, '#D8D2C5');
  fillRoundRect(ctx, 72, 496, 390, 12, 3, '#D8D2C5');
  fillRoundRect(ctx, 72, 522, 430, 12, 3, '#D8D2C5');
  fillRoundRect(ctx, 72, 590, 200, 54, 4, '#143D33');

  const ix = 760;
  const iy = 150;
  const iw = 560;
  const ih = 560;
  fillRoundRect(ctx, ix, iy, iw, ih, 8, '#E4DFD4');
  strokeRoundRect(ctx, ix, iy, iw, ih, 8, '#C9C2B4', 2);
  ctx.strokeStyle = '#C9C2B4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ix, iy);
  ctx.lineTo(ix + iw, iy + ih);
  ctx.moveTo(ix + iw, iy);
  ctx.lineTo(ix, iy + ih);
  ctx.stroke();

  fillRoundRect(ctx, 72, 790, 240, 10, 3, '#D8D2C5');
  fillRoundRect(ctx, w - 64 - 180, 790, 180, 10, 3, '#D8D2C5');
}

function drawStructureScreen(ctx, w, h) {
  ctx.fillStyle = '#F6F2EA';
  ctx.fillRect(0, 0, w, h);
  drawNav(ctx, w, { light: false });

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#7A2E2A';
  ctx.font = "500 17px 'Archivo', sans-serif";
  ctx.fillText('Bespoke joinery and interiors', 72, 270);

  ctx.fillStyle = '#143D33';
  ctx.font = "400 92px 'Newsreader', Georgia, serif";
  ctx.fillText('Spaces made', 68, 365);
  ctx.fillText('to last.', 68, 455);

  ctx.fillStyle = '#5E625C';
  ctx.font = "400 21px 'Archivo', sans-serif";
  ctx.fillText('Hand-built kitchens, staircases and furniture', 72, 520);
  ctx.fillText('for homes that are meant to be lived in.', 72, 550);

  fillRoundRect(ctx, 72, 612, 214, 56, 4, '#143D33');
  ctx.fillStyle = '#F4F1EA';
  ctx.font = "600 18px 'Archivo', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('Start a project', 72 + 107, 646);
  ctx.restore();

  const ix = 760;
  const iy = 150;
  const iw = 560;
  const ih = 560;
  ctx.save();
  roundRectPath(ctx, ix, iy, iw, ih, 8);
  ctx.clip();
  const g = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
  g.addColorStop(0, '#E7DCCB');
  g.addColorStop(1, '#C9B79E');
  ctx.fillStyle = g;
  ctx.fillRect(ix, iy, iw, ih);

  ctx.fillStyle = 'rgba(20, 61, 51, 0.18)';
  ctx.beginPath();
  ctx.moveTo(ix + 150, iy + ih);
  ctx.lineTo(ix + 150, iy + 300);
  ctx.arc(ix + 280, iy + 300, 130, Math.PI, TAU, false);
  ctx.lineTo(ix + 410, iy + ih);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 248, 235, 0.35)';
  ctx.beginPath();
  ctx.moveTo(ix + 360, iy);
  ctx.lineTo(ix + 520, iy);
  ctx.lineTo(ix + 330, iy + ih);
  ctx.lineTo(ix + 170, iy + ih);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(27,29,27,0.62)';
  ctx.font = "500 14px 'Archivo', sans-serif";
  ctx.fillText('Image direction', ix + 24, iy + ih - 24);
  ctx.fillStyle = '#5E625C';
  ctx.fillText('Copy and structure — first pass', 72, 820);
  ctx.restore();
}

function drawPhoneScreen(ctx, w, h, image) {
  drawCover(ctx, image, 0, 0, w, h);

  let g = ctx.createLinearGradient(0, h * 0.25, 0, h);
  g.addColorStop(0, 'rgba(8, 28, 23, 0)');
  g.addColorStop(0.55, 'rgba(8, 28, 23, 0.55)');
  g.addColorStop(1, 'rgba(8, 28, 23, 0.92)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  g = ctx.createLinearGradient(0, 0, 0, 160);
  g.addColorStop(0, 'rgba(8, 28, 23, 0.6)');
  g.addColorStop(1, 'rgba(8, 28, 23, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, 160);

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F4F1EA';
  ctx.font = "500 22px 'Newsreader', Georgia, serif";
  ctx.fillText('HARTWELL & CO.', 28, 62);

  ctx.strokeStyle = '#F4F1EA';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w - 54, 54);
  ctx.lineTo(w - 28, 54);
  ctx.moveTo(w - 54, 64);
  ctx.lineTo(w - 28, 64);
  ctx.stroke();

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#F4F1EA';
  ctx.font = "400 48px 'Newsreader', Georgia, serif";
  ctx.fillText('Spaces made', 28, 640);
  ctx.fillText('to last.', 28, 690);

  ctx.fillStyle = 'rgba(244,241,234,0.84)';
  ctx.font = "400 16px 'Archivo', sans-serif";
  ctx.fillText('Hand-built kitchens, staircases', 28, 734);
  ctx.fillText('and furniture for homes meant', 28, 756);
  ctx.fillText('to be lived in.', 28, 778);

  fillRoundRect(ctx, 28, 806, 200, 48, 4, '#F4F1EA');
  ctx.fillStyle = '#143D33';
  ctx.font = "600 15px 'Archivo', sans-serif";
  ctx.textAlign = 'center';
  ctx.fillText('Start a project', 128, 835);

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(244,241,234,0.65)';
  ctx.font = "500 11px 'Archivo', sans-serif";
  ctx.fillText('Recent project — Oak and lime plaster', 28, 918);
  ctx.restore();

  fillRoundRect(ctx, w / 2 - 34, 14, 68, 18, 9, 'rgba(8, 28, 23, 0.85)');
}

function drawKey(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  fillRoundRect(ctx, x, y, w, h, 8, '#1E4238');
  ctx.restore();

  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0.09)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.02)');
  g.addColorStop(1, 'rgba(0,0,0,0.12)');
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fillStyle = g;
  ctx.fill();
  strokeRoundRect(ctx, x + 1, y + 1, w - 2, h - 2, 7, 'rgba(255,255,255,0.06)', 1);
}

function drawKeyboardTexture(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#15382F');
  g.addColorStop(1, '#0E2922');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, w - 2, h - 2);

  const rows = [
    { count: 14, y: 34, h: 56 },
    { count: 14, y: 100, h: 56 },
    { count: 13, y: 166, h: 56 },
    { count: 12, y: 232, h: 56 },
    { count: 8, y: 298, h: 56, space: true },
  ];
  const gap = 8;
  const margin = 54;

  for (const row of rows) {
    if (row.space) {
      const kw = 64;
      let x = margin;
      for (let i = 0; i < 4; i++) {
        drawKey(ctx, x, row.y, kw, row.h);
        x += kw + gap;
      }
      const spaceW = w - margin * 2 - (kw + gap) * 7 - gap;
      drawKey(ctx, x, row.y, spaceW, row.h);
      x += spaceW + gap;
      for (let i = 0; i < 3; i++) {
        drawKey(ctx, x, row.y, kw, row.h);
        x += kw + gap;
      }
    } else {
      const totalGap = (row.count - 1) * gap;
      const kw = (w - margin * 2 - totalGap) / row.count;
      let x = margin;
      for (let i = 0; i < row.count; i++) {
        drawKey(ctx, x, row.y, kw, row.h);
        x += kw + gap;
      }
    }
  }

  const bg = ctx.createLinearGradient(0, h - 110, 0, h);
  bg.addColorStop(0, 'rgba(8, 24, 20, 0)');
  bg.addColorStop(1, 'rgba(8, 24, 20, 0.5)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, h - 110, w, 110);
}

function drawReflectionTexture(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, 'rgba(255,255,255,0.28)');
  g.addColorStop(0.28, 'rgba(255,255,255,0.08)');
  g.addColorStop(0.5, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.15, 0);
  ctx.rotate(-0.35);
  const band = ctx.createLinearGradient(0, 0, 0, h);
  band.addColorStop(0, 'rgba(255,255,255,0)');
  band.addColorStop(0.45, 'rgba(255,255,255,0.12)');
  band.addColorStop(0.55, 'rgba(255,255,255,0.12)');
  band.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = band;
  ctx.fillRect(0, -h, w * 0.5, h * 3);
  ctx.restore();
}

function drawGlowTexture(ctx, w, h) {
  const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255, 220, 170, 0.35)');
  g.addColorStop(0.45, 'rgba(255, 220, 170, 0.12)');
  g.addColorStop(1, 'rgba(255, 220, 170, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const rr = Math.min(r, w / 2, h / 2);
  s.moveTo(x + rr, y);
  s.lineTo(x + w - rr, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rr);
  s.lineTo(x + w, y + h - rr);
  s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  s.lineTo(x + rr, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rr);
  s.lineTo(x, y + rr);
  s.quadraticCurveTo(x, y, x + rr, y);
  return s;
}

function roundedSlab(w, h, depth, r, bevel = 0.02) {
  const shape = roundedRectShape(w, h, r);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

function archShape(w, h) {
  const s = new THREE.Shape();
  const half = w / 2;
  const straight = h - half;
  s.moveTo(-half, 0);
  s.lineTo(-half, straight);
  s.absarc(0, straight, half, Math.PI, 0, true);
  s.lineTo(half, 0);
  s.closePath();
  return s;
}

export async function createDeviceScene({ canvas, variant = 'hero', imageUrl = 'client-interior.jpg' }) {
  if (!canvas) return null;

  const [image] = await Promise.all([
    loadImage(imageUrl).catch(() => null),
    loadFonts(),
  ]);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const target = new THREE.Vector3(0, 1.9, 0);
  const basePos = new THREE.Vector3(4.2, 3.6, 9.2);

  const makeScreenTexture = (stage) => makeTexture(SCREEN_W, SCREEN_H, (ctx, w, h) => {
    if (stage === 0) drawWireframeScreen(ctx, w, h);
    else if (stage === 1) drawStructureScreen(ctx, w, h);
    else drawPolishedScreen(ctx, w, h, image, stage);
  }, renderer);

  const screenTextures = [];
  if (variant === 'process') {
    for (let i = 0; i < STAGE_COUNT; i++) screenTextures.push(makeScreenTexture(i));
  } else {
    const finalTexture = makeScreenTexture(4);
    for (let i = 0; i < STAGE_COUNT; i++) screenTextures.push(finalTexture);
  }

  const phoneTexture = makeTexture(PHONE_W, PHONE_H, (ctx, w, h) => drawPhoneScreen(ctx, w, h, image), renderer);
  const keyboardTexture = makeTexture(1200, 480, drawKeyboardTexture, renderer);
  const reflectionTexture = makeTexture(512, 512, drawReflectionTexture, renderer);
  const glowTexture = makeTexture(512, 512, drawGlowTexture, renderer);

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x0F3A31,
    roughness: 0.4,
    metalness: 0.45,
    clearcoat: 0.2,
    clearcoatRoughness: 0.4,
  });
  const bezelMat = new THREE.MeshStandardMaterial({ color: 0x070A09, roughness: 0.3, metalness: 0.2 });
  const keyboardMat = new THREE.MeshStandardMaterial({ map: keyboardTexture, roughness: 0.55, metalness: 0.2 });
  const trackpadMat = new THREE.MeshStandardMaterial({ color: 0x1A3B32, roughness: 0.3, metalness: 0.5 });
  const archMat = new THREE.MeshStandardMaterial({ color: 0x2B5B4A, roughness: 0.82, metalness: 0.05 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x0A2620, roughness: 0.95, metalness: 0.0 });
  const screenMatA = new THREE.MeshBasicMaterial({ map: screenTextures[0], toneMapped: false });
  const screenMatB = new THREE.MeshBasicMaterial({
    map: screenTextures[0],
    transparent: true,
    opacity: 0,
    toneMapped: false,
    depthWrite: false,
  });
  const phoneScreenMat = new THREE.MeshBasicMaterial({ map: phoneTexture, toneMapped: false });
  const reflectionMat = new THREE.MeshBasicMaterial({
    map: reflectionTexture,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTexture,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.76, 0.16, 64), plinthMat);
  plinth.position.y = 0.08;
  plinth.receiveShadow = true;
  scene.add(plinth);

  const archGeo = new THREE.ExtrudeGeometry(archShape(4.2, 4.2), {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 32,
  });
  archGeo.translate(0, 0, -0.14);
  const arch = new THREE.Mesh(archGeo, archMat);
  arch.position.set(0, 0.16, -1.9);
  arch.rotation.y = 0.06;
  arch.castShadow = true;
  arch.receiveShadow = true;
  scene.add(arch);

  const glow = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), glowMat);
  glow.position.set(0, 2.2, -3.4);
  scene.add(glow);

  const laptop = new THREE.Group();
  const baseW = 3.5;
  const baseD = 2.35;
  const baseT = 0.09;
  const lidW = 3.5;
  const lidH = 2.25;
  const lidT = 0.075;

  const base = new THREE.Mesh(roundedSlab(baseW, baseD, baseT, 0.14, 0.02), bodyMat);
  base.rotation.x = -Math.PI / 2;
  base.position.y = baseT / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  laptop.add(base);

  const keyboard = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.2), keyboardMat);
  keyboard.rotation.x = -Math.PI / 2;
  keyboard.position.set(0, baseT + 0.002, -0.45);
  keyboard.receiveShadow = true;
  laptop.add(keyboard);

  const trackpad = new THREE.Mesh(roundedSlab(1.1, 0.62, 0.012, 0.08, 0.004), trackpadMat);
  trackpad.rotation.x = -Math.PI / 2;
  trackpad.position.set(0, baseT + 0.006, 0.62);
  trackpad.receiveShadow = true;
  laptop.add(trackpad);

  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 3.3, 24), bezelMat);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, baseT, -baseD / 2);
  hinge.castShadow = true;
  laptop.add(hinge);

  const lid = new THREE.Group();
  lid.position.set(0, baseT, -baseD / 2);
  lid.rotation.x = -0.16;
  laptop.add(lid);

  const lidMesh = new THREE.Mesh(roundedSlab(lidW, lidH, lidT, 0.14, 0.02), bodyMat);
  lidMesh.position.set(0, lidH / 2, 0);
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  lid.add(lidMesh);

  const bezel = new THREE.Mesh(new THREE.PlaneGeometry(3.36, 2.13), bezelMat);
  bezel.position.set(0, lidH / 2, lidT / 2 + 0.001);
  lid.add(bezel);

  const screenA = new THREE.Mesh(new THREE.PlaneGeometry(3.28, 2.05), screenMatA);
  screenA.position.set(0, lidH / 2, lidT / 2 + 0.004);
  screenA.renderOrder = 2;
  lid.add(screenA);

  const screenB = new THREE.Mesh(new THREE.PlaneGeometry(3.28, 2.05), screenMatB);
  screenB.position.set(0, lidH / 2, lidT / 2 + 0.005);
  screenB.renderOrder = 3;
  lid.add(screenB);

  const reflection = new THREE.Mesh(new THREE.PlaneGeometry(3.28, 2.05), reflectionMat);
  reflection.position.set(0, lidH / 2, lidT / 2 + 0.008);
  reflection.renderOrder = 4;
  lid.add(reflection);

  laptop.position.set(-0.15, 0.16, 0);
  laptop.rotation.y = 0.22;
  laptop.scale.setScalar(1.12);
  scene.add(laptop);

  const phone = new THREE.Group();
  const phoneW = 0.92;
  const phoneH = 1.82;
  const phoneT = 0.075;

  const phoneBody = new THREE.Mesh(roundedSlab(phoneW, phoneH, phoneT, 0.14, 0.02), bodyMat);
  phoneBody.position.set(0, phoneH / 2, 0);
  phoneBody.castShadow = true;
  phoneBody.receiveShadow = true;
  phone.add(phoneBody);

  const phoneBezel = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.72), bezelMat);
  phoneBezel.position.set(0, phoneH / 2, phoneT / 2 + 0.001);
  phone.add(phoneBezel);

  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.64), phoneScreenMat);
  phoneScreen.position.set(0, phoneH / 2, phoneT / 2 + 0.004);
  phone.add(phoneScreen);

  const phoneReflection = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.64), reflectionMat);
  phoneReflection.position.set(0, phoneH / 2, phoneT / 2 + 0.007);
  phoneReflection.renderOrder = 4;
  phone.add(phoneReflection);

  phone.position.set(2.35, 0.16, 0.55);
  phone.rotation.set(-0.06, 0.38, 0.02);
  phone.scale.setScalar(0.85);
  scene.add(phone);

  const hemi = new THREE.HemisphereLight(0xfff4e6, 0x0a1f1a, 0.5);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xffffff, 1.8);
  key.position.set(4.5, 7.5, 6.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 30;
  key.shadow.camera.left = -6;
  key.shadow.camera.right = 6;
  key.shadow.camera.top = 7;
  key.shadow.camera.bottom = -3;
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0x9fc4b8, 0.9);
  fill.position.set(-5, 3, 4);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xffd9a0, 0.8);
  rim.position.set(-3, 5, -5);
  scene.add(rim);

  const state = { visible: true, ready: false };
  let progress = 0;
  let targetStage = variant === 'process' ? 0 : 4;
  let toStage = targetStage;
  let mix = 1;
  let transitionStart = 0;
  const transitionDuration = 520;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  if (variant === 'process') {
    screenMatA.map = screenTextures[0];
    screenMatA.needsUpdate = true;
    screenMatB.map = screenTextures[0];
    screenMatB.needsUpdate = true;
    screenMatB.opacity = 0;
  } else {
    screenMatA.map = screenTextures[4];
    screenMatA.needsUpdate = true;
  }

  function fitCamera() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const aspect = w / h;
    const pos = basePos.clone();
    if (aspect < 1.12) {
      const scale = 1.12 / Math.max(aspect, 0.7);
      pos.sub(target).multiplyScalar(scale).add(target);
    }
    camera.position.copy(pos);
    camera.lookAt(target);
  }

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fitCamera();
  }

  function setStage(index, immediate = false) {
    const next = Math.max(0, Math.min(STAGE_COUNT - 1, index));
    if (immediate) {
      targetStage = next;
      toStage = next;
      mix = 1;
      screenMatA.map = screenTextures[next];
      screenMatA.needsUpdate = true;
      screenMatB.opacity = 0;
      return;
    }
    if (next === targetStage) return;
    if (mix < 1) {
      screenMatA.map = screenTextures[toStage];
      screenMatA.needsUpdate = true;
      screenMatB.opacity = 0;
      mix = 1;
    }
    toStage = next;
    targetStage = next;
    screenMatB.map = screenTextures[toStage];
    screenMatB.needsUpdate = true;
    screenMatB.opacity = 0;
    mix = 0;
    transitionStart = performance.now();
  }

  function setProgress(p) {
    progress = Math.max(0, Math.min(1, p));
  }

  function render(now = performance.now()) {
    const t = now / 1000;

    if (variant === 'process' && mix < 1) {
      const elapsed = now - transitionStart;
      const k = Math.min(1, Math.max(0, elapsed / transitionDuration));
      const eased = k * k * (3 - 2 * k);
      screenMatB.opacity = eased;
      if (k >= 1) {
        screenMatA.map = screenTextures[toStage];
        screenMatA.needsUpdate = true;
        screenMatB.opacity = 0;
        mix = 1;
      }
    }

    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;

    const pos = basePos.clone();
    if (variant === 'hero') {
      pos.x += pointer.x * 0.35;
      pos.y += pointer.y * 0.2;
    } else {
      pos.x += (progress - 0.5) * 0.45;
      pos.y += (progress - 0.5) * 0.25;
    }

    const aspect = (canvas.clientWidth || 1) / (canvas.clientHeight || 1);
    if (aspect < 1.12) {
      const scale = 1.12 / Math.max(aspect, 0.7);
      pos.sub(target).multiplyScalar(scale).add(target);
    }

    camera.position.copy(pos);
    camera.lookAt(target);

    const sway = variant === 'hero' ? Math.sin(t * 0.45) * 0.012 : (progress - 0.5) * 0.04;
    laptop.rotation.y = 0.22 + sway + (variant === 'hero' ? pointer.x * 0.025 : 0);
    phone.rotation.y = 0.38 + sway * 0.6 + (variant === 'hero' ? pointer.x * 0.02 : 0);

    renderer.render(scene, camera);
  }

  function setVisible(visible) {
    state.visible = visible;
    if (visible) render(performance.now());
  }

  function dispose() {
    renderer.dispose();
    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const mat of mats) {
          if (mat.map) mat.map.dispose();
          mat.dispose();
        }
      }
    });
  }

  if (variant === 'hero' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('pointermove', (event) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      pointer.tx = Math.max(-1, Math.min(1, nx));
      pointer.ty = Math.max(-1, Math.min(1, ny));
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      pointer.tx = 0;
      pointer.ty = 0;
    });
  }

  resize();
  state.ready = true;

  return {
    state,
    resize,
    render,
    setVisible,
    setStage,
    setProgress,
    dispose,
  };
}
