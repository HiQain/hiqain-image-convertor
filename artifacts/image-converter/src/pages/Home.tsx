import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dropzone } from "@/components/Dropzone";
import { ImageItem } from "@/components/ImageItem";
import { ConvertedFile, ConversionSettings, convertImage } from "@/lib/image-utils";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { DownloadCloud, Trash2, Zap, Settings2 } from "lucide-react";
import JSZip from "jszip";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [convertedFiles, setConvertedFiles] = useState<Record<string, ConvertedFile>>({});
  
  const [useGlobalSettings, setUseGlobalSettings] = useState(false);
  const [globalSettings, setGlobalSettings] = useState<ConversionSettings>({
    format: "image/webp",
    quality: 80,
    resizeEnabled: false,
    maxWidth: 1920,
    maxHeight: 1080,
  });

  const [isConvertingAll, setIsConvertingAll] = useState(false);
  const { toast } = useToast();

  const handleFilesAccepted = (newFiles: File[]) => {
    setFiles(prev => [...prev, ...newFiles]);
  };

  const handleRemoveFile = (index: number) => {
    setFiles(prev => {
      const next = [...prev];
      next.splice(index, 1);
      return next;
    });
    // Optional: cleanup converted file ref
  };

  const handleConverted = (index: number, result: ConvertedFile) => {
    setConvertedFiles(prev => ({
      ...prev,
      [index]: result
    }));
  };

  const handleConvertAll = async () => {
    setIsConvertingAll(true);
    let successCount = 0;
    
    for (let i = 0; i < files.length; i++) {
      if (!convertedFiles[i]) {
        try {
          const res = await convertImage(files[i], globalSettings);
          setConvertedFiles(prev => ({ ...prev, [i]: res }));
          successCount++;
        } catch (err) {
          console.error("Failed to convert file", files[i].name, err);
        }
      }
    }
    
    setIsConvertingAll(false);
    toast({
      title: "Conversion Complete",
      description: `Successfully converted ${successCount} images.`
    });
  };

  const handleDownloadAll = async () => {
    const results = Object.values(convertedFiles);
    if (results.length === 0) return;

    if (results.length === 1) {
      // Just download the single file directly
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
      description: "Compressing your files..."
    });

    const zip = new JSZip();
    results.forEach(file => {
      zip.file(file.name, file.blob);
    });

    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = "PixelShift_Images.zip";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isJpegOrWebp = globalSettings.format === "image/jpeg" || globalSettings.format === "image/webp";

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground fill-current" />
            </div>
            <h1 className="font-bold text-xl tracking-tight">PixelShift</h1>
          </div>
          <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            Private Local Processing
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="text-center mb-10 max-w-2xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
            Convert images, <br />
            <span className="text-primary">securely in your browser.</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            No server uploads. No file limits. Fast, free, and completely private image conversion directly on your device.
          </p>
        </div>

        <Dropzone onFilesAccepted={handleFilesAccepted} />

        <AnimatePresence>
          {files.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-12"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-xl font-bold">Your Files <span className="text-muted-foreground font-normal text-base ml-2">({files.length})</span></h3>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="ghost" size="sm" onClick={() => { setFiles([]); setConvertedFiles({}); }}>
                    <Trash2 className="w-4 h-4 mr-2" /> Clear All
                  </Button>
                </div>
              </div>

              {/* Global Settings Toggle */}
              <div className="bg-card border rounded-xl p-5 mb-8 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Settings2 className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <Label className="text-base font-semibold">Global Settings</Label>
                      <p className="text-sm text-muted-foreground">Apply the same conversion settings to all files</p>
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
                      <div className="pt-4 border-t grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-3">
                          <Label>Format</Label>
                          <Select value={globalSettings.format} onValueChange={(v: any) => setGlobalSettings({...globalSettings, format: v})}>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="image/webp">WEBP</SelectItem>
                              <SelectItem value="image/jpeg">JPEG</SelectItem>
                              <SelectItem value="image/png">PNG</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <Label>Quality</Label>
                            <span className="text-sm text-muted-foreground">{globalSettings.quality}%</span>
                          </div>
                          <div className="h-10 flex items-center">
                            <Slider 
                              value={[globalSettings.quality]} 
                              onValueChange={([v]) => setGlobalSettings({...globalSettings, quality: v})}
                              max={100} step={1}
                              disabled={!isJpegOrWebp}
                              className={!isJpegOrWebp ? "opacity-50" : ""}
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label className="flex items-center gap-2">
                              <Switch 
                                checked={globalSettings.resizeEnabled} 
                                onCheckedChange={(c) => setGlobalSettings({...globalSettings, resizeEnabled: c})} 
                              />
                              Resize bounds
                            </Label>
                          </div>
                          <div className={`flex gap-2 items-center h-10 ${!globalSettings.resizeEnabled ? "opacity-50 pointer-events-none" : ""}`}>
                            <Input 
                              type="number" value={globalSettings.maxWidth} 
                              onChange={(e) => setGlobalSettings({...globalSettings, maxWidth: Number(e.target.value)})}
                            />
                            <span className="text-muted-foreground text-sm">×</span>
                            <Input 
                              type="number" value={globalSettings.maxHeight} 
                              onChange={(e) => setGlobalSettings({...globalSettings, maxHeight: Number(e.target.value)})}
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action Bar */}
              {(useGlobalSettings || Object.keys(convertedFiles).length > 0) && (
                <div className="flex justify-end gap-4 mb-6">
                  {useGlobalSettings && Object.keys(convertedFiles).length < files.length && (
                    <Button onClick={handleConvertAll} disabled={isConvertingAll} size="lg">
                      {isConvertingAll ? "Converting..." : "Convert All Files"}
                    </Button>
                  )}
                  {Object.keys(convertedFiles).length > 0 && (
                    <Button onClick={handleDownloadAll} variant="secondary" size="lg" className="gap-2">
                      <DownloadCloud className="w-5 h-5" /> 
                      Download {Object.keys(convertedFiles).length > 1 ? "All as ZIP" : "File"}
                    </Button>
                  )}
                </div>
              )}

              {/* File List */}
              <div className="space-y-4">
                {files.map((file, idx) => (
                  <ImageItem 
                    key={`${file.name}-${file.size}-${idx}`}
                    file={file}
                    onRemove={() => handleRemoveFile(idx)}
                    globalSettings={useGlobalSettings ? globalSettings : null}
                    onConverted={(res) => handleConverted(idx, res)}
                  />
                ))}
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
