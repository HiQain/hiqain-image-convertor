import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SlidersHorizontal, Image as ImageIcon, Check, Download, Trash2, ArrowRight } from "lucide-react";
import { ConvertedFile, ConversionSettings, formatBytes, convertImage } from "@/lib/image-utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ImageItemProps {
  file: File;
  onRemove: () => void;
  globalSettings: ConversionSettings | null;
  onConverted: (result: ConvertedFile) => void;
}

export function ImageItem({ file, onRemove, globalSettings, onConverted }: ImageItemProps) {
  const [localSettings, setLocalSettings] = useState<ConversionSettings>({
    format: "image/webp",
    quality: 80,
    resizeEnabled: false,
    maxWidth: 1920,
    maxHeight: 1080,
  });

  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [isConverting, setIsConverting] = useState(false);
  const [result, setResult] = useState<ConvertedFile | null>(null);

  React.useEffect(() => {
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const activeSettings = globalSettings || localSettings;

  const handleConvert = async () => {
    setIsConverting(true);
    try {
      const res = await convertImage(file, activeSettings);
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

  const isJpegOrWebp = activeSettings.format === "image/jpeg" || activeSettings.format === "image/webp";

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-card rounded-xl border p-4 shadow-sm"
    >
      <div className="flex flex-col md:flex-row gap-6">
        {/* Preview */}
        <div className="shrink-0">
          <div className="w-full md:w-32 h-32 rounded-lg bg-muted flex items-center justify-center overflow-hidden relative group">
            {previewUrl ? (
              <img src={previewUrl} alt={file.name} className="w-full h-full object-cover" />
            ) : (
              <ImageIcon className="w-8 h-8 text-muted-foreground" />
            )}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
               <Button variant="destructive" size="icon" className="h-8 w-8" onClick={onRemove}>
                 <Trash2 className="h-4 w-4" />
               </Button>
            </div>
          </div>
        </div>

        {/* Details & Controls */}
        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 mb-2">
              <div className="min-w-0">
                <h3 className="font-medium truncate text-foreground">{file.name}</h3>
                <p className="text-sm text-muted-foreground">{formatBytes(file.size)} • {file.type.split('/')[1]?.toUpperCase() || 'UNKNOWN'}</p>
              </div>
              
              {!globalSettings && !result && (
                <Select 
                  value={localSettings.format} 
                  onValueChange={(val: any) => setLocalSettings({...localSettings, format: val})}
                >
                  <SelectTrigger className="w-[110px] h-8 text-xs">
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
                  className="mt-4 p-3 bg-primary/5 border border-primary/20 rounded-lg flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                      <Check className="w-4 h-4" />
                      Conversion Complete
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                      <span className="line-through opacity-70">{formatBytes(result.originalSize)}</span>
                      <ArrowRight className="w-3 h-3" />
                      <span className="font-semibold text-foreground">{formatBytes(result.size)}</span>
                      {result.size < result.originalSize && (
                         <Badge variant="secondary" className="ml-2 bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20">
                           Saved {Math.round((1 - result.size / result.originalSize) * 100)}%
                         </Badge>
                      )}
                    </div>
                  </div>
                  <Button size="sm" onClick={handleDownload} className="gap-2">
                    <Download className="w-4 h-4" /> Download
                  </Button>
                </motion.div>
              ) : (
                !globalSettings && (
                  <motion.div 
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs">Quality</Label>
                        <span className="text-xs text-muted-foreground">{localSettings.quality}%</span>
                      </div>
                      <Slider 
                        value={[localSettings.quality]} 
                        onValueChange={([val]) => setLocalSettings({...localSettings, quality: val})}
                        max={100} step={1}
                        disabled={!isJpegOrWebp}
                        className={!isJpegOrWebp ? "opacity-50" : ""}
                      />
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs flex items-center gap-2">
                          <Switch 
                            checked={localSettings.resizeEnabled} 
                            onCheckedChange={(c) => setLocalSettings({...localSettings, resizeEnabled: c})} 
                          />
                          Resize
                        </Label>
                      </div>
                      <div className={`flex gap-2 items-center ${!localSettings.resizeEnabled ? "opacity-50 pointer-events-none" : ""}`}>
                        <Input 
                          type="number" className="h-8 text-xs" 
                          value={localSettings.maxWidth} 
                          onChange={(e) => setLocalSettings({...localSettings, maxWidth: Number(e.target.value)})}
                        />
                        <span className="text-muted-foreground text-xs">×</span>
                        <Input 
                          type="number" className="h-8 text-xs" 
                          value={localSettings.maxHeight} 
                          onChange={(e) => setLocalSettings({...localSettings, maxHeight: Number(e.target.value)})}
                        />
                      </div>
                    </div>
                  </motion.div>
                )
              )}
            </AnimatePresence>
          </div>

          {!result && (
            <div className="mt-4 flex justify-end">
              <Button 
                onClick={handleConvert} 
                disabled={isConverting}
                variant={globalSettings ? "outline" : "default"}
              >
                {isConverting ? "Converting..." : "Convert"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
