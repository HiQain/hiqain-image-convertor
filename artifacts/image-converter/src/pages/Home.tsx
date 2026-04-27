import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  DownloadCloud,
  Sparkles,
  Trash2,
  Zap,
  Settings2,
  ArrowRightLeft,
  Minimize2,
  ScanSearch,
  ImageUp,
  Rows3,
  FileImage,
  Palette,
} from "lucide-react";
import JSZip from "jszip";
import { Dropzone } from "@/components/Dropzone";
import { ImageItem } from "@/components/ImageItem";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  ConvertedFile,
  ConversionSettings,
  SupportedOutputFormat,
  ToolConfig,
  ToolId,
  convertImage,
  resolveConversionSettings,
} from "@/lib/image-utils";

type ToolDefinition = ToolConfig & {
  category: "Most popular" | "Convert" | "Prepare";
  description: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
};

const createDefaultSettings = (toolId: ToolId): ConversionSettings => {
  switch (toolId) {
    case "compress":
      return {
        format: "image/webp",
        quality: 68,
        resizeEnabled: false,
        maxWidth: 1920,
        maxHeight: 1080,
      };
    case "resize":
      return {
        format: "image/png",
        quality: 85,
        resizeEnabled: true,
        maxWidth: 1600,
        maxHeight: 1600,
      };
    case "jpg-to-png":
      return {
        format: "image/png",
        quality: 100,
        resizeEnabled: false,
        maxWidth: 1920,
        maxHeight: 1080,
      };
    case "png-to-jpg":
      return {
        format: "image/jpeg",
        quality: 88,
        resizeEnabled: false,
        maxWidth: 1920,
        maxHeight: 1080,
      };
    case "image-to-webp":
      return {
        format: "image/webp",
        quality: 82,
        resizeEnabled: false,
        maxWidth: 1920,
        maxHeight: 1080,
      };
    case "social-ready":
      return {
        format: "image/png",
        quality: 100,
        resizeEnabled: true,
        maxWidth: 1080,
        maxHeight: 1080,
      };
    case "thumbnail":
      return {
        format: "image/jpeg",
        quality: 76,
        resizeEnabled: true,
        maxWidth: 400,
        maxHeight: 400,
      };
    case "convert":
    default:
      return {
        format: "image/webp",
        quality: 80,
        resizeEnabled: false,
        maxWidth: 1920,
        maxHeight: 1080,
      };
  }
};

const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    id: "convert",
    name: "Image Converter",
    category: "Most popular",
    description: "Convert PNG, JPG, WEBP, GIF, and BMP into cleaner web-ready formats.",
    badge: "Batch convert",
    icon: ArrowRightLeft,
    formatMode: "custom",
    showQuality: true,
    showResize: true,
  },
  {
    id: "compress",
    name: "Compress Images",
    category: "Most popular",
    description: "Shrink files for email, landing pages, and product uploads without server processing.",
    badge: "Smaller files",
    icon: Minimize2,
    formatMode: "original",
    showQuality: true,
    showResize: false,
  },
  {
    id: "resize",
    name: "Resize Images",
    category: "Most popular",
    description: "Set max width and height for fast delivery, marketplace limits, and app assets.",
    badge: "Dimensions",
    icon: ScanSearch,
    formatMode: "original",
    showQuality: false,
    showResize: true,
  },
  {
    id: "image-to-webp",
    name: "Image to WEBP",
    category: "Most popular",
    description: "Turn heavy assets into modern WEBP output with a good quality-size balance.",
    badge: "Modern format",
    icon: ImageUp,
    formatMode: "fixed",
    fixedFormat: "image/webp",
    showQuality: true,
    showResize: true,
  },
  {
    id: "jpg-to-png",
    name: "JPG to PNG",
    category: "Convert",
    description: "Re-export JPG photos as PNG when you need consistent image packaging.",
    badge: "Fixed output",
    icon: FileImage,
    formatMode: "fixed",
    fixedFormat: "image/png",
    showQuality: false,
    showResize: true,
  },
  {
    id: "png-to-jpg",
    name: "PNG to JPG",
    category: "Convert",
    description: "Flatten transparency onto white and save lightweight JPG files for sharing.",
    badge: "Smaller export",
    icon: Palette,
    formatMode: "fixed",
    fixedFormat: "image/jpeg",
    showQuality: true,
    showResize: true,
  },
  {
    id: "social-ready",
    name: "Social Media Resize",
    category: "Prepare",
    description: "Quickly fit images into a square 1080 by 1080 preset for posts and promos.",
    badge: "1080 x 1080",
    icon: Rows3,
    formatMode: "fixed",
    fixedFormat: "image/png",
    showQuality: false,
    showResize: true,
  },
  {
    id: "thumbnail",
    name: "Thumbnail Maker",
    category: "Prepare",
    description: "Generate smaller preview assets for galleries, cards, and content listings.",
    badge: "400 x 400",
    icon: Sparkles,
    formatMode: "fixed",
    fixedFormat: "image/jpeg",
    showQuality: true,
    showResize: true,
  },
];

