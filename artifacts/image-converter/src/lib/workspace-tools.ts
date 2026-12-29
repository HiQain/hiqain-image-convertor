// PDF and ZIP libraries are large, so they are fetched only when a tool needs them.
const loadZip = async () => (await import("jszip")).default;
const loadPdfLib = () => import("pdf-lib");
async function loadPdfJs() {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  return pdfjsLib;
}

export type ImageMimeType =
  | "image/png"
  | "image/jpeg"
  | "image/webp"
  | "image/avif";

export type ResizeMode = "contain" | "stretch" | "cover";
export type WatermarkPosition =
  | "top-left"
  | "top-right"
  | "center"
  | "bottom-left"
  | "bottom-right";

export interface ImageProcessOptions {
  format: ImageMimeType;
  quality: number;
  resize?: {
    enabled: boolean;
    width: number;
    height: number;
    mode: ResizeMode;
  };
  crop?: {
    enabled: boolean;
    x: number;
    y: number;
    width: number;
    height: number;
  };
  rotate?: number;
  flipX?: boolean;
  flipY?: boolean;
  blur?: number;
  invertAmount?: number;
  brightness?: number;
  filterPreset?: "none" | "grayscale" | "sepia" | "invert" | "contrast" | "warm" | "cool";
  filterIntensity?: number;
  border?: {
    enabled: boolean;
    size: number;
    color: string;
    radius: number;
  };
  textOverlay?: {
    enabled: boolean;
    text: string;
    color: string;
    fontSize: number;
    fontFamily: string;
    fontWeight: "normal" | "bold";
    fontStyle: "normal" | "italic";
    opacity: number;
    position: WatermarkPosition;
    x: number;
    y: number;
    background: string;
    shadow?: {
      enabled: boolean;
      color: string;
      blur: number;
    };
    outline?: {
      enabled: boolean;
      color: string;
      width: number;
    };
  };
  watermark?: {
    enabled: boolean;
    type: "text" | "image";
    text: string;
    imageFile?: File;
    opacity: number;
    position: WatermarkPosition;
    color: string;
    size: number;
  };
  removeBackground?: {
    enabled: boolean;
    threshold: number;
  };
}

export interface ProcessedAsset {
  blob: Blob;
  url: string;
  name: string;
  mimeType: string;
  size: number;
  originalSize?: number;
  originalWidth?: number;
  originalHeight?: number;
  width?: number;
  height?: number;
}

export interface PaletteColor {
  hex: string;
  rgb: string;
  count: number;
}

export const IMAGE_INPUT_ACCEPT =
  "image/png,image/jpeg,image/webp,image/gif,image/bmp,image/svg+xml,image/avif";
export const PDF_INPUT_ACCEPT = "application/pdf";
export const PDF_AND_IMAGE_ACCEPT = `${IMAGE_INPUT_ACCEPT},${PDF_INPUT_ACCEPT}`;

const MIME_EXTENSION_MAP: Record<ImageMimeType, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

const SOCIAL_PRESETS = {
  instagram: { width: 1080, height: 1080 },
  story: { width: 1080, height: 1920 },
  youtube: { width: 1280, height: 720 },
  facebook: { width: 1200, height: 630 },
} as const;

function bytesToBlob(bytes: Uint8Array<ArrayBufferLike>, type: string) {
  const normalizedBytes = new Uint8Array(bytes.byteLength);
  normalizedBytes.set(bytes);
  return new Blob([normalizedBytes], { type });
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const safeRadius = Math.max(0, Math.min(radius, Math.min(width, height) / 2));
  ctx.beginPath();
  ctx.moveTo(x + safeRadius, y);
  ctx.lineTo(x + width - safeRadius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  ctx.lineTo(x + width, y + height - safeRadius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  ctx.lineTo(x + safeRadius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  ctx.lineTo(x, y + safeRadius);
  ctx.quadraticCurveTo(x, y, x + safeRadius, y);
  ctx.closePath();
}

export function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function sanitizeFileName(name: string) {
  return name.replace(/\.[^/.]+$/, "");
}

export async function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export async function readFileAsText(file: File) {
  return file.text();
}

export async function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read blob"));
    reader.readAsDataURL(blob);
  });
}

