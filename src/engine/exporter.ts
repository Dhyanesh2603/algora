/**
 * Browser-native Export Engine for PNG Snapshot, PNG Sequence, WebM Video, and Animated GIF.
 * Renders an inline SVG stage cleanly onto an offscreen HTMLCanvasElement.
 */

export async function svgToCanvas(
  svgEl: SVGSVGElement,
  width = 960,
  height = 540,
  caption?: string
): Promise<HTMLCanvasElement> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));

  const xml = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    URL.revokeObjectURL(url);
    return canvas;
  }

  const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
  ctx.fillStyle = isDark ? '#0E1116' : '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  await new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve();
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve();
    };
    img.src = url;
  });

  if (caption) {
    ctx.fillStyle = 'rgba(22, 24, 26, 0.88)';
    ctx.fillRect(20, height - 46, width - 40, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.fillText(caption.slice(0, 96), 34, height - 25);
  }

  return canvas;
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportPngSnapshot(
  svgEl: SVGSVGElement,
  filename: string,
  caption?: string
): Promise<void> {
  const canvas = await svgToCanvas(svgEl, 1200, 680, caption);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (blob) {
    triggerDownload(blob, filename);
  }
}

/**
 * Lightweight zero-dependency Animated GIF89a encoder using a fixed 216 web-safe + grayscale palette.
 */
export function encodeAnimatedGif(
  frames: ImageData[],
  width: number,
  height: number,
  delayCs = 45
): Blob {
  const out: number[] = [];
  const writeStr = (s: string) => {
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
  };
  const write16 = (v: number) => {
    out.push(v & 0xff, (v >> 8) & 0xff);
  };

  // Build 256-color palette (6x6x6 cube + 40 grays)
  const palette: [number, number, number][] = [];
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        palette.push([r * 51, g * 51, b * 51]);
      }
    }
  }
  for (let i = 0; i < 40; i++) {
    const v = Math.round((i / 39) * 255);
    palette.push([v, v, v]);
  }

  // Header
  writeStr('GIF89a');
  write16(width);
  write16(height);
  out.push(0xf7, 0, 0); // Global color table, 256 colors

  for (const [r, g, b] of palette) {
    out.push(r, g, b);
  }

  // NETSCAPE2.0 looping extension
  out.push(0x21, 0xff, 0x0b);
  writeStr('NETSCAPE2.0');
  out.push(0x03, 0x01, 0x00, 0x00, 0x00);

  for (const img of frames) {
    // Graphic Control Extension
    out.push(0x21, 0xf9, 0x04, 0x04);
    write16(delayCs);
    out.push(0x00, 0x00);

    // Image Descriptor
    out.push(0x2c);
    write16(0);
    write16(0);
    write16(width);
    write16(height);
    out.push(0x00);

    // Map RGBA to 6x6x6 palette index
    const indices = new Uint8Array(width * height);
    const data = img.data;
    for (let i = 0, p = 0; i < indices.length; i++, p += 4) {
      const r = Math.round(data[p] / 51);
      const g = Math.round(data[p + 1] / 51);
      const b = Math.round(data[p + 2] / 51);
      indices[i] = r * 36 + g * 6 + b;
    }

    // LZW encode (minCodeSize = 8)
    const minCodeSize = 8;
    out.push(minCodeSize);
    const clearCode = 256;
    const eoiCode = 257;
    let codeSize = 9;
    let nextCode = 258;
    const dict = new Map<number, number>();

    let bitBuf = 0;
    let bitCount = 0;
    const subBlock: number[] = [];

    const flushSubBlock = () => {
      if (subBlock.length > 0) {
        out.push(subBlock.length);
        for (let i = 0; i < subBlock.length; i++) out.push(subBlock[i]);
        subBlock.length = 0;
      }
    };

    const writeCode = (code: number) => {
      bitBuf |= code << bitCount;
      bitCount += codeSize;
      while (bitCount >= 8) {
        subBlock.push(bitBuf & 0xff);
        bitBuf >>= 8;
        bitCount -= 8;
        if (subBlock.length === 255) flushSubBlock();
      }
    };

    writeCode(clearCode);
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const found = dict.get(key);
      if (found !== undefined) {
        prefix = found;
      } else {
        writeCode(prefix);
        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode > (1 << codeSize) && codeSize < 12) {
            codeSize++;
          }
        } else {
          writeCode(clearCode);
          dict.clear();
          codeSize = 9;
          nextCode = 258;
        }
        prefix = k;
      }
    }
    writeCode(prefix);
    writeCode(eoiCode);
    if (bitCount > 0) subBlock.push(bitBuf & 0xff);
    flushSubBlock();
    out.push(0x00);
  }

  out.push(0x3b); // Trailer
  return new Blob([new Uint8Array(out)], { type: 'image/gif' });
}
