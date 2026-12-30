import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import {
  ArrowRightLeft,
  BadgeCheck,
  Binary,
  Blend,
  Box,
  Crop,
  Droplets,
  FileArchive,
  FileImage,
  FileOutput,
  FilePlus2,
  FolderUp,
  ImageMinus,
  ImageOff,
  Images,
  Minimize2,
  Pipette,
  Rows3,
  ScanSearch,
  ScissorsLineDashed,
  Sparkles,
  SquareDashedBottomCode,
  Type,
  WandSparkles,
  Download,
  Copy,
  Trash2,
  RotateCw,
  ChevronDown,
  Zap,
  Sun,
  Moon,
} from "lucide-react";
import { Dropzone } from "@/components/Dropzone";
import { SiteFooter } from "@/components/SiteFooter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "@/components/ui/menubar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useSeo } from "@/hooks/use-seo";
import { Link, useLocation } from "wouter";
import { TOOL_PAGES } from "@/lib/tool-pages";
import { CONVERT_PAGES } from "@/lib/convert-pages";
import {
  IMAGE_INPUT_ACCEPT,
  PDF_INPUT_ACCEPT,
  PaletteColor,
  ProcessedAsset,
  ResizeMode,
  WatermarkPosition,
  base64ToBlob,
  compressPdf,
  convertImageToBase64,
  createPdfFromImages,
  createZipFromAssets,
  downloadAsset,
  extractPalette,
  formatBytes,
  getSocialPreset,
  loadImageFromFile,
  processImageFile,
  renderPdfToImages,
  mergePdfs,
  splitPdf,
} from "@/lib/workspace-tools";

type ToolId =
  | "image-compressor"
  | "batch-compress-images"
  | "image-converter"
  | "image-to-base64"
  | "base64-to-image"
  | "svg-to-png"
  | "webp-converter"
  | "avif-converter"
  | "image-to-pdf"
  | "image-resizer"
  | "image-cropper"
  | "image-rotate-flip"
  | "image-watermark"
  | "add-text-image"
  | "image-filters"
  | "image-blur"
  | "image-border"
  | "remove-background"
  | "pdf-compress"
  | "pdf-to-image"
  | "merge-pdf"
  | "split-pdf"
  | "color-picker"
  | "social-media-resizer";

type ToolCategory =
  | "Compression"
  | "Conversion"
  | "PDF Tools"
  | "Editing"
  | "Optimization"
  | "Design & Social";

type ImageMimeType = "image/png" | "image/jpeg" | "image/webp" | "image/avif";

type WorkspaceOptions = {
  outputFormat: ImageMimeType;
  quality: number;
  resizeEnabled: boolean;
  width: number;
  height: number;
  resizeMode: ResizeMode;
  cropEnabled: boolean;
  cropX: number;
  cropY: number;
  cropWidth: number;
  cropHeight: number;
  rotate: number;
  flipX: boolean;
  flipY: boolean;
  filterPreset: "none" | "grayscale" | "sepia" | "invert" | "contrast" | "warm" | "cool";
  filterIntensity: number;
  blur: number;
  invertAmount: number;
  brightness: number;
  borderEnabled: boolean;
  borderSize: number;
  borderColor: string;
  borderRadius: number;
  textOverlayText: string;
  textOverlayColor: string;
  textOverlayFontSize: number;
  textOverlayFontFamily: string;
  textOverlayFontWeight: "normal" | "bold";
  textOverlayFontStyle: "normal" | "italic";
  textOverlayOpacity: number;
  textOverlayPosition: WatermarkPosition;
  textOverlayX: number;
  textOverlayY: number;
  textOverlayShadowEnabled: boolean;
  textOverlayShadowColor: string;
  textOverlayShadowBlur: number;
  textOverlayOutlineEnabled: boolean;
  textOverlayOutlineColor: string;
  textOverlayOutlineWidth: number;
  watermarkText: string;
  watermarkType: "text" | "image";
  watermarkOpacity: number;
  watermarkPosition: WatermarkPosition;
  watermarkColor: string;
  watermarkSize: number;
  removeBackgroundThreshold: number;
  pdfRanges: string;
  socialPreset: "instagram" | "story" | "youtube" | "facebook";
};

type ToolDefinition = {
  id: ToolId;
  name: string;
  category: ToolCategory;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  chips: string[];
  accepts?: string;
  allowMultiple?: boolean;
  fileFilter?: (file: File) => boolean;
};

const isImageFile = (file: File) =>
  file.type.startsWith("image/") || file.name.toLowerCase().endsWith(".svg");
const isSvgFile = (file: File) =>
  file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