export async function loadImageFromSource(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Failed to load image"));
    image.src = src;
  });
}

export async function loadImageFromFile(file: File) {
  const source = await readFileAsDataUrl(file);
  return loadImageFromSource(source);
}

function getFilterString(
  preset: ImageProcessOptions["filterPreset"] = "none",
  intensity = 40,
  blur = 0,
  invertAmount = 0,
  brightness = 100,
) {
  const normalized = clamp(intensity, 0, 100);
  const filters: string[] = [];

  switch (preset) {
    case "grayscale":
      filters.push(`grayscale(${normalized}%)`);
      break;
    case "sepia":
      filters.push(`sepia(${normalized}%)`);
      break;
    case "invert":
      filters.push(`invert(${normalized}%)`);
      break;
    case "contrast":
      filters.push(`contrast(${100 + normalized}%)`, `saturate(${100 + normalized / 2}%)`);
      break;
    case "warm":
      filters.push(
        `sepia(${Math.max(25, normalized / 2)}%)`,
        `saturate(${100 + normalized}%)`,
        `brightness(${100 + normalized / 5}%)`,
      );
      break;
    case "cool":
      filters.push(
        "hue-rotate(180deg)",
        `saturate(${100 + normalized / 2}%)`,
        `brightness(${100 + normalized / 10}%)`,
      );
      break;
    case "none":
    default:
      break;
  }

  if (invertAmount > 0) {
    filters.push(`invert(${clamp(invertAmount, 0, 100)}%)`);
  }

  if (brightness !== 100) {
    filters.push(`brightness(${clamp(brightness, 0, 200)}%)`);
  }

  if (blur > 0) {
    filters.push(`blur(${blur}px)`);
  }

  return filters.join(" ").trim() || "none";
}

function calculateCrop(
  imageWidth: number,
  imageHeight: number,
  crop: ImageProcessOptions["crop"],
) {
  if (!crop?.enabled) {
    return { x: 0, y: 0, width: imageWidth, height: imageHeight };
  }

  const x = clamp(crop.x, 0, 100);
  const y = clamp(crop.y, 0, 100);
  const width = clamp(crop.width, 1, 100);
  const height = clamp(crop.height, 1, 100);

  return {
    x: Math.round((x / 100) * imageWidth),
    y: Math.round((y / 100) * imageHeight),
    width: Math.max(1, Math.round((width / 100) * imageWidth)),
    height: Math.max(1, Math.round((height / 100) * imageHeight)),
  };
}

