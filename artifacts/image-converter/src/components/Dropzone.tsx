import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { UploadCloud, ImagePlus } from "lucide-react";
import { cn } from "@/lib/utils";

interface DropzoneProps {
  onFilesAccepted: (files: File[]) => void;
  accept?: string;
  helperText?: string;
  title?: string;
  allowMultiple?: boolean;
  fileFilter?: (file: File) => boolean;
}

export function Dropzone({
  onFilesAccepted,
  accept = "image/png, image/jpeg, image/webp, image/gif, image/bmp",
  helperText = "or click to browse. Supports PNG, JPEG, WEBP, GIF, and BMP.",
  title = "Drag & drop files",
  allowMultiple = true,
  fileFilter,
}: DropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter((file) =>
        fileFilter ? fileFilter(file) : file.type.startsWith("image/")
      );
      if (files.length > 0) onFilesAccepted(files);
    }
  }, [fileFilter, onFilesAccepted]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).filter((file) =>
        fileFilter ? fileFilter(file) : file.type.startsWith("image/")
      );
      if (files.length > 0) onFilesAccepted(files);
    }

    // Reset the input so selecting the same file again still triggers onChange.
    e.target.value = "";
  }, [fileFilter, onFilesAccepted]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "relative group cursor-pointer flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl transition-colors duration-200 ease-in-out",
        isDragActive 
          ? "border-primary bg-primary/5" 
          : "border-border hover:border-primary/50 hover:bg-muted/50 bg-card"
      )}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input 
        type="file" 
        multiple={allowMultiple}
        accept={accept}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={handleChange}
      />
      
      <div className="flex flex-col items-center justify-center p-6 text-center">
        <div className={cn(
          "w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors",
          isDragActive ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground group-hover:text-primary group-hover:bg-primary/5"
        )}>
          {isDragActive ? <UploadCloud className="w-8 h-8" /> : <ImagePlus className="w-8 h-8" />}
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-1">
          {isDragActive ? "Drop files here" : title}
        </h3>
        <p className="text-sm text-muted-foreground mb-4 max-w-sm">
          {helperText}
        </p>
        <p className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
          Processed locally. No uploads.
        </p>
      </div>
    </motion.div>
  );
}
