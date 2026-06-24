import { useTheme } from "next-themes";
import { Link, useLocation } from "wouter";
import {
  ArrowRightLeft,
  Binary,
  Blend,
  ChevronDown,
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
  Moon,
  Pipette,
  RotateCw,
  Rows3,
  ScanSearch,
  ScissorsLineDashed,
  Sparkles,
  SquareDashedBottomCode,
  Sun,
  Type,
  WandSparkles,
  Zap,
  Box,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarTrigger } from "@/components/ui/menubar";

type ToolCategory =
  | "Compression"
  | "Conversion"
  | "PDF Tools"
  | "Editing"
  | "Optimization"
  | "Design & Social";

type ToolLink = {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
};

const CATEGORY_META: Record<
  ToolCategory,
  { icon: React.ComponentType<{ className?: string }>; accentClass: string }
> = {
  Compression: { icon: Minimize2, accentClass: "text-emerald-300" },
  Conversion: { icon: ArrowRightLeft, accentClass: "text-sky-300" },
  "PDF Tools": { icon: FileArchive, accentClass: "text-slate-200" },
  Editing: { icon: Type, accentClass: "text-amber-300" },
  Optimization: { icon: Zap, accentClass: "text-yellow-300" },
  "Design & Social": { icon: Rows3, accentClass: "text-fuchsia-300" },
};

const TOOL_GROUPS: Record<ToolCategory, ToolLink[]> = {
  Compression: [
    { id: "image-compressor", name: "Image Compressor", description: "Reduce image size with quality controls.", icon: Minimize2 },
    { id: "batch-compress-images", name: "Batch Compress Images", description: "Compress multiple images and download a ZIP.", icon: Images },
  ],
  Conversion: [
    { id: "image-converter", name: "Image Converter", description: "Convert between PNG, JPEG, WebP, and AVIF.", icon: ArrowRightLeft },
    { id: "image-to-base64", name: "Image to Base64", description: "Encode uploaded images as Base64 or Data URLs.", icon: Binary },
    { id: "base64-to-image", name: "Base64 to Image", description: "Decode Base64 back into a downloadable image.", icon: FileOutput },
    { id: "svg-to-png", name: "SVG to PNG", description: "Rasterize SVG artwork into PNG output.", icon: SquareDashedBottomCode },
    { id: "webp-converter", name: "WebP Converter", description: "Convert to and from WebP.", icon: Blend },
    { id: "avif-converter", name: "AVIF Converter", description: "Create efficient AVIF exports.", icon: Sparkles },
  ],
  "PDF Tools": [
    { id: "image-to-pdf", name: "Image to PDF", description: "Convert one or many images into a PDF.", icon: FilePlus2 },
    { id: "pdf-compress", name: "PDF Compress", description: "Reduce PDF size with image-quality controls.", icon: FileArchive },
    { id: "pdf-to-image", name: "PDF to Image", description: "Render PDF pages into image files.", icon: FileImage },
    { id: "merge-pdf", name: "Merge PDF", description: "Combine multiple PDFs into one file.", icon: FolderUp },
    { id: "split-pdf", name: "Split PDF", description: "Split a PDF by page ranges.", icon: ScissorsLineDashed },
  ],
  Editing: [
    { id: "image-resizer", name: "Image Resizer", description: "Resize images to exact dimensions.", icon: ScanSearch },
    { id: "image-cropper", name: "Image Cropper", description: "Crop with precise percentage controls.", icon: Crop },
    { id: "image-rotate-flip", name: "Image Rotate & Flip", description: "Rotate and flip uploaded images.", icon: RotateCw },
    { id: "image-watermark", name: "Image Watermark", description: "Add text or image watermarks.", icon: Droplets },
    { id: "add-text-image", name: "Add Text to Image", description: "Overlay styled text onto an image.", icon: Type },
    { id: "image-filters", name: "Image Filters", description: "Apply presets, blur, invert, and brightness.", icon: WandSparkles },
    { id: "image-blur", name: "Image Blur", description: "Blur the full image with a tunable radius.", icon: ImageMinus },
    { id: "image-border", name: "Image Border", description: "Add borders and rounded framing.", icon: Box },
    { id: "remove-background", name: "Remove Background", description: "Make flat backgrounds transparent.", icon: ImageOff },
  ],
  Optimization: [
    { id: "color-picker", name: "Color Picker", description: "Sample colors and build a palette.", icon: Pipette },
  ],
  "Design & Social": [
    { id: "social-media-resizer", name: "Social Media Resizer", description: "Resize artwork for social platforms.", icon: Rows3 },
  ],
};

const CATEGORIES = Object.keys(TOOL_GROUPS) as ToolCategory[];

export function SiteTopbar() {
  const { theme, setTheme } = useTheme();
  const [location, setLocation] = useLocation();
  const isDarkTheme = theme !== "light";

  const goToTool = (toolId: string) => {
    setLocation(`/?tool=${toolId}`);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors ${
        isDarkTheme ? "border-white/10 bg-slate-950/70" : "border-slate-200/80 bg-white/80"
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 xl:flex-row xl:items-center xl:justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
              isDarkTheme ? "bg-teal-500/20 text-teal-300" : "bg-teal-500/15 text-teal-700"
            }`}
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className={`text-xl font-semibold ${isDarkTheme ? "text-white" : "text-slate-900"}`}>Image Converter</h1>
          </div>
        </Link>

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
              {CATEGORIES.map((category) => {
                const meta = CATEGORY_META[category];
                const CategoryIcon = meta.icon;
                const isHome = location === "/";

                return (
                  <MenubarMenu key={category}>
                    <MenubarTrigger
                      className={`gap-2 rounded-xl border px-3 py-2 text-sm whitespace-nowrap transition ${
                        isHome
                          ? isDarkTheme
                            ? "border-transparent bg-transparent text-slate-200 hover:bg-slate-800/80 hover:text-white data-[state=open]:bg-slate-800 data-[state=open]:text-white"
                            : "border-transparent bg-transparent text-slate-700 hover:bg-slate-100 hover:text-slate-900 data-[state=open]:bg-slate-100 data-[state=open]:text-slate-900"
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
                      {TOOL_GROUPS[category].map((tool) => {
                        const ToolIcon = tool.icon;

                        return (
                          <MenubarItem
                            key={tool.id}
                            onClick={() => goToTool(tool.id)}
                            className={`cursor-pointer items-start gap-3 rounded-2xl px-3 py-3 ${
                              isDarkTheme
                                ? "text-slate-100 focus:bg-slate-800 focus:text-white"
                                : "text-slate-900 focus:bg-slate-100 focus:text-slate-900"
                            }`}
                          >
                            <ToolIcon className={`mt-0.5 h-5 w-5 min-w-5 shrink-0 stroke-[2.25] ${meta.accentClass}`} />
                            <div className="min-w-0">
                              <p className={`truncate text-sm font-semibold ${isDarkTheme ? "text-white" : "text-slate-900"}`}>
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
  );
}