function calculateResize(
  width: number,
  height: number,
  resize: ImageProcessOptions["resize"],
) {
  if (!resize?.enabled) {
    return { width, height };
  }

  const targetWidth = Math.max(1, Math.round(resize.width));
  const targetHeight = Math.max(1, Math.round(resize.height));

  if (resize.mode === "stretch") {
    return { width: targetWidth, height: targetHeight };
  }

  const ratio =
    resize.mode === "cover"
      ? Math.max(targetWidth / width, targetHeight / height)
      : Math.min(targetWidth / width, targetHeight / height);

  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

function removeBackgroundFromCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  threshold: number,
) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const { data } = imageData;
  const borderIndexes: number[] = [];
  const sampleStep = Math.max(1, Math.round(Math.min(width, height) / 80));

  for (let x = 0; x < width; x += sampleStep) {
    borderIndexes.push(x * 4);
    borderIndexes.push(((height - 1) * width + x) * 4);
  }

  for (let y = sampleStep; y < height - 1; y += sampleStep) {
    borderIndexes.push((y * width) * 4);
    borderIndexes.push((y * width + (width - 1)) * 4);
  }

  const avg = borderIndexes.reduce(
    (acc, index) => {
      acc.r += data[index];
      acc.g += data[index + 1];
      acc.b += data[index + 2];
      return acc;
    },
    { r: 0, g: 0, b: 0 },
  );

  const background = {
    r: avg.r / borderIndexes.length,
    g: avg.g / borderIndexes.length,
    b: avg.b / borderIndexes.length,
  };
  const backgroundLuminance = 0.2126 * background.r + 0.7152 * background.g + 0.0722 * background.b;
  const featherThreshold = threshold * 2.2;

  for (let i = 0; i < data.length; i += 4) {
    const distance = Math.sqrt(
      Math.pow(data[i] - background.r, 2) +
        Math.pow(data[i + 1] - background.g, 2) +
        Math.pow(data[i + 2] - background.b, 2),
    );
    const maxChannel = Math.max(data[i], data[i + 1], data[i + 2]);
    const minChannel = Math.min(data[i], data[i + 1], data[i + 2]);
    const saturation = maxChannel - minChannel;
    const luminance = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
    const nearLightBackground =
      backgroundLuminance >= 200 &&
      luminance >= backgroundLuminance - threshold * 1.6 &&
      saturation <= threshold * 1.4;

    if (distance <= threshold * 1.15 || nearLightBackground) {
      data[i + 3] = 0;
    } else if (distance <= featherThreshold) {
      const normalizedAlpha = (distance - threshold) / Math.max(1, featherThreshold - threshold);
      data[i + 3] = Math.round(clamp(normalizedAlpha, 0, 1) * 255);
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function drawTextOverlay(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  overlay: NonNullable<ImageProcessOptions["textOverlay"]>,
) {
  if (!overlay.enabled || !overlay.text.trim()) return;

  const fontSize = Math.max(12, overlay.fontSize);
  const margin = 28;
  const centerXMap: Record<WatermarkPosition, number> = {
    "top-left": margin,
    "top-right": canvasWidth - margin,
    center: canvasWidth / 2,
    "bottom-left": margin,
    "bottom-right": canvasWidth - margin,
  };
  const centerYMap: Record<WatermarkPosition, number> = {
    "top-left": margin + fontSize / 2,
    "top-right": margin + fontSize / 2,
    center: canvasHeight / 2,
    "bottom-left": canvasHeight - margin - fontSize / 2,
    "bottom-right": canvasHeight - margin - fontSize / 2,
  };
  const alignMap: Record<WatermarkPosition, CanvasTextAlign> = {
    "top-left": "left",
    "top-right": "right",
    center: "center",
    "bottom-left": "left",
    "bottom-right": "right",
  };
  const centerX =
    overlay.position === "center"
      ? centerXMap.center
      : centerXMap[overlay.position] + ((clamp(overlay.x, 0, 100) - 50) / 100) * canvasWidth * 0.3;
  const centerY =
    overlay.position === "center"
      ? centerYMap.center
      : centerYMap[overlay.position] + ((clamp(overlay.y, 0, 100) - 50) / 100) * canvasHeight * 0.3;

  ctx.save();
  ctx.globalAlpha = clamp(overlay.opacity, 0, 100) / 100;
  ctx.font = `${overlay.fontStyle} ${overlay.fontWeight} ${fontSize}px ${overlay.fontFamily}, Arial, sans-serif`;
  ctx.textAlign = alignMap[overlay.position];
  ctx.textBaseline = "middle";
  const metrics = ctx.measureText(overlay.text);
  const boxWidth = metrics.width + 32;
  const boxHeight = fontSize + 20;

  if (overlay.background !== "transparent") {
    ctx.fillStyle = overlay.background;
    roundedRect(ctx, centerX - boxWidth / 2, centerY - boxHeight / 2, boxWidth, boxHeight, 16);
    ctx.fill();
  }

  if (overlay.shadow?.enabled) {
    ctx.shadowColor = overlay.shadow.color;
    ctx.shadowBlur = Math.max(0, overlay.shadow.blur);
  }

  if (overlay.outline?.enabled) {
    ctx.lineWidth = Math.max(1, overlay.outline.width);
    ctx.strokeStyle = overlay.outline.color;
    ctx.strokeText(overlay.text, centerX, centerY);
  }

  ctx.fillStyle = overlay.color;
  ctx.fillText(overlay.text, centerX, centerY);
  ctx.restore();
}

async function drawWatermark(
  ctx: CanvasRenderingContext2D,
  canvasWidth: number,
  canvasHeight: number,
  watermark: NonNullable<ImageProcessOptions["watermark"]>,
) {
  if (!watermark.enabled) return;

  const margin = 28;
  const anchorXMap: Record<WatermarkPosition, number> = {
    "top-left": margin,
    "top-right": canvasWidth - margin,
    center: canvasWidth / 2,
    "bottom-left": margin,
    "bottom-right": canvasWidth - margin,
  };
  const anchorYMap: Record<WatermarkPosition, number> = {
    "top-left": margin,
    "top-right": margin,
    center: canvasHeight / 2,
    "bottom-left": canvasHeight - margin,
    "bottom-right": canvasHeight - margin,
  };
  const alignMap: Record<WatermarkPosition, CanvasTextAlign> = {
    "top-left": "left",
    "top-right": "right",
    center: "center",
    "bottom-left": "left",
    "bottom-right": "right",
  };

  ctx.save();
  ctx.globalAlpha = clamp(watermark.opacity, 0, 100) / 100;

  if (watermark.type === "image") {
    if (!watermark.imageFile) {
      ctx.restore();
      return;
    }

    const watermarkImage = await loadImageFromFile(watermark.imageFile);
    const maxDimension = Math.max(
      12,
      Math.round((Math.min(canvasWidth, canvasHeight) * clamp(watermark.size, 1, 100)) / 100),
    );
    const ratio = Math.min(
      maxDimension / watermarkImage.width,
      maxDimension / watermarkImage.height,
    );
    const width = Math.max(1, Math.round(watermarkImage.width * ratio));
    const height = Math.max(1, Math.round(watermarkImage.height * ratio));

    const x =
      watermark.position === "top-right" || watermark.position === "bottom-right"
        ? canvasWidth - margin - width
        : watermark.position === "center"
          ? (canvasWidth - width) / 2
          : margin;
    const y =
      watermark.position === "bottom-left" || watermark.position === "bottom-right"
        ? canvasHeight - margin - height
        : watermark.position === "center"
          ? (canvasHeight - height) / 2
          : margin;

    ctx.drawImage(watermarkImage, x, y, width, height);
    ctx.restore();
    return;
  }

  if (!watermark.text.trim()) {
    ctx.restore();
    return;
  }

  ctx.fillStyle = watermark.color;
  ctx.font = `700 ${Math.max(12, watermark.size)}px Inter, Arial, sans-serif`;
  ctx.textAlign = alignMap[watermark.position];
  ctx.textBaseline = watermark.position === "center" ? "middle" : "alphabetic";
  ctx.fillText(watermark.text, anchorXMap[watermark.position], anchorYMap[watermark.position]);
  ctx.restore();
}

async function canvasToBlob(canvas: HTMLCanvasElement, mimeType: ImageMimeType, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to export canvas"));
          return;
        }
        resolve(blob);
      },
      mimeType,
      clamp(quality, 1, 100) / 100,
    );
  });
}