const FORMAT_OPTIONS: Array<{ value: SupportedOutputFormat; label: string }> = [
  { value: "image/webp", label: "WEBP" },
  { value: "image/jpeg", label: "JPEG" },
  { value: "image/png", label: "PNG" },
];

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [convertedFiles, setConvertedFiles] = useState<Record<string, ConvertedFile>>({});
  const [activeToolId, setActiveToolId] = useState<ToolId>("convert");
  const [useGlobalSettings, setUseGlobalSettings] = useState(false);
  const [globalSettings, setGlobalSettings] = useState<ConversionSettings>(createDefaultSettings("convert"));
  const [isConvertingAll, setIsConvertingAll] = useState(false);
  const { toast } = useToast();

  const activeTool = useMemo(
    () => TOOL_DEFINITIONS.find((tool) => tool.id === activeToolId) ?? TOOL_DEFINITIONS[0],
    [activeToolId]
  );
  const ActiveToolIcon = activeTool.icon;

  const handleFilesAccepted = (newFiles: File[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prev) => {
      const next = [...prev];
      next.splice(index, 1);
      return next;
    });
    setConvertedFiles((prev) => {
      const next: Record<string, ConvertedFile> = {};

      Object.entries(prev).forEach(([key, value]) => {
        const numericKey = Number(key);
        if (numericKey < index) next[numericKey] = value;
        if (numericKey > index) next[numericKey - 1] = value;
      });

      return next;
    });
  };

  const handleConverted = (index: number, result: ConvertedFile) => {
    setConvertedFiles((prev) => ({
      ...prev,
      [index]: result,
    }));
  };

  const handleToolSelect = (toolId: ToolId) => {
    setActiveToolId(toolId);
    setGlobalSettings(createDefaultSettings(toolId));
    setUseGlobalSettings(false);
    setFiles([]);
    setConvertedFiles({});
  };

  const handleConvertAll = async () => {
    setIsConvertingAll(true);
    let successCount = 0;

    for (let i = 0; i < files.length; i++) {
      if (!convertedFiles[i]) {
        try {
          const resolvedSettings = resolveConversionSettings(files[i], globalSettings, activeTool);
          const result = await convertImage(files[i], resolvedSettings);
          setConvertedFiles((prev) => ({ ...prev, [i]: result }));
          successCount++;
        } catch (err) {
          console.error("Failed to convert file", files[i].name, err);
        }
      }
    }

    setIsConvertingAll(false);
    toast({
      title: "Conversion Complete",
      description: `Processed ${successCount} image${successCount === 1 ? "" : "s"} with ${activeTool.name}.`,
    });
  };

  const handleDownloadAll = async () => {
    const results = Object.values(convertedFiles);
    if (results.length === 0) return;

    if (results.length === 1) {
      const a = document.createElement("a");
      a.href = results[0].url;
      a.download = results[0].name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    toast({
      title: "Preparing ZIP",
      description: "Bundling converted files for download...",
    });

    const zip = new JSZip();
    results.forEach((file) => {
      zip.file(file.name, file.blob);
    });

    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);

    const a = document.createElement("a");
    a.href = url;
    a.download = "PixelShift_Tools.zip";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isJpegOrWebp = globalSettings.format === "image/jpeg" || globalSettings.format === "image/webp";
  const globalQualityEnabled = activeTool.formatMode === "original" || isJpegOrWebp;
  const categories: Array<ToolDefinition["category"]> = ["Most popular", "Convert", "Prepare"];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.14),transparent_30%),linear-gradient(180deg,#ffffff_0%,#f7f8fc_100%)] text-foreground selection:bg-primary/20 selection:text-primary">
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-5 w-5 fill-current text-primary-foreground" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Hiqain Converter</h1>
          </div>
          <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-500"></span>
            Private Local Processing
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        <section className="mb-12 grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <Badge variant="outline" className="mb-4 rounded-full px-4 py-1.5">
              Hiqain tool gallery for images
            </Badge>
            <h2 className="mb-4 max-w-3xl text-4xl font-extrabold tracking-tight md:text-6xl">
              More tools, one clean workspace, all running in your browser.
            </h2>
            <p className="max-w-2xl text-lg text-muted-foreground">
              Browse a catalog of focused image tools like convert, compress, resize, JPG to PNG, PNG to JPG,
              WEBP export, square social prep, and thumbnail generation without uploading a single file.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-muted-foreground">
              <Badge variant="secondary" className="rounded-full px-4 py-1.5">8 tools</Badge>
              <Badge variant="secondary" className="rounded-full px-4 py-1.5">Batch downloads</Badge>
              <Badge variant="secondary" className="rounded-full px-4 py-1.5">Local-only processing</Badge>
            </div>
          </div>

          <div className="rounded-3xl border border-primary/10 bg-white/85 p-6 shadow-xl shadow-indigo-100/50 backdrop-blur">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary/80">Selected tool</p>
            <div className="mt-4 flex items-start gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <ActiveToolIcon className="h-7 w-7" />
              </div>
              <div>
                <h3 className="text-2xl font-bold">{activeTool.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{activeTool.description}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Badge className="rounded-full bg-primary/10 px-3 py-1 text-primary hover:bg-primary/10">
                {activeTool.badge}
              </Badge>
              <Badge variant="outline" className="rounded-full px-3 py-1">
                {activeTool.showQuality ? "Quality control" : "Preset quality"}
              </Badge>
              <Badge variant="outline" className="rounded-full px-3 py-1">
                {activeTool.showResize ? "Size controls" : "No resize needed"}
              </Badge>
            </div>
          </div>
        </section>

        <section className="space-y-8">
          {categories.map((category) => (
            <div key={category}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-xl font-bold">{category}</h3>
                <p className="text-sm text-muted-foreground">
                  {TOOL_DEFINITIONS.filter((tool) => tool.category === category).length} tools
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {TOOL_DEFINITIONS.filter((tool) => tool.category === category).map((tool) => {
                  const isActive = tool.id === activeToolId;
                  const ToolIcon = tool.icon;

                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => handleToolSelect(tool.id)}
                      className={`group rounded-2xl border p-5 text-left transition-all ${
                        isActive
                          ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                          : "border-border bg-card hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg"
                      }`}
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                            isActive ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                          }`}
                        >
                          <ToolIcon className="h-5 w-5" />
                        </div>
                        <Badge variant={isActive ? "default" : "secondary"}>{tool.badge}</Badge>
                      </div>
                      <h4 className="text-lg font-semibold">{tool.name}</h4>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{tool.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>

        <section className="mt-12 rounded-[2rem] border bg-white/75 p-6 shadow-lg shadow-slate-200/60 backdrop-blur md:p-8">
          <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary/80">Workspace</p>
              <h3 className="mt-2 text-3xl font-bold">{activeTool.name}</h3>
              <p className="mt-2 max-w-2xl text-muted-foreground">{activeTool.description}</p>
            </div>
            <div className="rounded-2xl border bg-background/80 px-4 py-3 text-sm text-muted-foreground">
              Files never leave your device. Download one file or export all as a ZIP.
            </div>
          </div>

          <Dropzone onFilesAccepted={handleFilesAccepted} />

          <AnimatePresence>
            {files.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} className="mt-12">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-xl font-bold">
                      Your Files{" "}
                      <span className="ml-2 text-base font-normal text-muted-foreground">({files.length})</span>
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setFiles([]);
                        setConvertedFiles({});
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Clear All
                    </Button>
                  </div>
                </div>

                <div className="mb-8 rounded-2xl border bg-card p-5 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                        <Settings2 className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <Label className="text-base font-semibold">Global Settings</Label>
                        <p className="text-sm text-muted-foreground">Apply the same settings to every file</p>
                      </div>
                    </div>
                    <Switch checked={useGlobalSettings} onCheckedChange={setUseGlobalSettings} />
                  </div>

                  <AnimatePresence>
                    {useGlobalSettings && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="grid grid-cols-1 gap-6 border-t pt-4 md:grid-cols-3">
                          {activeTool.formatMode === "custom" && (
                            <div className="space-y-3">
                              <Label>Format</Label>
                              <Select
                                value={globalSettings.format}
                                onValueChange={(value: SupportedOutputFormat) =>
                                  setGlobalSettings({ ...globalSettings, format: value })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {FORMAT_OPTIONS.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                      {option.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          {activeTool.showQuality && (
                            <div className="space-y-3">
                              <div className="flex justify-between">
                                <Label>Quality</Label>
                                <span className="text-sm text-muted-foreground">{globalSettings.quality}%</span>
                              </div>
                              <div className="flex h-10 items-center">
                                <Slider
                                  value={[globalSettings.quality]}
                                  onValueChange={([value]) =>
                                    setGlobalSettings({ ...globalSettings, quality: value })
                                  }
                                  max={100}
                                  step={1}
                                  disabled={!globalQualityEnabled}
                                  className={!globalQualityEnabled ? "opacity-50" : ""}
                                />
                              </div>
                            </div>
                          )}

                          {activeTool.showResize && (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <Label className="flex items-center gap-2">
                                  <Switch
                                    checked={globalSettings.resizeEnabled}
                                    onCheckedChange={(checked) =>
                                      setGlobalSettings({ ...globalSettings, resizeEnabled: checked })
                                    }
                                  />
                                  Resize bounds
                                </Label>
                              </div>
                              <div
                                className={`flex h-10 items-center gap-2 ${
                                  !globalSettings.resizeEnabled ? "pointer-events-none opacity-50" : ""
                                }`}
                              >
                                <Input
                                  type="number"
                                  value={globalSettings.maxWidth}
                                  onChange={(e) =>
                                    setGlobalSettings({ ...globalSettings, maxWidth: Number(e.target.value) })
                                  }
                                />
                                <span className="text-sm text-muted-foreground">x</span>
                                <Input
                                  type="number"
                                  value={globalSettings.maxHeight}
                                  onChange={(e) =>
                                    setGlobalSettings({ ...globalSettings, maxHeight: Number(e.target.value) })
                                  }
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {(useGlobalSettings || Object.keys(convertedFiles).length > 0) && (
                  <div className="mb-6 flex justify-end gap-4">
                    {useGlobalSettings && Object.keys(convertedFiles).length < files.length && (
                      <Button onClick={handleConvertAll} disabled={isConvertingAll} size="lg">
                        {isConvertingAll ? "Converting..." : `Run ${activeTool.name}`}
                      </Button>
                    )}
                    {Object.keys(convertedFiles).length > 0 && (
                      <Button onClick={handleDownloadAll} variant="secondary" size="lg" className="gap-2">
                        <DownloadCloud className="h-5 w-5" />
                        Download {Object.keys(convertedFiles).length > 1 ? "All as ZIP" : "File"}
                      </Button>
                    )}
                  </div>
                )}

                <div className="space-y-4">
                  {files.map((file, idx) => (
                    <ImageItem
                      key={`${activeTool.id}-${file.name}-${file.size}-${idx}`}
                      file={file}
                      tool={activeTool}
                      defaultSettings={createDefaultSettings(activeTool.id)}
                      onRemove={() => handleRemoveFile(idx)}
                      globalSettings={useGlobalSettings ? globalSettings : null}
                      onConverted={(result) => handleConverted(idx, result)}
                    />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