const isPdfFile = (file: File) =>
  file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    id: "image-compressor",
    name: "Image Compressor",
    category: "Compression",
    icon: Minimize2,
    description: "Reduce image size instantly with adjustable quality and modern export options.",
    chips: ["Smart quality", "Smaller files", "Multiple formats"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "batch-compress-images",
    name: "Batch Compress Images",
    category: "Compression",
    icon: Images,
    description: "Compress multiple images at once and download everything in a ZIP bundle.",
    chips: ["Bulk upload", "ZIP download", "Quality control"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "image-converter",
    name: "Image Converter",
    category: "Conversion",
    icon: ArrowRightLeft,
    description: "Convert between PNG, JPG, WebP, and AVIF with optional resizing and cleanup.",
    chips: ["PNG to JPG", "JPG to PNG", "Image to WebP"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "image-to-base64",
    name: "Image to Base64",
    category: "Conversion",
    icon: Binary,
    description: "Encode uploaded images as Base64 or Data URLs for embedding and transport.",
    chips: ["Data URL", "Copy to clipboard", "Multiple formats"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: false,
    fileFilter: isImageFile,
  },
  {
    id: "base64-to-image",
    name: "Base64 to Image",
    category: "Conversion",
    icon: FileOutput,
    description: "Decode Base64 text or full data URLs back into downloadable image files.",
    chips: ["Paste text", "Auto detect", "Download image"],
  },
  {
    id: "svg-to-png",
    name: "SVG to PNG",
    category: "Conversion",
    icon: SquareDashedBottomCode,
    description: "Rasterize SVG artwork into PNG output with custom dimensions.",
    chips: ["Transparent BG", "Custom size", "High quality"],
    accepts: "image/svg+xml,.svg",
    allowMultiple: true,
    fileFilter: isSvgFile,
  },
  {
    id: "webp-converter",
    name: "WebP Converter",
    category: "Conversion",
    icon: Blend,
    description: "Convert to or from WebP for better web performance and compatibility.",
    chips: ["Batch WebP", "Quality control", "Keep transparency"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "avif-converter",
    name: "AVIF Converter",
    category: "Conversion",
    icon: Sparkles,
    description: "Create next-gen AVIF exports for browsers that support ultra-efficient images.",
    chips: ["Next-gen", "Quality control", "Smaller files"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "image-to-pdf",
    name: "Image to PDF",
    category: "PDF Tools",
    icon: FilePlus2,
    description: "Convert one or many images into a single PDF document directly in the browser.",
    chips: ["Multiple images", "Single PDF", "Local processing"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "image-resizer",
    name: "Image Resizer",
    category: "Editing",
    icon: ScanSearch,
    description: "Resize images to exact dimensions with contain, cover, or stretch behavior.",
    chips: ["Custom dimensions", "Aspect control", "Preset friendly"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "image-cropper",
    name: "Image Cropper",
    category: "Editing",
    icon: Crop,
    description: "Crop using percentage-based controls for banners, avatars, and cleaned-up framing.",
    chips: ["Free crop", "Aspect free", "Precise bounds"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "image-rotate-flip",
    name: "Image Rotate & Flip",
    category: "Editing",
    icon: RotateCw,
    description: "Rotate images by any angle and flip them horizontally or vertically.",
    chips: ["Any angle", "Flip horizontal", "Flip vertical"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "image-watermark",
    name: "Image Watermark",
    category: "Editing",
    icon: Droplets,
    description: "Stamp text watermarks with position, size, color, and opacity controls.",
    chips: ["Text watermark", "Custom position", "Opacity"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "add-text-image",
    name: "Add Text to Image",
    category: "Editing",
    icon: Type,
    description: "Overlay headings, captions, or CTA text blocks onto images with background chips.",
    chips: ["Text overlays", "Position control", "Font size"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "image-filters",
    name: "Image Filters",
    category: "Editing",
    icon: WandSparkles,
    description: "Apply quick looks like grayscale, sepia, warm, cool, or contrast-heavy treatments.",
    chips: ["Preset filters", "Adjust intensity", "Combine with blur"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "image-blur",
    name: "Image Blur",
    category: "Editing",
    icon: ImageMinus,
    description: "Blur the full image with a tunable radius for soft-focus or privacy use cases.",
    chips: ["Full blur", "Intensity", "Local export"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "image-border",
    name: "Image Border",
    category: "Editing",
    icon: Box,
    description: "Add clean borders and rounded framing with custom color, width, and radius.",
    chips: ["Custom colors", "Border width", "Rounded corners"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "remove-background",
    name: "Remove Background",
    category: "Editing",
    icon: ImageOff,
    description: "Make flat or studio-style backgrounds transparent using smart corner-color removal.",
    chips: ["Transparent PNG", "Threshold control", "One-click"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
  {
    id: "pdf-compress",
    name: "PDF Compress",
    category: "PDF Tools",
    icon: FileArchive,
    description: "Reduce PDF size by rebuilding pages with controlled JPEG image quality.",
    chips: ["Quality control", "Client-side", "Smaller PDFs"],
    accepts: PDF_INPUT_ACCEPT,
    allowMultiple: false,
    fileFilter: isPdfFile,
  },
  {
    id: "pdf-to-image",
    name: "PDF to Image",
    category: "PDF Tools",
    icon: FileImage,
    description: "Render PDF pages into PNG, JPG, WebP, or AVIF images for reuse elsewhere.",
    chips: ["Page export", "ZIP download", "High resolution"],
    accepts: PDF_INPUT_ACCEPT,
    allowMultiple: false,
    fileFilter: isPdfFile,
  },
  {
    id: "merge-pdf",
    name: "Merge PDF",
    category: "PDF Tools",
    icon: FolderUp,
    description: "Combine multiple PDFs into one merged output without leaving the browser.",
    chips: ["Multiple PDFs", "Merge", "Single output"],
    accepts: PDF_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isPdfFile,
  },
  {
    id: "split-pdf",
    name: "Split PDF",
    category: "PDF Tools",
    icon: ScissorsLineDashed,
    description: "Split a PDF into multiple smaller PDFs using page ranges like 1-2,4,7-9.",
    chips: ["Page ranges", "ZIP output", "Flexible splits"],
    accepts: PDF_INPUT_ACCEPT,
    allowMultiple: false,
    fileFilter: isPdfFile,
  },
  {
    id: "color-picker",
    name: "Color Picker",
    category: "Optimization",
    icon: Pipette,
    description: "Click any point in an uploaded image to sample colors and extract a small palette.",
    chips: ["Hex / RGB", "Palette", "Sample click"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: false,
    fileFilter: isImageFile,
  },
  {
    id: "social-media-resizer",
    name: "Social Media Resizer",
    category: "Design & Social",
    icon: Rows3,
    description: "Resize for Instagram, Stories, YouTube, or Facebook cover-style artwork in one step.",
    chips: ["Instagram", "Stories", "YouTube", "Facebook"],
    accepts: IMAGE_INPUT_ACCEPT,
    allowMultiple: true,
    fileFilter: isImageFile,
  },
];

const DEFAULT_OPTIONS: WorkspaceOptions = {
  outputFormat: "image/webp",
  quality: 82,
  resizeEnabled: false,
  width: 1600,
  height: 1600,
  resizeMode: "contain",
  cropEnabled: false,
  cropX: 0,
  cropY: 0,
  cropWidth: 100,
  cropHeight: 100,
  rotate: 0,
  flipX: false,
  flipY: false,
  filterPreset: "none",
  filterIntensity: 45,
  blur: 0,
  invertAmount: 0,
  brightness: 100,
  borderEnabled: false,
  borderSize: 24,
  borderColor: "#14b8a6",
  borderRadius: 24,
  textOverlayText: "Launch ready",
  textOverlayColor: "#ffffff",
  textOverlayFontSize: 52,
  textOverlayFontFamily: "Arial",
  textOverlayFontWeight: "bold",
  textOverlayFontStyle: "normal",
  textOverlayOpacity: 100,
  textOverlayPosition: "center",
  textOverlayX: 50,
  textOverlayY: 50,
  textOverlayShadowEnabled: false,
  textOverlayShadowColor: "#000000",
  textOverlayShadowBlur: 20,
  textOverlayOutlineEnabled: false,
  textOverlayOutlineColor: "#000000",
  textOverlayOutlineWidth: 3,
  watermarkText: "hiqain.com",
  watermarkType: "text",
  watermarkOpacity: 42,
  watermarkPosition: "bottom-right",
  watermarkColor: "#ffffff",
  watermarkSize: 26,
  removeBackgroundThreshold: 46,
  pdfRanges: "",
  socialPreset: "instagram",
};

const createDefaultOptions = (toolId: ToolId): WorkspaceOptions => {
  switch (toolId) {
    case "image-compressor":
    case "batch-compress-images":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/webp", quality: 68 };
    case "image-converter":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/png", quality: 90 };
    case "svg-to-png":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/png", resizeEnabled: true, width: 1600, height: 1600 };
    case "webp-converter":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/webp", quality: 82 };
    case "avif-converter":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/avif", quality: 64 };
    case "image-resizer":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/png", resizeEnabled: true, width: 1280, height: 1280 };
    case "image-cropper":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/png", cropEnabled: true };
    case "image-rotate-flip":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/png", rotate: 90 };
    case "image-watermark":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/png" };
    case "add-text-image":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/png", textOverlayText: "Summer launch" };
    case "image-filters":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/jpeg", filterPreset: "warm", filterIntensity: 55 };
    case "image-blur":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/jpeg", blur: 12 };
    case "image-border":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/png", borderEnabled: true };
    case "remove-background":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/png", removeBackgroundThreshold: 72 };
    case "pdf-compress":
      return { ...DEFAULT_OPTIONS, quality: 62 };
    case "pdf-to-image":
      return { ...DEFAULT_OPTIONS, outputFormat: "image/png", quality: 90 };
    case "social-media-resizer": {
      const preset = getSocialPreset("instagram");
      return {
        ...DEFAULT_OPTIONS,
        outputFormat: "image/png",
        resizeEnabled: true,
        width: preset.width,
        height: preset.height,
        socialPreset: "instagram",
      };
    }
    default:
      return { ...DEFAULT_OPTIONS };
  }
};

const FORMAT_OPTIONS: Array<{ value: ImageMimeType; label: string }> = [
  { value: "image/png", label: "PNG" },
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/webp", label: "WebP" },
  { value: "image/avif", label: "AVIF" },
];

const categories: ToolCategory[] = [
  "Compression",
  "Conversion",
  "PDF Tools",
  "Editing",
  "Optimization",
  "Design & Social",
];

const DEFAULT_TOOL_ID: ToolId = "image-compressor";

function getInitialToolId(): ToolId {
  if (typeof window === "undefined") return DEFAULT_TOOL_ID;

  const requestedTool =
    CONVERT_PAGES[window.location.pathname.slice(1)]?.tool ??
    /\/tools\/([a-z0-9-]+)\/?$/.exec(window.location.pathname)?.[1] ??
    new URLSearchParams(window.location.search).get("tool");
  return TOOL_DEFINITIONS.some((tool) => tool.id === requestedTool)
    ? (requestedTool as ToolId)
    : DEFAULT_TOOL_ID;
}

function createConvertOptions(slug: string, toolId: ToolId): WorkspaceOptions {
  const options = createDefaultOptions(toolId);
  const output = CONVERT_PAGES[slug]?.output;
  return output ? { ...options, outputFormat: output } : options;
}

const CATEGORY_META: Record<
  ToolCategory,
  { icon: React.ComponentType<{ className?: string }>; accentClass: string }
> = {
  Compression: { icon: Minimize2, accentClass: "text-emerald-300" },
  Conversion: { icon: ArrowRightLeft, accentClass: "text-sky-300" },
  Editing: { icon: Type, accentClass: "text-amber-300" },
  "PDF Tools": { icon: FileArchive, accentClass: "text-slate-200" },
  Optimization: { icon: Zap, accentClass: "text-yellow-300" },
  "Design & Social": { icon: Rows3, accentClass: "text-fuchsia-300" },
};

function resolveOutputFormat(toolId: ToolId, options: WorkspaceOptions): ImageMimeType {
  if (toolId === "svg-to-png") return "image/png";
  if (toolId === "webp-converter") return "image/webp";
  if (toolId === "avif-converter") return "image/avif";
  if (toolId === "remove-background") return "image/png";
  return options.outputFormat;
}

function buildImageOptions(toolId: ToolId, options: WorkspaceOptions, file: File) {
  const shouldResize =
    toolId === "image-resizer" ||
    toolId === "social-media-resizer" ||
    toolId === "svg-to-png" ||
    options.resizeEnabled;

  return {
    format: resolveOutputFormat(toolId, options),
    quality: options.quality,
    resize: shouldResize
      ? {
          enabled: true,
          width: options.width,
          height: options.height,
          mode: options.resizeMode,
        }
      : { enabled: false, width: options.width, height: options.height, mode: options.resizeMode },
    crop: {
      enabled: toolId === "image-cropper" || options.cropEnabled,
      x: options.cropX,
      y: options.cropY,
      width: options.cropWidth,
      height: options.cropHeight,
    },
    rotate: toolId === "image-rotate-flip" ? options.rotate : 0,
    flipX: toolId === "image-rotate-flip" ? options.flipX : false,
    flipY: toolId === "image-rotate-flip" ? options.flipY : false,
    filterPreset: toolId === "image-filters" ? options.filterPreset : "none",
    filterIntensity: toolId === "image-filters" ? options.filterIntensity : 0,
    blur: toolId === "image-blur" || toolId === "image-filters" ? options.blur : 0,
    invertAmount: toolId === "image-filters" ? options.invertAmount : 0,
    brightness: toolId === "image-filters" ? options.brightness : 100,
    border:
      toolId === "image-border"
        ? {
            enabled: options.borderEnabled,
            size: options.borderSize,
            color: options.borderColor,
            radius: options.borderRadius,
          }
        : undefined,
    textOverlay:
      toolId === "add-text-image"
        ? {
            enabled: true,
            text: options.textOverlayText,
            color: options.textOverlayColor,
            fontSize: options.textOverlayFontSize,
            fontFamily: options.textOverlayFontFamily,
            fontWeight: options.textOverlayFontWeight,
            fontStyle: options.textOverlayFontStyle,
            opacity: options.textOverlayOpacity,
            position: options.textOverlayPosition,
            x: options.textOverlayX,
            y: options.textOverlayY,
            background: "transparent",
            shadow: {
              enabled: options.textOverlayShadowEnabled,
              color: options.textOverlayShadowColor,
              blur: options.textOverlayShadowBlur,
            },
            outline: {
              enabled: options.textOverlayOutlineEnabled,
              color: options.textOverlayOutlineColor,
              width: options.textOverlayOutlineWidth,
            },
          }
        : undefined,
    watermark:
      toolId === "image-watermark"
        ? {
            enabled: true,
            type: options.watermarkType,
            text: options.watermarkText,
            imageFile: undefined,
            opacity: options.watermarkOpacity,
            position: options.watermarkPosition,
            color: options.watermarkColor,
            size: options.watermarkSize,
          }
        : undefined,
    removeBackground:
      toolId === "remove-background"
        ? {
            enabled: true,
            threshold: options.removeBackgroundThreshold,
          }
        : undefined,
  };
}

function ResultCard({ asset }: { asset: ProcessedAsset }) {
  const isImage = asset.mimeType.startsWith("image/");
  const { theme } = useTheme();
  const isDarkTheme = theme !== "light";

  return (
    <div
      className={`rounded-3xl border p-4 shadow-lg ${
        isDarkTheme
          ? "border-white/10 bg-slate-900/70 shadow-black/20"
          : "border-slate-200 bg-white/95 shadow-slate-300/40"
      }`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div
          className={`flex h-28 w-full items-center justify-center overflow-hidden rounded-2xl md:w-36 ${
            isDarkTheme ? "bg-slate-950/80" : "bg-slate-100"
          }`}
        >
          {isImage ? (
            <img src={asset.url} alt={asset.name} className="h-full w-full object-cover" />
          ) : (
            <div className={`text-center text-sm ${isDarkTheme ? "text-slate-300" : "text-slate-600"}`}>
              <div
                className={`mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-2xl ${
                  isDarkTheme ? "bg-teal-500/15 text-teal-300" : "bg-teal-500/15 text-teal-700"
                }`}
              >
                <BadgeCheck className="h-5 w-5" />
              </div>
              Ready
            </div>
          )}
        </div>
        <div className="flex-1">
          <p className={`truncate text-base font-semibold ${isDarkTheme ? "text-white" : "text-slate-900"}`}>{asset.name}</p>
          <div className={`mt-2 flex flex-wrap gap-2 text-sm ${isDarkTheme ? "text-slate-300" : "text-slate-600"}`}>
            <Badge variant="secondary" className={isDarkTheme ? "bg-slate-800 text-slate-200" : "bg-slate-100 text-slate-700"}>
              {asset.mimeType.replace("image/", "").replace("application/", "").toUpperCase()}
            </Badge>
            <Badge variant="secondary" className={isDarkTheme ? "bg-slate-800 text-slate-200" : "bg-slate-100 text-slate-700"}>
              {formatBytes(asset.size)}
            </Badge>
            {asset.originalSize ? (
              <Badge variant="secondary" className={isDarkTheme ? "bg-emerald-500/15 text-emerald-300" : "bg-emerald-500/10 text-emerald-700"}>
                {asset.size < asset.originalSize
                  ? `Saved ${Math.max(1, Math.round((1 - asset.size / asset.originalSize) * 100))}%`
                  : "Rebuilt"}
              </Badge>
            ) : null}
            {asset.width && asset.height ? (
              <Badge variant="secondary" className={isDarkTheme ? "bg-slate-800 text-slate-200" : "bg-slate-100 text-slate-700"}>
                {asset.width} x {asset.height}
              </Badge>
            ) : null}
          </div>
        </div>
        <Button onClick={() => downloadAsset(asset)} className="gap-2 bg-teal-500 text-slate-950 hover:bg-teal-400">
          <Download className="h-4 w-4" />
          Download
        </Button>
      </div>
    </div>
  );
}

function ToolSectionTitle({ title, count }: { title: string; count: number }) {
  const { theme } = useTheme();
  const isDarkTheme = theme !== "light";
  return (
    <div className="mb-4 flex items-end justify-between">
      <div>
        <p className={`text-xs uppercase tracking-[0.32em] ${isDarkTheme ? "text-teal-300/70" : "text-teal-700/80"}`}>Tool library</p>
        <h2 className={`mt-1 text-xl font-semibold ${isDarkTheme ? "text-white" : "text-slate-900"}`}>{title}</h2>
      </div>
      <p className={`text-sm ${isDarkTheme ? "text-slate-400" : "text-slate-500"}`}>{count} tools</p>
    </div>
  );
}

export default function Home() {
  const [location, setLocation] = useLocation();
  const toolPageId = /^\/tools\/([a-z0-9-]+)/.exec(location)?.[1];
  const convertSlug = location.slice(1);
  const convertPage = CONVERT_PAGES[convertSlug];
  const toolPage = convertPage ?? (toolPageId ? TOOL_PAGES[toolPageId] : undefined);
  useSeo({
    title: toolPage
      ? `${toolPage.name} | Image Converter`
      : "Image Converter | Convert, Compress & Resize Images Online",
    description: toolPage?.description,
    fullTitle: true,
  });
  const [activeToolId, setActiveToolId] = useState<ToolId>(() => getInitialToolId());
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<ProcessedAsset[]>([]);
  const [textInput, setTextInput] = useState("");
  const [textResult, setTextResult] = useState("");
  const [options, setOptions] = useState<WorkspaceOptions>(() =>
    createConvertOptions(window.location.pathname.slice(1), getInitialToolId()),
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [palette, setPalette] = useState<PaletteColor[]>([]);
  const [sampledColor, setSampledColor] = useState<{ hex: string; rgb: string } | null>(null);
  const [watermarkImageFile, setWatermarkImageFile] = useState<File | null>(null);
  const [isThemeReady, setIsThemeReady] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const workspaceRef = useRef<HTMLElement | null>(null);
  const watermarkFileInputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();

  const activeTool = useMemo(
    () => TOOL_DEFINITIONS.find((tool) => tool.id === activeToolId) ?? TOOL_DEFINITIONS[0],
    [activeToolId],
  );
  const ToolIcon = activeTool.icon;
  const guide = convertPage ?? TOOL_PAGES[activeTool.id];
  const heading = convertPage?.name ?? activeTool.name;

  useEffect(() => {
    if (toolPageId && toolPageId !== activeToolId && TOOL_PAGES[toolPageId]) {
      resetWorkspace(toolPageId as ToolId);
    }
  }, [toolPageId]);

  // Moving to a conversion page from a link: open its tool with its format chosen.
  useEffect(() => {
    if (!convertPage) return;
    setActiveToolId(convertPage.tool);
    setFiles([]);
    setResults([]);
    setTextResult("");
    setOptions(createConvertOptions(convertSlug, convertPage.tool));
    window.scrollTo({ top: 0 });
  }, [convertSlug]);

  useEffect(() => {
    setIsThemeReady(true);
  }, []);

  useEffect(() => {
    if (activeToolId !== "social-media-resizer") return;
    const preset = getSocialPreset(options.socialPreset);
    setOptions((current) => ({ ...current, width: preset.width, height: preset.height, resizeEnabled: true }));
  }, [activeToolId, options.socialPreset]);

  useEffect(() => {
    if (activeToolId !== "color-picker" || files.length === 0 || !canvasRef.current) {
      return;
    }

    let cancelled = false;

    void (async () => {
      const image = await loadImageFromFile(files[0]);
      const canvas = canvasRef.current;
      if (!canvas || cancelled) return;
      const ratio = image.width / image.height;
      const width = 720;
      const height = Math.max(1, Math.round(width / ratio));
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(image, 0, 0, width, height);
      const extracted = await extractPalette(files[0]);
      if (!cancelled) {
        setPalette(extracted);
      }
    })().catch((error) => {
      console.error(error);
    });

    return () => {
      cancelled = true;
    };
  }, [activeToolId, files]);

  const resetWorkspace = (toolId: ToolId) => {
    setActiveToolId(toolId);
    setFiles([]);
    setResults([]);
    setTextInput("");
    setTextResult("");
    setPalette([]);
    setSampledColor(null);
    setWatermarkImageFile(null);
    setOptions(createDefaultOptions(toolId));
    if (typeof window !== "undefined") {
      setLocation(`/tools/${toolId}`, { replace: true });
    }

    requestAnimationFrame(() => {
      const workspace = workspaceRef.current;
      if (!workspace) return;

      const stickyHeaderOffset = 96;
      const top = workspace.getBoundingClientRect().top + window.scrollY - stickyHeaderOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
  };

  const handleProcess = async () => {
    try {
      setIsProcessing(true);
      setResults([]);
      setTextResult("");

      switch (activeToolId) {
        case "image-compressor":
        case "batch-compress-images":
        case "image-converter":
        case "svg-to-png":
        case "webp-converter":
        case "avif-converter":
        case "image-resizer":
        case "image-cropper":
        case "image-rotate-flip":
        case "image-watermark":
        case "add-text-image":
        case "image-filters":
        case "image-blur":
        case "image-border":
        case "remove-background":
        case "social-media-resizer": {
          if (files.length === 0) throw new Error("Upload at least one image first");
          if (activeToolId === "image-watermark" && options.watermarkType === "image" && !watermarkImageFile) {
            throw new Error("Upload a watermark image first");
          }
          const processed = await Promise.all(
            files.map((file) =>
              processImageFile(file, {
                ...buildImageOptions(activeToolId, options, file),
                watermark:
                  activeToolId === "image-watermark"
                    ? {
                        enabled: true,
                        type: options.watermarkType,
                        text: options.watermarkText,
                        imageFile: options.watermarkType === "image" ? watermarkImageFile ?? undefined : undefined,
                        opacity: options.watermarkOpacity,
                        position: options.watermarkPosition,
                        color: options.watermarkColor,
                        size: options.watermarkSize,
                      }
                    : buildImageOptions(activeToolId, options, file).watermark,
              }),
            ),
          );
          setResults(processed);
          break;
        }

        case "image-to-base64": {
          if (files.length === 0) throw new Error("Upload one image first");
          const { dataUrl, base64 } = await convertImageToBase64(files[0]);
          setTextResult(`${base64}\n\n${dataUrl}`);
          break;
        }

        case "base64-to-image": {
          const blob = base64ToBlob(textInput);
          const asset: ProcessedAsset = {
            blob,
            url: URL.createObjectURL(blob),
            name: "decoded-image.png",
            mimeType: blob.type || "image/png",
            size: blob.size,
          };
          setResults([asset]);
          break;
        }

        case "image-to-pdf": {
          if (files.length === 0) throw new Error("Upload at least one image first");
          const pdfAsset = await createPdfFromImages(files);
          setResults([pdfAsset]);
          break;
        }

        case "pdf-compress": {
          if (files.length === 0) throw new Error("Upload one PDF first");
          const compressed = await compressPdf(files[0], options.quality);
          setResults([compressed]);
          break;
        }

        case "pdf-to-image": {
          if (files.length === 0) throw new Error("Upload one PDF first");
          const pages = await renderPdfToImages(files[0], options.outputFormat, options.quality);
          setResults(pages);
          break;
        }

        case "merge-pdf": {
          if (files.length < 2) throw new Error("Upload at least two PDFs to merge");
          const merged = await mergePdfs(files);
          setResults([merged]);
          break;
        }

        case "split-pdf": {
          if (files.length === 0) throw new Error("Upload one PDF first");
          const splitArchive = await splitPdf(files[0], options.pdfRanges);
          setResults([splitArchive]);
          break;
        }

        case "color-picker": {
          if (files.length === 0) throw new Error("Upload one image first");
          const extracted = await extractPalette(files[0]);
          setPalette(extracted);
          break;
        }
      }

      toast({
        title: `${activeTool.name} complete`,
        description:
          activeToolId === "image-to-base64"
            ? "Base64 output is ready to copy."
            : activeToolId === "color-picker"
              ? "Palette extracted. Click the preview to sample a color."
              : "Your processed files are ready.",
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "The tool could not finish processing.";
      toast({
        title: "Processing failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadAll = async () => {
    if (results.length === 0) return;
    if (results.length === 1) {
      downloadAsset(results[0]);
      return;
    }

    const archive = await createZipFromAssets(results, `${activeTool.id}-results.zip`);
    downloadAsset(archive);
  };

  const handleSampleColor = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pixel = ctx.getImageData(x, y, 1, 1).data;
    const hex = `#${[pixel[0], pixel[1], pixel[2]]
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")}`;
    setSampledColor({
      hex,
      rgb: `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`,
    });
  };

  const showDropzone = activeToolId !== "base64-to-image";
  const showFormatControl =
    activeToolId === "image-compressor" ||
    activeToolId === "batch-compress-images" ||
    activeToolId === "image-converter" ||
    activeToolId === "pdf-to-image" ||
    activeToolId === "image-filters" ||
    activeToolId === "image-blur" ||
    activeToolId === "image-resizer";
  const isDarkTheme = !isThemeReady || theme !== "light";
  const shellPanelClass = isDarkTheme
    ? "border-white/10 bg-slate-900/70 shadow-black/30"
    : "border-slate-200 bg-white/95 shadow-slate-300/35";
  const controlSurfaceClass = isDarkTheme
    ? "border-white/10 bg-slate-950 text-slate-100"
    : "border-slate-200 bg-white text-slate-900";
  const softSurfaceClass = isDarkTheme
    ? "border-white/10 bg-slate-950/60"
    : "border-slate-200 bg-slate-50/95";
  const primaryActionClass = isDarkTheme
    ? "w-full gap-2 cursor-pointer border border-teal-400/20 bg-slate-800 py-6 text-base font-semibold text-teal-100 shadow-lg shadow-black/20 hover:bg-slate-700"
    : "w-full gap-2 cursor-pointer border border-teal-500/30 bg-teal-600 py-6 text-base font-semibold text-white shadow-lg shadow-teal-200/50 hover:bg-teal-700";
  const titleClass = isDarkTheme ? "text-white" : "text-slate-900";
  const bodyClass = isDarkTheme ? "text-slate-300" : "text-slate-600";
  const mutedClass = isDarkTheme ? "text-slate-400" : "text-slate-500";
  const accentClass = isDarkTheme ? "text-teal-300/70" : "text-teal-700/80";
  const labelClass = isDarkTheme ? "text-slate-200" : "text-slate-700";
  const valueClass = isDarkTheme ? "text-sm text-slate-400" : "text-sm text-slate-500";

  return (
    <div
      className={`min-h-screen transition-colors ${
        isDarkTheme
          ? "bg-[radial-gradient(circle_at_top,rgba(20,184,166,0.18),transparent_26%),linear-gradient(180deg,#030712_0%,#020617_100%)] text-slate-100"
          : "bg-[radial-gradient(circle_at_top,rgba(20,184,166,0.12),transparent_24%),linear-gradient(180deg,#f8fafc_0%,#e2e8f0_100%)] text-slate-900"
      }`}
    >
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors ${
          isDarkTheme ? "border-white/10 bg-slate-950/70" : "border-slate-200/80 bg-white/80"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                isDarkTheme ? "bg-teal-500/20 text-teal-300" : "bg-teal-500/15 text-teal-700"
              }`}
            >
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              {toolPage ? (
                <p className={`text-xl font-semibold ${isDarkTheme ? "text-white" : "text-slate-900"}`}>Image Converter</p>
              ) : (
                <h1 className={`text-xl font-semibold ${isDarkTheme ? "text-white" : "text-slate-900"}`}>Image Converter</h1>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className={`h-11 w-11 rounded-2xl transition-colors ${
                isDarkTheme
                  ? "border-white/10 bg-slate-900/80 text-slate-100 hover:bg-slate-800"
                  : "border-slate-200 bg-white/90 text-slate-700 hover:bg-slate-100"
              }`}
              onClick={() => setTheme(isDarkTheme ? "light" : "dark")}
              aria-label={isDarkTheme ? "Switch to light mode" : "Switch to dark mode"}
            >
              {isDarkTheme ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <div className="-mx-2 overflow-x-auto px-2 pb-1 xl:mx-0 xl:px-0 xl:pb-0">
              <Menubar
                className={`h-auto gap-1 rounded-2xl border p-1.5 shadow-none transition-colors ${
                  isDarkTheme ? "border-white/10 bg-slate-900/80" : "border-slate-200 bg-white/90"
                }`}
              >
              {categories.map((category) => {
                const categoryTools = TOOL_DEFINITIONS.filter((tool) => tool.category === category);
                const meta = CATEGORY_META[category];
                const CategoryIcon = meta.icon;
                const isActiveCategory = activeTool.category === category;

                return (
                  <MenubarMenu key={category}>
                    <MenubarTrigger
                      className={`gap-2 rounded-xl border px-3 py-2 text-sm whitespace-nowrap transition ${
                        isActiveCategory
                          ? isDarkTheme
                            ? "border-teal-400/20 bg-teal-500/10 text-teal-100"
                            : "border-teal-300/40 bg-teal-500/10 text-teal-700"
                          : isDarkTheme
                            ? "border-transparent bg-transparent text-slate-200 hover:bg-slate-800/80 hover:text-white data-[state=open]:bg-slate-800 data-[state=open]:text-white"
                            : "border-transparent bg-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900"
                      }`}
                    >
                      <CategoryIcon className={`h-4 w-4 ${meta.accentClass}`} />
                      <span>{category}</span>
                      <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
                    </MenubarTrigger>
                    <MenubarContent
                      className={`min-w-[21rem] p-2 shadow-2xl backdrop-blur-xl transition-colors ${
                        isDarkTheme
                          ? "border-white/10 bg-slate-900/95 text-slate-100 shadow-black/40"
                          : "border-slate-200 bg-white/95 text-slate-900 shadow-slate-300/40"
                      }`}
                    >
                      {categoryTools.map((tool) => {
                        const ToolIcon = tool.icon;
                        const isActiveTool = tool.id === activeToolId;

                        return (
                          <MenubarItem
                            key={tool.id}
                            onClick={() => resetWorkspace(tool.id)}
                            className={`cursor-pointer items-start gap-3 rounded-2xl px-3 py-3 focus:bg-slate-800 focus:text-white ${
                              isActiveTool
                                ? isDarkTheme
                                  ? "bg-teal-500/10 text-teal-100"
                                  : "bg-teal-500/10 text-teal-700"
                                : isDarkTheme
                                  ? "text-slate-100"
                                  : "text-slate-900"
                            }`}
                          >
                            <ToolIcon
                              className={`mt-0.5 h-5 w-5 min-w-5 shrink-0 stroke-[2.25] ${
                                isActiveTool
                                  ? isDarkTheme
                                    ? "text-teal-300"
                                    : "text-teal-700"
                                  : meta.accentClass
                              }`}
                            />
                            <div className="min-w-0">
                              <p
                                className={`truncate text-sm font-semibold ${
                                  isActiveTool
                                    ? isDarkTheme
                                      ? "text-teal-100"
                                      : "text-teal-700"
                                    : isDarkTheme
                                      ? "text-white"
                                      : "text-slate-900"
                                }`}
                              >
                                {tool.name}
                              </p>
                              <p className={`mt-1 line-clamp-2 text-xs leading-5 ${isDarkTheme ? "text-slate-400" : "text-slate-500"}`}>
                                {tool.description}
                              </p>
                            </div>
                          </MenubarItem>
                        );
                      })}
                    </MenubarContent>
                  </MenubarMenu>
                );
              })}
              </Menubar>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <section ref={workspaceRef} className="grid gap-8 lg:grid-cols-[1.3fr_0.9fr]">
          <div className={`rounded-[32px] border p-6 shadow-2xl ${shellPanelClass}`}>
            <div className={`flex flex-col gap-4 border-b pb-6 md:flex-row md:items-start md:justify-between ${isDarkTheme ? "border-white/10" : "border-slate-200"}`}>
              <div className="flex gap-4">
                <div className={`flex h-14 w-14 items-center justify-center rounded-3xl ${isDarkTheme ? "bg-teal-500/15 text-teal-300" : "bg-teal-500/15 text-teal-700"}`}>
                  <ToolIcon className="h-6 w-6" />
                </div>
                <div>
                  <p className={`text-xs uppercase tracking-[0.28em] ${accentClass}`}>{activeTool.category}</p>
                  {toolPage ? (
                    <h1 className={`mt-2 text-3xl font-semibold ${titleClass}`}>{heading}</h1>
                  ) : (
                    <h2 className={`mt-2 text-3xl font-semibold ${titleClass}`}>{activeTool.name}</h2>
                  )}
                  <p className={`mt-2 max-w-2xl text-sm leading-6 ${bodyClass}`}>{convertPage?.description ?? activeTool.description}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeTool.chips.map((chip) => (
                  <Badge key={chip} className={isDarkTheme ? "border border-teal-400/15 bg-teal-500/10 text-teal-200" : "border border-teal-500/15 bg-teal-500/10 text-teal-700"}>
                    {chip}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-6">
              {showDropzone ? (
                <Dropzone
                  onFilesAccepted={(incoming) => setFiles((current) => [...current, ...incoming])}
                  accept={activeTool.accepts}
                  allowMultiple={activeTool.allowMultiple}
                  fileFilter={activeTool.fileFilter}
                  title={activeTool.allowMultiple === false ? "Drop or pick a file" : "Drop files for this tool"}
                  helperText={
                    activeTool.id === "merge-pdf" || activeTool.id === "split-pdf" || activeTool.id === "pdf-compress"
                      ? "or click to browse. Supports PDF documents only."
                      : "or click to browse. Files stay in your browser and never hit a server."
                  }
                />
              ) : (
                <div className="rounded-[28px] border border-white/10 bg-slate-950/60 p-5">
                  <Label className={labelClass}>Paste Base64 or a full Data URL</Label>
                  <Textarea
                    value={textInput}
                    onChange={(event) => setTextInput(event.target.value)}
                    rows={10}
                    className="mt-3 border-white/10 bg-slate-900 text-slate-100"
                    placeholder="data:image/png;base64,iVBORw0KGgo..."
                  />
                </div>
              )}

              {files.length > 0 ? (
                <div className="rounded-[28px] border border-white/10 bg-slate-950/60 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-white">Queued files</p>
                      <p className="text-xs text-slate-400">{files.length} item(s) ready</p>
                    </div>
                    <Button
                      variant="ghost"
                      className="text-slate-300 hover:bg-white/5 hover:text-white"
                      onClick={() => {
                        setFiles([]);
                        setResults([]);
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Clear
                    </Button>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {files.map((file, index) => (
                      <div key={`${file.name}-${index}`} className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
                        <p className="truncate text-sm font-medium text-slate-100">{file.name}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {file.type || "Unknown"} • {formatBytes(file.size)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className={`flex flex-col rounded-[32px] border p-6 shadow-2xl lg:sticky lg:top-28 lg:max-h-[calc(100vh-8rem)] lg:overflow-hidden ${shellPanelClass}`}>
            <p className={`text-xs uppercase tracking-[0.3em] ${accentClass}`}>Controls</p>
            <h3 className={`mt-2 text-2xl font-semibold ${titleClass}`}>Tool settings</h3>
            <div className="mt-6 space-y-5 lg:flex-1 lg:overflow-y-auto lg:pr-2">
              {showFormatControl ? (
                <div className="space-y-2">
                  <Label className={labelClass}>Output format</Label>
                  <Select
                    value={options.outputFormat}
                    onValueChange={(value: ImageMimeType) => setOptions((current) => ({ ...current, outputFormat: value }))}
                  >
                    <SelectTrigger className={controlSurfaceClass}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FORMAT_OPTIONS.map((format) => (
                        <SelectItem key={format.value} value={format.value}>
                          {format.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : null}

              {[
                "image-compressor",
                "batch-compress-images",
                "image-converter",
                "webp-converter",
                "avif-converter",
                "pdf-compress",
                "pdf-to-image",
                "image-filters",
                "image-blur",
              ].includes(activeToolId) ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className={labelClass}>Quality</Label>
                    <span className={valueClass}>{options.quality}%</span>
                  </div>
                  <Slider
                    value={[options.quality]}
                    onValueChange={([value]) => setOptions((current) => ({ ...current, quality: value }))}
                    max={100}
                    min={1}
                    step={1}
                  />
                </div>
              ) : null}

              {["image-resizer", "image-converter", "svg-to-png", "social-media-resizer"].includes(activeToolId) ? (
                <>
                  {activeToolId === "social-media-resizer" ? (
                    <div className="space-y-2">
                      <Label className={labelClass}>Preset</Label>
                      <Select
                        value={options.socialPreset}
                        onValueChange={(value: WorkspaceOptions["socialPreset"]) =>
                          setOptions((current) => ({ ...current, socialPreset: value }))
                        }
                      >
                        <SelectTrigger className={controlSurfaceClass}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="instagram">Instagram Post</SelectItem>
                          <SelectItem value="story">Story / Reel Cover</SelectItem>
                          <SelectItem value="youtube">YouTube Thumbnail</SelectItem>
                          <SelectItem value="facebook">Facebook Cover</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  ) : null}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className={labelClass}>Width</Label>
                      <Input
                        type="number"
                        value={activeToolId === "image-converter" && !options.resizeEnabled ? "" : options.width}
                        placeholder="Original"
                        onChange={(event) =>
                          setOptions((current) => ({
                            ...current,
                            width: Number(event.target.value) || 1,
                            resizeEnabled:
                              current.resizeEnabled ||
                              [
                                "image-converter",
                                "image-resizer",
                                "svg-to-png",
                                "social-media-resizer",
                              ].includes(activeToolId),
                          }))
                        }
                        className={controlSurfaceClass}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className={labelClass}>Height</Label>
                      <Input
                        type="number"
                        value={activeToolId === "image-converter" && !options.resizeEnabled ? "" : options.height}
                        placeholder="Original"
                        onChange={(event) =>
                          setOptions((current) => ({
                            ...current,
                            height: Number(event.target.value) || 1,
                            resizeEnabled:
                              current.resizeEnabled ||
                              [
                                "image-converter",
                                "image-resizer",
                                "svg-to-png",
                                "social-media-resizer",
                              ].includes(activeToolId),
                          }))
                        }
                        className={controlSurfaceClass}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className={labelClass}>Resize mode</Label>
                    <Select
                      value={options.resizeMode}
                      onValueChange={(value: ResizeMode) =>
                        setOptions((current) => ({
                          ...current,
                          resizeMode: value,
                          resizeEnabled:
                            current.resizeEnabled ||
                            [
                              "image-converter",
                              "image-resizer",
                              "svg-to-png",
                              "social-media-resizer",
                            ].includes(activeToolId),
                        }))
                      }
                    >
                      <SelectTrigger className={controlSurfaceClass}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="contain">Contain</SelectItem>
                        <SelectItem value="cover">Cover</SelectItem>
                        <SelectItem value="stretch">Stretch</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              ) : null}

              {activeToolId === "image-cropper" ? (
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["X %", "cropX"],
                    ["Y %", "cropY"],
                    ["Width %", "cropWidth"],
                    ["Height %", "cropHeight"],
                  ].map(([label, key]) => (
                    <div key={key} className="space-y-2">
                      <Label className={labelClass}>{label}</Label>
                      <Input
                        type="number"
                        value={options[key as keyof WorkspaceOptions] as number}
                        onChange={(event) =>
                          setOptions((current) => ({
                            ...current,
                            [key]: Number(event.target.value) || 0,
                          }))
                        }
                        className={controlSurfaceClass}
                      />
                    </div>
                  ))}
                </div>
              ) : null}

              {activeToolId === "image-rotate-flip" ? (
                <>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={labelClass}>Rotate angle</Label>
                      <span className={valueClass}>{options.rotate}°</span>
                    </div>
                    <Slider
                      value={[options.rotate]}
                      onValueChange={([value]) => setOptions((current) => ({ ...current, rotate: value }))}
                      min={0}
                      max={360}
                      step={1}
                    />
                  </div>
                  <div className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${softSurfaceClass}`}>
                    <Label className={labelClass}>Flip horizontally</Label>
                    <Switch
                      checked={options.flipX}
                      onCheckedChange={(checked) => setOptions((current) => ({ ...current, flipX: checked }))}
                    />
                  </div>
                  <div className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${softSurfaceClass}`}>
                    <Label className={labelClass}>Flip vertically</Label>
                    <Switch
                      checked={options.flipY}
                      onCheckedChange={(checked) => setOptions((current) => ({ ...current, flipY: checked }))}
                    />
                  </div>
                </>
              ) : null}

              {activeToolId === "image-watermark" ? (
                <>
                  <Tabs
                    value={options.watermarkType}
                    onValueChange={(value) =>
                      setOptions((current) => ({ ...current, watermarkType: value as WorkspaceOptions["watermarkType"] }))
                    }
                    className="space-y-4"
                  >
                    <TabsList className="grid w-full grid-cols-2 rounded-2xl border border-white/10 bg-slate-950 p-1">
                      <TabsTrigger
                        value="text"
                        className="rounded-xl text-slate-300 data-[state=active]:bg-teal-500 data-[state=active]:text-slate-950"
                      >
                        Text watermark
                      </TabsTrigger>
                      <TabsTrigger
                        value="image"
                        className="rounded-xl text-slate-300 data-[state=active]:bg-teal-500 data-[state=active]:text-slate-950"
                      >
                        Image watermark
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="text" className="space-y-4">
                      <div className="space-y-2">
                  <Label className={labelClass}>Watermark text</Label>
                        <Input
                          value={options.watermarkText}
                          onChange={(event) =>
                            setOptions((current) => ({ ...current, watermarkText: event.target.value }))
                          }
                          className="border-white/10 bg-slate-950 text-slate-100"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className={labelClass}>Color</Label>
                        <Input
                          type="color"
                          value={options.watermarkColor}
                          onChange={(event) => setOptions((current) => ({ ...current, watermarkColor: event.target.value }))}
                          className="h-11 border-white/10 bg-slate-950 p-1"
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="image" className="space-y-4">
                      <div className="space-y-2">
                        <Label className={labelClass}>Watermark image</Label>
                        <div className="rounded-2xl border border-dashed border-white/10 bg-slate-950/70 p-4">
                          <input
                            ref={watermarkFileInputRef}
                            type="file"
                            accept="image/png,image/jpeg,image/webp,image/svg+xml,image/avif"
                            className="hidden"
                            onChange={(event) => {
                              const selectedFile = event.target.files?.[0] ?? null;
                              setWatermarkImageFile(selectedFile);
                              event.target.value = "";
                            }}
                          />
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                            <Button
                              type="button"
                              variant="outline"
                              className="justify-center border-white/10 bg-slate-900 text-slate-100 hover:bg-slate-800"
                              onClick={() => watermarkFileInputRef.current?.click()}
                            >
                              Choose watermark image
                            </Button>
                            <p className="min-w-0 text-sm text-slate-400">
                              <span className="block truncate">
                                {watermarkImageFile ? watermarkImageFile.name : "No file chosen"}
                              </span>
                            </p>
                          </div>
                          <p className="mt-3 text-sm text-slate-400">
                            PNG, JPG, WebP, SVG, and AVIF are supported.
                          </p>
                          {watermarkImageFile ? (
                            <Button
                              type="button"
                              variant="ghost"
                              className="mt-3 h-auto px-0 text-sm text-slate-300 hover:bg-transparent hover:text-white"
                              onClick={() => setWatermarkImageFile(null)}
                            >
                              Remove watermark image
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>

                  <div className="space-y-2">
                    <Label className={labelClass}>Position</Label>
                    <Select
                      value={options.watermarkPosition}
                      onValueChange={(value: WatermarkPosition) =>
                        setOptions((current) => ({ ...current, watermarkPosition: value }))
                      }
                    >
                      <SelectTrigger className={controlSurfaceClass}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="top-left">Top left</SelectItem>
                        <SelectItem value="top-right">Top right</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="bottom-left">Bottom left</SelectItem>
                        <SelectItem value="bottom-right">Bottom right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={labelClass}>Watermark size</Label>
                      <span className={valueClass}>
                        {options.watermarkType === "image" ? `${options.watermarkSize}%` : `${options.watermarkSize}px`}
                      </span>
                    </div>
                    <Slider
                      value={[options.watermarkSize]}
                      onValueChange={([value]) => setOptions((current) => ({ ...current, watermarkSize: value }))}
                      min={options.watermarkType === "image" ? 5 : 12}
                      max={options.watermarkType === "image" ? 100 : 1200}
                      step={1}
                    />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={labelClass}>Opacity</Label>
                      <span className={valueClass}>{options.watermarkOpacity}%</span>
                    </div>
                    <Slider
                      value={[options.watermarkOpacity]}
                      onValueChange={([value]) => setOptions((current) => ({ ...current, watermarkOpacity: value }))}
                      min={0}
                      max={100}
                      step={1}
                    />
                  </div>
                </>
              ) : null}

              {activeToolId === "add-text-image" ? (
                <>
                  <div className="space-y-2">
                    <Label className={labelClass}>Overlay text</Label>
                    <Textarea
                      value={options.textOverlayText}
                      onChange={(event) => setOptions((current) => ({ ...current, textOverlayText: event.target.value }))}
                      className="border-white/10 bg-slate-950 text-slate-100"
                      rows={4}
                    />
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4 space-y-4">
                    <h4 className="text-lg font-semibold text-white">Font Settings</h4>
                    <div className="space-y-2">
                      <Label className={labelClass}>Font family</Label>
                      <Select
                        value={options.textOverlayFontFamily}
                        onValueChange={(value) => setOptions((current) => ({ ...current, textOverlayFontFamily: value }))}
                      >
                        <SelectTrigger className={controlSurfaceClass}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Arial">Arial</SelectItem>
                          <SelectItem value="Georgia">Georgia</SelectItem>
                          <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                          <SelectItem value="Verdana">Verdana</SelectItem>
                          <SelectItem value="Trebuchet MS">Trebuchet MS</SelectItem>
                          <SelectItem value="Courier New">Courier New</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className={labelClass}>Font size</Label>
                        <span className={valueClass}>{options.textOverlayFontSize}px</span>
                      </div>
                      <Slider
                        value={[options.textOverlayFontSize]}
                        onValueChange={([value]) => setOptions((current) => ({ ...current, textOverlayFontSize: value }))}
                        min={12}
                        max={1200}
                        step={1}
                      />
                    </div>
                    <div className="grid grid-cols-[auto_1fr] items-end gap-3">
                      <div className="space-y-2">
                        <Label className={labelClass}>Color</Label>
                        <Input
                          type="color"
                          value={options.textOverlayColor}
                          onChange={(event) => setOptions((current) => ({ ...current, textOverlayColor: event.target.value }))}
                          className="h-11 w-16 border-white/10 bg-slate-950 p-1"
                        />
                      </div>
                      <div className="flex gap-3">
                        <Button
                          type="button"
                          variant={options.textOverlayFontWeight === "bold" ? "default" : "outline"}
                          className="min-w-12 border-white/10"
                          onClick={() =>
                            setOptions((current) => ({
                              ...current,
                              textOverlayFontWeight: current.textOverlayFontWeight === "bold" ? "normal" : "bold",
                            }))
                          }
                        >
                          B
                        </Button>
                        <Button
                          type="button"
                          variant={options.textOverlayFontStyle === "italic" ? "default" : "outline"}
                          className="min-w-12 border-white/10 italic"
                          onClick={() =>
                            setOptions((current) => ({
                              ...current,
                              textOverlayFontStyle: current.textOverlayFontStyle === "italic" ? "normal" : "italic",
                            }))
                          }
                        >
                          I
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className={labelClass}>Position</Label>
                    <Select
                      value={options.textOverlayPosition}
                      onValueChange={(value: WatermarkPosition) =>
                        setOptions((current) => ({ ...current, textOverlayPosition: value }))
                      }
                    >
                      <SelectTrigger className={controlSurfaceClass}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="top-left">Top left</SelectItem>
                        <SelectItem value="top-right">Top right</SelectItem>
                        <SelectItem value="center">Center</SelectItem>
                        <SelectItem value="bottom-left">Bottom left</SelectItem>
                        <SelectItem value="bottom-right">Bottom right</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4 space-y-5">
                    <h4 className="text-lg font-semibold text-white">Effects</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className={labelClass}>Opacity</Label>
                        <span className={valueClass}>{options.textOverlayOpacity}%</span>
                      </div>
                      <Slider
                        value={[options.textOverlayOpacity]}
                        onValueChange={([value]) => setOptions((current) => ({ ...current, textOverlayOpacity: value }))}
                        min={0}
                        max={100}
                        step={1}
                      />
                    </div>
                    <div className="border-t border-white/10 pt-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <Label className={labelClass}>Text shadow</Label>
                        <Switch
                          checked={options.textOverlayShadowEnabled}
                          onCheckedChange={(checked) => setOptions((current) => ({ ...current, textOverlayShadowEnabled: checked }))}
                        />
                      </div>
                      <div className="grid grid-cols-[auto_1fr] items-end gap-3">
                        <Input
                          type="color"
                          value={options.textOverlayShadowColor}
                          onChange={(event) => setOptions((current) => ({ ...current, textOverlayShadowColor: event.target.value }))}
                          className="h-11 w-16 border-white/10 bg-slate-950 p-1"
                        />
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label className={labelClass}>Blur</Label>
                            <span className={valueClass}>{options.textOverlayShadowBlur}</span>
                          </div>
                          <Slider
                            value={[options.textOverlayShadowBlur]}
                            onValueChange={([value]) => setOptions((current) => ({ ...current, textOverlayShadowBlur: value }))}
                            min={0}
                            max={50}
                            step={1}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-white/10 pt-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <Label className={labelClass}>Text outline</Label>
                        <Switch
                          checked={options.textOverlayOutlineEnabled}
                          onCheckedChange={(checked) => setOptions((current) => ({ ...current, textOverlayOutlineEnabled: checked }))}
                        />
                      </div>
                      <div className="grid grid-cols-[auto_1fr] items-end gap-3">
                        <Input
                          type="color"
                          value={options.textOverlayOutlineColor}
                          onChange={(event) => setOptions((current) => ({ ...current, textOverlayOutlineColor: event.target.value }))}
                          className="h-11 w-16 border-white/10 bg-slate-950 p-1"
                        />
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label className={labelClass}>Width</Label>
                            <span className={valueClass}>{options.textOverlayOutlineWidth}</span>
                          </div>
                          <Slider
                            value={[options.textOverlayOutlineWidth]}
                            onValueChange={([value]) => setOptions((current) => ({ ...current, textOverlayOutlineWidth: value }))}
                            min={1}
                            max={20}
                            step={1}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : null}

              {activeToolId === "image-filters" ? (
                <>
                  <div className="space-y-2">
                    <Label className={labelClass}>Filter preset</Label>
                    <Select
                      value={options.filterPreset}
                      onValueChange={(value: WorkspaceOptions["filterPreset"]) =>
                        setOptions((current) => ({ ...current, filterPreset: value }))
                      }
                    >
                      <SelectTrigger className={controlSurfaceClass}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        <SelectItem value="grayscale">Grayscale</SelectItem>
                        <SelectItem value="sepia">Sepia</SelectItem>
                        <SelectItem value="invert">Invert</SelectItem>
                        <SelectItem value="contrast">Contrast</SelectItem>
                        <SelectItem value="warm">Warm</SelectItem>
                        <SelectItem value="cool">Cool</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={labelClass}>Intensity</Label>
                      <span className={valueClass}>{options.filterIntensity}%</span>
                    </div>
                    <Slider
                      value={[options.filterIntensity]}
                      onValueChange={([value]) => setOptions((current) => ({ ...current, filterIntensity: value }))}
                      min={0}
                      max={100}
                      step={1}
                    />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={labelClass}>Blur</Label>
                      <span className={valueClass}>{options.blur}px</span>
                    </div>
                    <Slider
                      value={[options.blur]}
                      onValueChange={([value]) => setOptions((current) => ({ ...current, blur: value }))}
                      min={0}
                      max={40}
                      step={1}
                    />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={labelClass}>Invert</Label>
                      <span className={valueClass}>{options.invertAmount}%</span>
                    </div>
                    <Slider
                      value={[options.invertAmount]}
                      onValueChange={([value]) => setOptions((current) => ({ ...current, invertAmount: value }))}
                      min={0}
                      max={100}
                      step={1}
                    />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label className={labelClass}>Brightness</Label>
                      <span className={valueClass}>{options.brightness}%</span>
                    </div>
                    <Slider
                      value={[options.brightness]}
                      onValueChange={([value]) => setOptions((current) => ({ ...current, brightness: value }))}
                      min={0}
                      max={200}
                      step={1}
                    />
                  </div>
                </>
              ) : null}

              {activeToolId === "image-blur" ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className={labelClass}>Blur radius</Label>
                    <span className={valueClass}>{options.blur}px</span>
                  </div>
                  <Slider
                    value={[options.blur]}
                    onValueChange={([value]) => setOptions((current) => ({ ...current, blur: value }))}
                    min={0}
                    max={40}
                    step={1}
                  />
                </div>
              ) : null}

              {activeToolId === "image-border" ? (
                <>
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
                    <Label className={labelClass}>Enable border</Label>
                    <Switch
                      checked={options.borderEnabled}
                      onCheckedChange={(checked) => setOptions((current) => ({ ...current, borderEnabled: checked }))}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className={labelClass}>Border size</Label>
                      <Input
                        type="number"
                        value={options.borderSize}
                        onChange={(event) =>
                          setOptions((current) => ({ ...current, borderSize: Number(event.target.value) || 0 }))
                        }
                        className="border-white/10 bg-slate-950 text-slate-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className={labelClass}>Radius</Label>
                      <Input
                        type="number"
                        value={options.borderRadius}
                        onChange={(event) =>
                          setOptions((current) => ({ ...current, borderRadius: Number(event.target.value) || 0 }))
                        }
                        className="border-white/10 bg-slate-950 text-slate-100"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className={labelClass}>Border color</Label>
                    <Input
                      type="color"
                      value={options.borderColor}
                      onChange={(event) => setOptions((current) => ({ ...current, borderColor: event.target.value }))}
                      className="h-11 border-white/10 bg-slate-950 p-1"
                    />
                  </div>
                </>
              ) : null}

              {activeToolId === "remove-background" ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className={labelClass}>Removal threshold</Label>
                    <span className={valueClass}>{options.removeBackgroundThreshold}</span>
                  </div>
                  <Slider
                    value={[options.removeBackgroundThreshold]}
                    onValueChange={([value]) =>
                      setOptions((current) => ({ ...current, removeBackgroundThreshold: value }))
                    }
                    min={5}
                    max={150}
                    step={1}
                  />
                </div>
              ) : null}

              {activeToolId === "split-pdf" ? (
                <div className="space-y-2">
                  <Label className={labelClass}>Page ranges</Label>
                  <Input
                    value={options.pdfRanges}
                    onChange={(event) => setOptions((current) => ({ ...current, pdfRanges: event.target.value }))}
                    className="border-white/10 bg-slate-950 text-slate-100"
                    placeholder="1-2,4,7-9"
                  />
                </div>
              ) : null}

              <Button
                onClick={handleProcess}
                disabled={isProcessing}
                className={primaryActionClass}
              >
                {isProcessing ? "Processing..." : `Run ${activeTool.name}`}
              </Button>
            </div>
          </div>
        </section>

        <section className={`mt-10 rounded-[32px] border p-6 shadow-2xl ${shellPanelClass}`}>
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className={`text-xs uppercase tracking-[0.28em] ${accentClass}`}>Results</p>
              <h3 className={`mt-2 text-2xl font-semibold ${titleClass}`}>Processed output</h3>
            </div>
            {results.length > 0 ? (
              <Button onClick={handleDownloadAll} className={isDarkTheme ? "gap-2 bg-slate-100 text-slate-950 hover:bg-white" : "gap-2 bg-slate-900 text-white hover:bg-slate-800"}>
                <Download className="h-4 w-4" />
                {results.length > 1 ? "Download all" : "Download file"}
              </Button>
            ) : null}
          </div>

          {activeToolId === "image-to-base64" && textResult ? (
            <div className="space-y-4">
              <Textarea value={textResult} readOnly rows={12} className="border-white/10 bg-slate-950 text-slate-100" />
              <Button
                className="gap-2 bg-teal-500 text-slate-950 hover:bg-teal-400"
                onClick={async () => {
                  await navigator.clipboard.writeText(textResult);
                  toast({ title: "Copied", description: "Base64 output copied to the clipboard." });
                }}
              >
                <Copy className="h-4 w-4" />
                Copy output
              </Button>
            </div>
          ) : null}

          {activeToolId === "color-picker" ? (
            <div className="space-y-5">
              <div className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/70 p-3">
                <canvas ref={canvasRef} className="w-full cursor-crosshair rounded-2xl" onClick={handleSampleColor} />
              </div>
              {sampledColor ? (
                <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-4">
                  <p className="text-sm font-semibold text-white">Sampled color</p>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl border border-white/10" style={{ backgroundColor: sampledColor.hex }} />
                    <div className="text-sm text-slate-300">
                      <p>{sampledColor.hex}</p>
                      <p>{sampledColor.rgb}</p>
                    </div>
                  </div>
                </div>
              ) : null}
              {palette.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-3">
                  {palette.map((color) => (
                    <button
                      key={`${color.hex}-${color.count}`}
                      type="button"
                      onClick={() => {
                        setSampledColor({ hex: color.hex, rgb: color.rgb });
                        navigator.clipboard.writeText(color.hex).catch(() => undefined);
                      }}
                      className="rounded-3xl border border-white/10 bg-slate-950/70 p-4 text-left transition hover:border-teal-400/40"
                    >
                      <div className="mb-3 h-16 rounded-2xl border border-white/10" style={{ backgroundColor: color.hex }} />
                      <p className="font-medium text-white">{color.hex}</p>
                      <p className="mt-1 text-sm text-slate-400">{color.rgb}</p>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">Upload an image, then click the preview to sample colors.</p>
              )}
            </div>
          ) : null}

          {results.length > 0 ? (
            <div className="space-y-4">
              {results.map((asset) => (
                <ResultCard key={`${asset.name}-${asset.size}`} asset={asset} />
              ))}
            </div>
          ) : !textResult && activeToolId !== "color-picker" ? (
            <div className={`rounded-[28px] border border-dashed p-10 text-center ${isDarkTheme ? "border-white/10 bg-slate-950/50 text-slate-400" : "border-slate-300 bg-white/70 text-slate-500"}`}>
              Run a tool and the output will appear here.
            </div>
          ) : null}
        </section>

        <section className="mt-10 space-y-8">
          {categories.map((category) => {
            const tools = TOOL_DEFINITIONS.filter((tool) => tool.category === category);
            return (
              <div key={category}>
                <ToolSectionTitle title={category} count={tools.length} />
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                  {tools.map((tool) => {
                    const Icon = tool.icon;
                    const isActive = tool.id === activeToolId;
                    return (
                      <motion.button
                        whileHover={{ y: -3 }}
                        key={tool.id}
                        type="button"
                        onClick={() => resetWorkspace(tool.id)}
                        className={`rounded-[28px] border p-5 text-left transition ${
                          isActive
                            ? "border-teal-400/40 bg-teal-500/10 shadow-lg shadow-teal-500/10"
                            : isDarkTheme
                              ? "border-white/10 bg-slate-900/60 hover:border-teal-300/25 hover:bg-slate-900/90"
                              : "border-slate-200 bg-white/92 shadow-sm shadow-slate-200/60 hover:border-teal-300/30 hover:bg-white"
                        }`}
                      >
                        <div className="mb-5 flex items-start justify-between">
                          <div
                            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
                              isActive
                                ? isDarkTheme
                                  ? "bg-teal-500/20 text-teal-300"
                                  : "bg-teal-500/15 text-teal-700"
                                : isDarkTheme
                                  ? "bg-slate-800 text-slate-200"
                                  : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <Badge className={isDarkTheme ? "border border-white/10 bg-slate-800 text-slate-200" : "border border-slate-200 bg-slate-100 text-slate-700"}>
                            {tool.category}
                          </Badge>
                        </div>
                        <h4 className={`text-lg font-semibold ${isActive ? (isDarkTheme ? "text-teal-200" : "text-teal-700") : titleClass}`}>
                          {tool.name}
                        </h4>
                        <p className={`mt-2 text-sm leading-6 ${mutedClass}`}>{tool.description}</p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {tool.chips.slice(0, 3).map((chip) => (
                            <span
                              key={chip}
                              className={isDarkTheme ? "rounded-full border border-teal-400/10 bg-teal-500/10 px-2.5 py-1 text-xs text-teal-200" : "rounded-full border border-teal-500/10 bg-teal-500/10 px-2.5 py-1 text-xs text-teal-700"}
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>
        {guide && (
          <section className={`mt-10 rounded-[32px] border p-6 ${shellPanelClass}`}>
            <h2 className={`text-2xl font-semibold ${titleClass}`}>How to use {heading}</h2>
            <p className={`mt-3 text-sm leading-6 ${bodyClass}`}>{guide.intro}</p>
            <ol className={`mt-3 list-decimal pl-5 text-sm leading-6 ${bodyClass}`}>
              {guide.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
            {guide.faq.map(([question, answer]) => (
              <div key={question} className="mt-5">
                <h3 className={`font-semibold ${titleClass}`}>{question}</h3>
                <p className={`mt-1 text-sm leading-6 ${bodyClass}`}>{answer}</p>
              </div>
            ))}
            <nav aria-label="All tools" className="mt-8 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {Object.entries(TOOL_PAGES).map(([id, page]) => (
                <Link key={id} href={`/tools/${id}`} className={`underline underline-offset-4 ${bodyClass}`}>
                  {page.name}
                </Link>
              ))}
            </nav>
            <nav aria-label="Popular conversions" className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {Object.entries(CONVERT_PAGES).map(([id, page]) => (
                <Link key={id} href={`/${id}`} className={`underline underline-offset-4 ${bodyClass}`}>
                  {page.name}
                </Link>
              ))}
            </nav>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