export async function processImageFile(
  file: File,
  options: ImageProcessOptions,
  forcedName?: string,
) {
  const image = await loadImageFromFile(file);
  const crop = calculateCrop(image.width, image.height, options.crop);
  const resized = calculateResize(crop.width, crop.height, options.resize);

  const sourceCanvas = document.createElement("canvas");
  sourceCanvas.width = resized.width;
  sourceCanvas.height = resized.height;
  const sourceContext = sourceCanvas.getContext("2d");

  if (!sourceContext) {
    throw new Error("Could not create canvas context");
  }

  if (options.format === "image/jpeg") {
    sourceContext.fillStyle = "#ffffff";
    sourceContext.fillRect(0, 0, sourceCanvas.width, sourceCanvas.height);
  }

  sourceContext.filter = getFilterString(
    options.filterPreset,
    options.filterIntensity,
    options.blur,
    options.invertAmount,
    options.brightness,
  );
  sourceContext.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    resized.width,
    resized.height,
  );
  sourceContext.filter = "none";

  if (options.removeBackground?.enabled) {
    removeBackgroundFromCanvas(
      sourceContext,
      sourceCanvas.width,
      sourceCanvas.height,
      clamp(options.removeBackground.threshold, 5, 150),
    );
  }

  const angle = ((options.rotate ?? 0) * Math.PI) / 180;
  const sin = Math.abs(Math.sin(angle));
  const cos = Math.abs(Math.cos(angle));
  const rotatedWidth = Math.max(
    1,
    Math.round(sourceCanvas.width * cos + sourceCanvas.height * sin),
  );
  const rotatedHeight = Math.max(
    1,
    Math.round(sourceCanvas.width * sin + sourceCanvas.height * cos),
  );

  const transformedCanvas = document.createElement("canvas");
  transformedCanvas.width = rotatedWidth;
  transformedCanvas.height = rotatedHeight;
  const transformedContext = transformedCanvas.getContext("2d");

  if (!transformedContext) {
    throw new Error("Could not create transformed canvas context");
  }

  if (options.format === "image/jpeg") {
    transformedContext.fillStyle = "#ffffff";
    transformedContext.fillRect(0, 0, transformedCanvas.width, transformedCanvas.height);
  }

  transformedContext.translate(rotatedWidth / 2, rotatedHeight / 2);
  transformedContext.rotate(angle);
  transformedContext.scale(options.flipX ? -1 : 1, options.flipY ? -1 : 1);
  transformedContext.drawImage(
    sourceCanvas,
    -sourceCanvas.width / 2,
    -sourceCanvas.height / 2,
  );
  transformedContext.resetTransform();

  const borderSize = options.border?.enabled ? Math.max(0, options.border.size) : 0;
  const finalCanvas = document.createElement("canvas");
  finalCanvas.width = transformedCanvas.width + borderSize * 2;
  finalCanvas.height = transformedCanvas.height + borderSize * 2;
  const finalContext = finalCanvas.getContext("2d");

  if (!finalContext) {
    throw new Error("Could not create final canvas context");
  }

  if (options.format === "image/jpeg") {
    finalContext.fillStyle = "#ffffff";
    finalContext.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
  }

  if (options.border?.enabled && borderSize > 0) {
    finalContext.fillStyle = options.border.color;
    roundedRect(
      finalContext,
      0,
      0,
      finalCanvas.width,
      finalCanvas.height,
      options.border.radius,
    );
    finalContext.fill();
  }

  if (options.border?.enabled && options.border.radius > 0) {
    finalContext.save();
    roundedRect(
      finalContext,
      borderSize,
      borderSize,
      transformedCanvas.width,
      transformedCanvas.height,
      Math.max(0, options.border.radius - borderSize / 2),
    );
    finalContext.clip();
  }

  finalContext.drawImage(transformedCanvas, borderSize, borderSize);

  if (options.border?.enabled && options.border.radius > 0) {
    finalContext.restore();
  }

  if (options.textOverlay) {
    drawTextOverlay(finalContext, finalCanvas.width, finalCanvas.height, options.textOverlay);
  }

  if (options.watermark) {
    await drawWatermark(finalContext, finalCanvas.width, finalCanvas.height, options.watermark);
  }

  const blob = await canvasToBlob(finalCanvas, options.format, options.quality);
  const baseName = forcedName ?? sanitizeFileName(file.name);
  const dimensionSuffix =
    finalCanvas.width !== image.width || finalCanvas.height !== image.height
      ? `-${finalCanvas.width}x${finalCanvas.height}`
      : "";
  const name = `${baseName}${dimensionSuffix}${MIME_EXTENSION_MAP[options.format]}`;

  return {
    blob,
    url: URL.createObjectURL(blob),
    name,
    mimeType: options.format,
    size: blob.size,
    originalSize: file.size,
    originalWidth: image.width,
    originalHeight: image.height,
    width: finalCanvas.width,
    height: finalCanvas.height,
  } satisfies ProcessedAsset;
}

