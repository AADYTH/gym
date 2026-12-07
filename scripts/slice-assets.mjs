import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'assets');

// Resolve raw sprite sheet paths from either raw-sheets/ (expected names) or asset/ (downloaded names)
function resolveSheet(candidates) {
  for (const rel of candidates) {
    const abs = path.join(ROOT, rel);
    if (fs.existsSync(abs)) return abs;
  }
  throw new Error(`Could not find sprite sheet. Tried: ${candidates.join(', ')}`);
}

const SHEET_CONFIGS = [
  {
    key: 'heroes',
    paths: ['raw-sheets/sheet-heroes.png', 'asset/Midnight Gym Essentials Grid.png'],
    rows: 2,
    cols: 2,
    mode: 'hero',
    names: [
      'hero-push.png',
      'hero-pull.png',
      'hero-legs.png',
      'hero-rest.png',
    ],
  },
  {
    key: 'icons',
    paths: ['raw-sheets/sheet-icons.png', 'asset/Sculpted Muscle Anatomy Grid.png'],
    rows: 3,
    cols: 3,
    mode: 'cutout',
    names: [
      'icon-vtaper-logo.png',
      'icon-side-delts.png',
      'icon-lats.png',
      'icon-upper-chest.png',
      'icon-abs.png',
      'icon-upper-back.png',
      'icon-quads.png',
      'icon-hamstrings.png',
      'icon-recovery.png',
    ],
  },
  {
    key: 'push',
    paths: ['raw-sheets/sheet-push.png', 'asset/Nine-Panel Muscular Exercise Guide.png'],
    rows: 3,
    cols: 3,
    mode: 'cutout',
    names: [
      'ex-incline-db-press.png',
      'ex-machine-chest-press.png',
      'ex-shoulder-press.png',
      'ex-cable-lateral-raise.png',
      'ex-db-lateral-raise.png',
      'ex-pec-deck.png',
      'ex-rope-triceps-pushdown.png',
      'ex-overhead-triceps-ext.png',
      'ex-bar-triceps-pushdown.png',
    ],
  },
  {
    key: 'pull',
    paths: ['raw-sheets/sheet-pull.png', 'asset/Nine-Panel Gym Exercise Guide.png'],
    rows: 3,
    cols: 3,
    mode: 'cutout',
    names: [
      'ex-lat-pulldown.png',
      'ex-single-arm-pulldown.png',
      'ex-chest-supported-row.png',
      'ex-reverse-pec-deck.png',
      'ex-pullups.png',
      'ex-seated-cable-row.png',
      'ex-straight-arm-pulldown.png',
      'ex-ez-bar-curl.png',
      'ex-db-curl-hammer.png',
    ],
  },
  {
    key: 'legs',
    paths: ['raw-sheets/sheet-legs.png', 'asset/Nine-Panel Leg and Core Anatomy Guide.png'],
    rows: 3,
    cols: 3,
    mode: 'cutout',
    names: [
      'ex-hack-squat.png',
      'ex-romanian-deadlift.png',
      'ex-leg-extension.png',
      'ex-leg-curl.png',
      'ex-bulgarian-split-squat.png',
      'ex-hip-thrust.png',
      'ex-calf-raise.png',
      'ex-cable-crunch.png',
      'ex-hanging-knee-raise.png',
    ],
  },
];

