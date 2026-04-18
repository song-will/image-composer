import type { TextLineParams, GlobalParams } from '../hooks/useImageComposer';

export interface ComposerParams {
  imagePath: string;
  textLines: TextLineParams[];
  globalParams: GlobalParams;
}

// 字体映射
const fontFamilyMap: Record<string, string> = {
  'Source Han Sans SC': 'Source Han Sans SC, sans-serif',
  'PingFang SC': 'PingFang SC, sans-serif',
  'Alibaba PuHuiTi': 'Alibaba PuHuiTi, sans-serif',
  'ZCOOL KuaiLe': 'ZCOOL KuaiLe, cursive',
  'PangMenZhengDao': 'PangMenZhengDao, sans-serif',
  'STKaiti': 'STKaiti, serif',
  Impact: 'Impact, sans-serif',
  'Bebas Neue': 'Bebas Neue, sans-serif',
  Poppins: 'Poppins, sans-serif',
  Montserrat: 'Montserrat, sans-serif',
};

function getFontFamily(family: string): string {
  return fontFamilyMap[family] || family;
}

/**
 * Load image from path
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Draw a single text line with all effects
 */
function drawTextLine(
  ctx: CanvasRenderingContext2D,
  line: TextLineParams,
  x: number,
  y: number,
  fontFamily: string
) {
  ctx.save();

  // 设置字体
  ctx.font = `${line.fontSize}px ${getFontFamily(fontFamily)}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // 旋转
  if (line.rotation !== 0) {
    const metrics = ctx.measureText(line.content);
    const centerX = x + metrics.width / 2;
    const centerY = y + line.fontSize / 2;
    ctx.translate(centerX, centerY);
    ctx.rotate((line.rotation * Math.PI) / 180);
    ctx.translate(-centerX, -centerY);
  }

  // 阴影
  if (line.shadowBlur > 0) {
    ctx.shadowColor = line.shadowColor;
    ctx.shadowBlur = line.shadowBlur;
    ctx.shadowOffsetX = line.shadowOffsetX;
    ctx.shadowOffsetY = line.shadowOffsetY;
  }

  // 描边
  if (line.strokeWidth > 0) {
    ctx.strokeStyle = line.strokeColor;
    ctx.lineWidth = line.strokeWidth;
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeText(line.content, x, y);
  }

  // 填充
  ctx.fillStyle = line.textColor;
  ctx.fillText(line.content, x, y);

  ctx.restore();
}

/**
 * Calculate total height of text lines
 */
function calculateTotalHeight(textLines: TextLineParams[]): number {
  let total = 0;
  for (let i = 0; i < textLines.length; i++) {
    total += textLines[i].fontSize;
    if (i < textLines.length - 1) {
      total += textLines[i].lineMargin;
    }
  }
  return total;
}

/**
 * Compose image with text using Canvas
 */
export async function composeImage(
  canvas: HTMLCanvasElement,
  params: ComposerParams
): Promise<HTMLCanvasElement> {
  const { imagePath, textLines, globalParams } = params;

  // 过滤空行
  const validLines = textLines.filter(line => line.content.trim());

  if (!imagePath || validLines.length === 0) {
    return canvas;
  }

  // Load the background image
  const img = await loadImage(imagePath);
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  // Set canvas size to match image
  canvas.width = img.width;
  canvas.height = img.height;

  // Draw the background image
  ctx.drawImage(img, 0, 0);

  // Convert relative position (0-1000) to absolute coordinates
  const absX = (globalParams.positionX / 1000) * canvas.width;
  const absY = (globalParams.positionY / 1000) * canvas.height;

  // Calculate total height and starting position
  const totalHeight = calculateTotalHeight(validLines);
  let currentY = absY - totalHeight / 2;

  // Draw each line
  for (const line of validLines) {
    drawTextLine(ctx, line, absX, currentY, globalParams.fontFamily);
    currentY += line.fontSize + line.lineMargin;
  }

  return canvas;
}

/**
 * Export canvas as data URL
 */
export function exportCanvasAsDataUrl(
  canvas: HTMLCanvasElement,
  format: 'image/jpeg' | 'image/png' = 'image/png',
  quality: number = 0.92
): string {
  return canvas.toDataURL(format, quality);
}

/**
 * Get exported blob from canvas
 */
export function exportCanvasAsBlob(
  canvas: HTMLCanvasElement,
  format: 'image/jpeg' | 'image/png' = 'image/png',
  quality: number = 0.92
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Failed to export canvas'));
      }
    }, format, quality);
  });
}