export async function convertImageToBase64(file: File) {
  const dataUrl = await readFileAsDataUrl(file);
  const base64 = dataUrl.split(",")[1] ?? "";
  return {
    dataUrl,
    base64,
  };
}

export function base64ToBlob(input: string) {
  const trimmed = input.trim();

  if (!trimmed) {
    throw new Error("Paste a Base64 string first");
  }

  const dataUrlMatch = trimmed.match(/data:([^;]+);base64,([A-Za-z0-9+/=\s]+)/);
  const mimeType = dataUrlMatch?.[1] ?? "image/png";
  const base64Source = dataUrlMatch?.[2] ?? trimmed;
  const base64 = base64Source.replace(/\s+/g, "");

  try {
    const binary = atob(base64);
    const length = binary.length;
    const bytes = new Uint8Array(length);

    for (let i = 0; i < length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return new Blob([bytes], { type: mimeType });
  } catch {
    throw new Error("The Base64 text is invalid. Paste only a raw Base64 string or a full data URL.");
  }
}

export async function createPdfFromImages(files: File[]) {
  const { PDFDocument } = await loadPdfLib();
  const pdf = await PDFDocument.create();

  for (const file of files) {
    let imageBytes: ArrayBuffer;
    let image:
      | Awaited<ReturnType<import("pdf-lib").PDFDocument["embedPng"]>>
      | Awaited<ReturnType<import("pdf-lib").PDFDocument["embedJpg"]>>;

    if (file.type === "image/png") {
      imageBytes = await file.arrayBuffer();
      image = await pdf.embedPng(imageBytes);
    } else if (file.type === "image/jpeg") {
      imageBytes = await file.arrayBuffer();
      image = await pdf.embedJpg(imageBytes);
    } else {
      const converted = await processImageFile(file, {
        format: "image/png",
        quality: 100,
      });
      imageBytes = await converted.blob.arrayBuffer();
      image = await pdf.embedPng(imageBytes);
    }

    const { width, height } = image.scale(1);
    const page = pdf.addPage([width, height]);
    page.drawImage(image, { x: 0, y: 0, width, height });
  }

  const pdfBytes = await pdf.save();
  const blob = bytesToBlob(pdfBytes, "application/pdf");

  return {
    blob,
    url: URL.createObjectURL(blob),
    name: "images-to-pdf.pdf",
    mimeType: "application/pdf",
    size: blob.size,
  } satisfies ProcessedAsset;
}

export async function mergePdfs(files: File[]) {
  const { PDFDocument } = await loadPdfLib();
  const merged = await PDFDocument.create();

  for (const file of files) {
    const source = await PDFDocument.load(await file.arrayBuffer());
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
  }

  const bytes = await merged.save();
  const blob = bytesToBlob(bytes, "application/pdf");

  return {
    blob,
    url: URL.createObjectURL(blob),
    name: "merged-document.pdf",
    mimeType: "application/pdf",
    size: blob.size,
  } satisfies ProcessedAsset;
}

function parsePageRanges(input: string, totalPages: number) {
  if (!input.trim()) {
    return Array.from({ length: totalPages }, (_, index) => [index + 1]);
  }

  return input
    .split(",")
    .map((segment) => segment.trim())
    .filter(Boolean)
    .map((segment) => {
      if (segment.includes("-")) {
        const [startRaw, endRaw] = segment.split("-");
        const start = clamp(Number(startRaw), 1, totalPages);
        const end = clamp(Number(endRaw), start, totalPages);
        return Array.from({ length: end - start + 1 }, (_, index) => start + index);
      }

      const page = clamp(Number(segment), 1, totalPages);
      return [page];
    });
}

export async function splitPdf(file: File, pageRanges: string) {
  const { PDFDocument } = await loadPdfLib();
  const source = await PDFDocument.load(await file.arrayBuffer());
  const groups = parsePageRanges(pageRanges, source.getPageCount());
  const JSZip = await loadZip();
  const zip = new JSZip();

  for (let i = 0; i < groups.length; i++) {
    const output = await PDFDocument.create();
    const pageIndexes = groups[i].map((page) => page - 1);
    const copiedPages = await output.copyPages(source, pageIndexes);
    copiedPages.forEach((page) => output.addPage(page));
    const bytes = await output.save();
    zip.file(`split-${i + 1}.pdf`, bytes);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  return {
    blob,
    url: URL.createObjectURL(blob),
    name: "split-pdf.zip",
    mimeType: "application/zip",
    size: blob.size,
  } satisfies ProcessedAsset;
}

export async function renderPdfToImages(
  file: File,
  format: ImageMimeType,
  quality: number,
  scale = 2,
) {
  const pdfjsLib = await loadPdfJs();
  const loadingTask = pdfjsLib.getDocument({ data: await file.arrayBuffer() });
  const pdf = await loadingTask.promise;
  const results: ProcessedAsset[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Could not render PDF page");
    }

    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    await page.render({ canvasContext: context, viewport, canvas }).promise;
    const blob = await canvasToBlob(canvas, format, quality);
    const name = `${sanitizeFileName(file.name)}-page-${pageNumber}${MIME_EXTENSION_MAP[format]}`;

    results.push({
      blob,
      url: URL.createObjectURL(blob),
      name,
      mimeType: format,
      size: blob.size,
      width: canvas.width,
      height: canvas.height,
    });
  }

  return results;
}

export async function compressPdf(file: File, quality: number) {
  const { PDFDocument } = await loadPdfLib();
  const normalizedQuality = clamp(quality, 1, 100);
  const renderScale = clamp(0.6 + (normalizedQuality / 100) * 1.0, 0.6, 1.6);
  const pages = await renderPdfToImages(file, "image/jpeg", normalizedQuality, renderScale);
  const pdf = await PDFDocument.create();

  for (const pageAsset of pages) {
    const image = await pdf.embedJpg(await pageAsset.blob.arrayBuffer());
    const page = pdf.addPage([pageAsset.width ?? image.width, pageAsset.height ?? image.height]);
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: page.getWidth(),
      height: page.getHeight(),
    });
  }

  const bytes = await pdf.save();
  const blob = bytesToBlob(bytes, "application/pdf");

  if (blob.size >= file.size) {
    return {
      blob: file,
      url: URL.createObjectURL(file),
      name: file.name,
      mimeType: "application/pdf",
      size: file.size,
      originalSize: file.size,
    } satisfies ProcessedAsset;
  }

  return {
    blob,
    url: URL.createObjectURL(blob),
    name: `${sanitizeFileName(file.name)}-compressed.pdf`,
    mimeType: "application/pdf",
    size: blob.size,
    originalSize: file.size,
  } satisfies ProcessedAsset;
}