// ============================================================================
// Pure-Node PNG Codec (8-bit RGB/RGBA)
// ============================================================================

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function paethPredictor(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function decodePng(filePath) {
  const buf = fs.readFileSync(filePath);
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!buf.subarray(0, 8).equals(sig)) throw new Error(`Not a PNG: ${filePath}`);

  let pos = 8;
  let width = 0, height = 0, bitDepth = 0, colorType = 0, interlace = 0;
  const idats = [];

  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
      interlace = data[12];
    } else if (type === 'IDAT') {
      idats.push(data);
    } else if (type === 'IEND') {
      break;
    }
    pos += 12 + len;
  }

  if (bitDepth !== 8 || interlace !== 0 || (colorType !== 2 && colorType !== 6)) {
    throw new Error(`Unsupported PNG format in ${filePath}: depth=${bitDepth}, colorType=${colorType}, interlace=${interlace}`);
  }

  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const recon = Buffer.alloc(height * stride);
  const pixels = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const rowStart = y * (stride + 1) + 1;
    const outStart = y * stride;
    for (let i = 0; i < stride; i++) {
      const x = raw[rowStart + i];
      const a = i >= bpp ? recon[outStart + i - bpp] : 0;
      const b = y > 0 ? recon[outStart - stride + i] : 0;
      const c = (i >= bpp && y > 0) ? recon[outStart - stride + i - bpp] : 0;
      let val = x;
      if (filter === 1) val = (x + a) & 0xff;
      else if (filter === 2) val = (x + b) & 0xff;
      else if (filter === 3) val = (x + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) val = (x + paethPredictor(a, b, c)) & 0xff;
      recon[outStart + i] = val;
    }
    for (let x = 0; x < width; x++) {
      const si = outStart + x * bpp;
      const di = (y * width + x) * 4;
      pixels[di] = recon[si];
      pixels[di + 1] = recon[si + 1];
      pixels[di + 2] = recon[si + 2];
      pixels[di + 3] = bpp === 4 ? recon[si + 3] : 255;
    }
  }
  return { width, height, pixels };
}

function encodePngRgba(width, height, pixels) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  // Use Sub filter (type 1) for compact, fast compression of dark transparent sprites
  const stride = width * 4;
  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    const rowOff = y * (stride + 1);
    raw[rowOff] = 1; // Sub
    const pxOff = y * stride;
    for (let i = 0; i < stride; i++) {
      const cur = pixels[pxOff + i];
      const left = i >= 4 ? pixels[pxOff + i - 4] : 0;
      raw[rowOff + 1 + i] = (cur - left) & 0xff;
    }
  }
  const compressed = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    sig,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ============================================================================
// Grid Gutter Detection & Sprite Extraction
// ============================================================================

function findGridSplits(img, rows, cols) {
  const { width, height, pixels } = img;
  const rowScore = new Float64Array(height);
  const colScore = new Float64Array(width);

  for (let y = 0; y < height; y++) {
    let sum = 0, mx = 0;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const lum = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
      sum += lum;
      if (lum > mx) mx = lum;
    }
    rowScore[y] = mx * 0.7 + (sum / width) * 0.3;
  }

  for (let x = 0; x < width; x++) {
    let sum = 0, mx = 0;
    for (let y = 0; y < height; y++) {
      const i = (y * width + x) * 4;
      const lum = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
      sum += lum;
      if (lum > mx) mx = lum;
    }
    colScore[x] = mx * 0.7 + (sum / height) * 0.3;
  }

  const pickSplit = (scores, approx, radius) => {
    let bestIdx = Math.round(approx), bestVal = Infinity;
    const lo = Math.max(0, Math.round(approx - radius));
    const hi = Math.min(scores.length - 1, Math.round(approx + radius));
    for (let i = lo; i <= hi; i++) {
      if (scores[i] < bestVal) {
        bestVal = scores[i];
        bestIdx = i;
      }
    }
    let l = bestIdx, r = bestIdx;
    while (l > lo && scores[l - 1] <= bestVal + 2) l--;
    while (r < hi && scores[r + 1] <= bestVal + 2) r++;
    return Math.round((l + r) / 2);
  };

  const ySplits = [0];
  for (let r = 1; r < rows; r++) ySplits.push(pickSplit(rowScore, (height * r) / rows, height * 0.08));
  ySplits.push(height);

  const xSplits = [0];
  for (let c = 1; c < cols; c++) xSplits.push(pickSplit(colScore, (width * c) / cols, width * 0.08));
  xSplits.push(width);

  return { ySplits, xSplits };
}

function cropRegion(img, x0, y0, x1, y1) {
  const w = x1 - x0;
  const h = y1 - y0;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    const srcOff = ((y0 + y) * img.width + x0) * 4;
    img.pixels.copy(out, y * w * 4, srcOff, srcOff + w * 4);
  }
  return { width: w, height: h, pixels: out };
}

