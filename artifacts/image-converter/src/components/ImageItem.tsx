import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Image as ImageIcon, Check, Download, Trash2, ArrowRight } from "lucide-react";
import {
  ConvertedFile,
  ConversionSettings,
  ToolConfig,
  convertImage,
  formatBytes,
  resolveConversionSettings,
} from "@/lib/image-utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ImageItemProps {
  file: File;
  tool: ToolConfig;
  defaultSettings: ConversionSettings;
  onRemove: () => void;
  globalSettings: ConversionSettings | null;
  onConverted: (result: ConvertedFile) => void;
}

export function ImageItem({
  file,
  tool,
  defaultSettings,
  onRemove,
  globalSettings,
  onConverted,
}: ImageItemProps) {
  const [localSettings, setLocalSettings] = useState<ConversionSettings>(defaultSettings);
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [isConverting, setIsConverting] = useState(false);
  const [result, setResult] = useState<ConvertedFile | null>(null);

  React.useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const activeSettings = globalSettings || localSettings;
  const resolvedSettings = resolveConversionSettings(file, activeSettings, tool);
  const isJpegOrWebp = resolvedSettings.format === "image/jpeg" || resolvedSettings.format === "image/webp";

  const handleConvert = async () => {
    setIsConverting(true);
    try {
      const res = await convertImage(file, resolvedSettings);
      setResult(res);
      onConverted(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const a = document.createElement("a");
    a.href = result.url;
    a.download = result.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-card rounded-xl border p-4 shadow-sm"
    >
      <div className="flex flex-col gap-6 md:flex-row">
        <div className="shrink-0">
          <div className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-lg bg-muted md:w-32 group">
            {previewUrl ? (
              <img src={previewUrl} alt={file.name} className="h-full w-full object-cover" />
            ) : (
              <ImageIcon className="h-8 w-8 text-muted-foreground" />
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
              <Button variant="destructive" size="icon" className="h-8 w-8" onClick={onRemove}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="mb-2 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="truncate font-medium text-foreground">{file.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {formatBytes(file.size)} | {file.type.split("/")[1]?.toUpperCase() || "UNKNOWN"}
                </p>
              </div>

              {!globalSettings && !result && tool.formatMode === "custom" && (
                <Select
                  value={localSettings.format}
                  onValueChange={(value: "image/webp" | "image/jpeg" | "image/png") =>
                    setLocalSettings({ ...localSettings, format: value })
                  }
                >
                  <SelectTrigger className="h-8 w-[110px] text-xs">
                    <SelectValue placeholder="Format" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image/webp">WEBP</SelectItem>
                    <SelectItem value="image/jpeg">JPEG</SelectItem>
                    <SelectItem value="image/png">PNG</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>

            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-4 flex items-center justify-between rounded-lg border border-primary/20 bg-primary/5 p-3"
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                      <Check className="h-4 w-4" />
                      Conversion Complete
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      <span className="opacity-70 line-through">{formatBytes(result.originalSize)}</span>
                      <ArrowRight className="h-3 w-3" />
                      <span className="font-semibold text-foreground">{formatBytes(result.size)}</span>
                      <Badge variant="outline">{result.format.split("/")[1]?.toUpperCase()}</Badge>
                      {result.size < result.originalSize && (
                        <Badge
                          variant="secondary"
                          className="border-green-500/20 bg-green-500/10 text-green-600 hover:bg-green-500/20"
                        >
                          Saved {Math.round((1 - result.size / result.originalSize) * 100)}%
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button size="sm" onClick={handleDownload} className="gap-2">
                    <Download className="h-4 w-4" /> Download
                  </Button>
                </motion.div>
              ) : (
                !globalSettings && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
                  >
                    {tool.showQuality && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Quality</Label>
                          <span className="text-xs text-muted-foreground">{localSettings.quality}%</span>
                        </div>
                        <Slider
                          value={[localSettings.quality]}
                          onValueChange={([value]) => setLocalSettings({ ...localSettings, quality: value })}
                          max={100}
                          step={1}
                          disabled={!isJpegOrWebp}
                          className={!isJpegOrWebp ? "opacity-50" : ""}
                        />
                      </div>
                    )}

                    {tool.showResize && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="flex items-center gap-2 text-xs">
                            <Switch
                              checked={localSettings.resizeEnabled}
                              onCheckedChange={(checked) =>
                                setLocalSettings({ ...localSettings, resizeEnabled: checked })
                              }
                            />
                            Resize
                          </Label>
                        </div>
                        <div
                          className={`flex items-center gap-2 ${
                            !localSettings.resizeEnabled ? "pointer-events-none opacity-50" : ""
                          }`}
                        >
                          <Input
                            type="number"
                            className="h-8 text-xs"
                            value={localSettings.maxWidth}
                            onChange={(e) =>
                              setLocalSettings({ ...localSettings, maxWidth: Number(e.target.value) })
                            }
                          />
                          <span className="text-xs text-muted-foreground">x</span>
                          <Input
                            type="number"
                            className="h-8 text-xs"
                            value={localSettings.maxHeight}
                            onChange={(e) =>
                              setLocalSettings({ ...localSettings, maxHeight: Number(e.target.value) })
                            }
                          />
                        </div>
                      </div>
                    )}
                  </motion.div>
                )
              )}
            </AnimatePresence>
          </div>

          {!result && (
            <div className="mt-4 flex justify-end">
              <Button onClick={handleConvert} disabled={isConverting} variant={globalSettings ? "outline" : "default"}>
                {isConverting ? "Converting..." : "Convert"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