export async function createZipFromAssets(assets: ProcessedAsset[], zipName: string) {
  const JSZip = await loadZip();
  const zip = new JSZip();
  assets.forEach((asset) => {
    zip.file(asset.name, asset.blob);
  });
  const blob = await zip.generateAsync({ type: "blob" });
  return {
    blob,
    url: URL.createObjectURL(blob),
    name: zipName,
    mimeType: "application/zip",
    size: blob.size,
  } satisfies ProcessedAsset;
}

export function downloadAsset(asset: Pick<ProcessedAsset, "name" | "url">) {
  const anchor = document.createElement("a");
  anchor.href = asset.url;
  anchor.download = asset.name;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export async function extractPalette(file: File, steps = 6) {
  const image = await loadImageFromFile(file);
  const canvas = document.createElement("canvas");
  const width = 200;
  const height = Math.max(1, Math.round((image.height / image.width) * width));
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Could not create palette canvas");
  }

  ctx.drawImage(image, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);
  const buckets = new Map<string, number>();

  for (let i = 0; i < data.length; i += 4) {
    const r = Math.round(data[i] / steps) * steps;
    const g = Math.round(data[i + 1] / steps) * steps;
    const b = Math.round(data[i + 2] / steps) * steps;
    const key = `${r},${g},${b}`;
    buckets.set(key, (buckets.get(key) ?? 0) + 1);
  }

  return [...buckets.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([key, count]) => {
      const [r, g, b] = key.split(",").map(Number);
      return {
        hex: `#${[r, g, b]
          .map((value) => value.toString(16).padStart(2, "0"))
          .join("")}`,
        rgb: `rgb(${r}, ${g}, ${b})`,
        count,
      } satisfies PaletteColor;
    });
}

export function getSocialPreset(preset: keyof typeof SOCIAL_PRESETS) {
  return SOCIAL_PRESETS[preset];
}