function detectCellBgColor(cell) {
  const { width, height, pixels } = cell;
  const rs = [], gs = [], bs = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x >= 3 && x < width - 3 && y >= 3 && y < height - 3) continue;
      const i = (y * width + x) * 4;
      const lum = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
      if (lum <= 24) {
        rs.push(pixels[i]);
        gs.push(pixels[i + 1]);
        bs.push(pixels[i + 2]);
      }
    }
  }
  if (rs.length === 0) return [8, 8, 10];
  rs.sort((a, b) => a - b);
  gs.sort((a, b) => a - b);
  bs.sort((a, b) => a - b);
  const mid = rs.length >> 1;
  return [rs[mid], gs[mid], bs[mid]];
}

// Removes strict exterior dark sheet background without punching holes into dark interior shadows/equipment
function makeTransparentCutout(cell) {
  const { width, height, pixels } = cell;
  const total = width * height;
  const [bgR, bgG, bgB] = detectCellBgColor(cell);
  const bgLum = Math.max(bgR, bgG, bgB);
  const bgMask = new Uint8Array(total);
  const queue = new Int32Array(total);

  const colorDist = (idx) => {
    const p = idx * 4;
    return Math.max(
      Math.abs(pixels[p] - bgR),
      Math.abs(pixels[p + 1] - bgG),
      Math.abs(pixels[p + 2] - bgB)
    );
  };

  const isOuterBg = (idx) => {
    const p = idx * 4;
    const lum = Math.max(pixels[p], pixels[p + 1], pixels[p + 2]);
    return colorDist(idx) <= 2 && lum <= bgLum + 2;
  };

  // Strict exterior 4-connected BFS flood fill from cell perimeter (preserves all dark interior shadows & plates)
  let head = 0, tail = 0;
  for (let x = 0; x < width; x++) {
    for (const y of [0, height - 1]) {
      const idx = y * width + x;
      if (!bgMask[idx] && isOuterBg(idx)) {
        bgMask[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }
  for (let y = 1; y < height - 1; y++) {
    for (const x of [0, width - 1]) {
      const idx = y * width + x;
      if (!bgMask[idx] && isOuterBg(idx)) {
        bgMask[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx / width) | 0;
    if (x > 0 && !bgMask[idx - 1] && isOuterBg(idx - 1)) {
      bgMask[idx - 1] = 1;
      queue[tail++] = idx - 1;
    }
    if (x + 1 < width && !bgMask[idx + 1] && isOuterBg(idx + 1)) {
      bgMask[idx + 1] = 1;
      queue[tail++] = idx + 1;
    }
    if (y > 0 && !bgMask[idx - width] && isOuterBg(idx - width)) {
      bgMask[idx - width] = 1;
      queue[tail++] = idx - width;
    }
    if (y + 1 < height && !bgMask[idx + width] && isOuterBg(idx + width)) {
      bgMask[idx + width] = 1;
      queue[tail++] = idx + width;
    }
  }

  // Apply transparent alpha to exterior + gentle 1-2px silhouette edge anti-aliasing
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const p = idx * 4;
      if (bgMask[idx]) {
        pixels[p + 3] = 0;
        continue;
      }
      let touchesBg = false;
      if (x > 0 && bgMask[idx - 1]) touchesBg = true;
      else if (x + 1 < width && bgMask[idx + 1]) touchesBg = true;
      else if (y > 0 && bgMask[idx - width]) touchesBg = true;
      else if (y + 1 < height && bgMask[idx + width]) touchesBg = true;

      if (touchesBg) {
        const lum = Math.max(pixels[p], pixels[p + 1], pixels[p + 2]);
        const dLum = Math.max(0, lum - bgLum);
        if (dLum < 10) {
          pixels[p + 3] = Math.max(40, Math.round(255 * (dLum / 10)));
        }
      }
    }
  }

  // Tight-crop around non-transparent artwork and center in a square canvas
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = pixels[(y * width + x) * 4 + 3];
      if (a > 16) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) return cell;

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const pad = Math.round(Math.max(cropW, cropH) * 0.06);
  const side = Math.max(cropW, cropH) + pad * 2;
  const offsetX = Math.floor((side - cropW) / 2);
  const offsetY = Math.floor((side - cropH) / 2);
  const out = Buffer.alloc(side * side * 4);

  for (let y = 0; y < cropH; y++) {
    const srcOff = ((minY + y) * width + minX) * 4;
    const dstOff = ((offsetY + y) * side + offsetX) * 4;
    pixels.copy(out, dstOff, srcOff, srcOff + cropW * 4);
  }
  return { width: side, height: side, pixels: out };
}

// Dark-blended atmospheric transparency for 2x2 hero scenes (smooth spatial edge vignette with zero noisy pixel threshold)
function makeDarkBlendedHero(cell) {
  const { width, height, pixels } = cell;

  let minY = 0, maxY = height - 1;
  const rowHasDetail = (y) => {
    for (let x = 0; x < width; x++) {
      const p = (y * width + x) * 4;
      if (Math.max(pixels[p], pixels[p + 1], pixels[p + 2]) > 6) return true;
    }
    return false;
  };
  while (minY < height - 1 && !rowHasDetail(minY)) minY++;
  while (maxY > minY && !rowHasDetail(maxY)) maxY--;
  minY = Math.max(0, minY - 6);
  maxY = Math.min(height - 1, maxY + 6);

  const outH = maxY - minY + 1;
  const out = Buffer.alloc(width * outH * 4);

  const smoothstep = (edge0, edge1, x) => {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  for (let y = 0; y < outH; y++) {
    const srcY = minY + y;
    const edgeTop = smoothstep(0, Math.min(36, outH * 0.12), y);
    const edgeBot = smoothstep(0, Math.min(36, outH * 0.12), outH - 1 - y);

    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const sp = (srcY * width + x) * 4;
      const dp = idx * 4;
      const r = pixels[sp], g = pixels[sp + 1], b = pixels[sp + 2];

      out[dp] = r;
      out[dp + 1] = g;
      out[dp + 2] = b;

      // Smooth spatial fade into obsidian card on left & borders, keeping subject solids crisp
      const edgeLeft = smoothstep(0, width * 0.34, x);
      const edgeRight = smoothstep(0, 18, width - 1 - x);
      out[dp + 3] = Math.round(255 * edgeTop * edgeBot * edgeLeft * edgeRight);
    }
  }

  return { width, height: outH, pixels: out };
}

// ============================================================================
// Main Runner
// ============================================================================

fs.mkdirSync(OUT_DIR, { recursive: true });
let totalGenerated = 0;

for (const cfg of SHEET_CONFIGS) {
  const srcPath = resolveSheet(cfg.paths);
  const img = decodePng(srcPath);
  const { ySplits, xSplits } = findGridSplits(img, cfg.rows, cfg.cols);

  console.log(`\n[${cfg.key}] ${path.basename(srcPath)} (${img.width}x${img.height})`);
  console.log(`  xSplits=${JSON.stringify(xSplits)} ySplits=${JSON.stringify(ySplits)}`);

  let idx = 0;
  for (let r = 0; r < cfg.rows; r++) {
    for (let c = 0; c < cfg.cols; c++) {
      const name = cfg.names[idx++];
      const cell = cropRegion(img, xSplits[c], ySplits[r], xSplits[c + 1], ySplits[r + 1]);
      const processed = cfg.mode === 'hero' ? makeDarkBlendedHero(cell) : makeTransparentCutout(cell);
      const outPath = path.join(OUT_DIR, name);
      const pngBuf = encodePngRgba(processed.width, processed.height, processed.pixels);
      fs.writeFileSync(outPath, pngBuf);
      totalGenerated++;
      console.log(`  -> ${name} (${processed.width}x${processed.height}, ${(pngBuf.length / 1024).toFixed(1)} KB)`);
    }
  }
}

console.log(`\nDone! Generated ${totalGenerated} PNGs in ${path.relative(ROOT, OUT_DIR)}`);
