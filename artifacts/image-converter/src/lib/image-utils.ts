export type SupportedOutputFormat = "image/png" | "image/jpeg" | "image/webp";

export interface ConversionSettings {
  format: SupportedOutputFormat;
  quality: number; // 0 to 100
  resizeEnabled: boolean;
  maxWidth: number;
  maxHeight: number;
  resizeMode: "contain" | "stretch";
}

export type ToolId =
  | "convert"
  | "compress"
  | "resize"
  | "jpg-to-png"
  | "png-to-jpg"
  | "image-to-webp"
  | "social-ready"
  | "thumbnail";

export type OutputFormatMode = "custom" | "original" | "fixed";

export interface ToolConfig {
  id: ToolId;
  name: string;
  formatMode: OutputFormatMode;
  fixedFormat?: SupportedOutputFormat;
  showQuality: boolean;
  showResize: boolean;
}

export interface ConvertedFile {
  blob: Blob;
  name: string;
  size: number;
  format: string;
  originalSize: number;
  url: string;
}

export const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

export const getOriginalOutputFormat = (file: File): SupportedOutputFormat | null => {
  if (file.type === "image/png" || file.type === "image/jpeg" || file.type === "image/webp") {
    return file.type;
  }

  return null;
};

export const resolveConversionSettings = (
  file: File,
  settings: ConversionSettings,
  tool: ToolConfig
): ConversionSettings => {
  if (tool.formatMode === "fixed" && tool.fixedFormat) {
    return {
      ...settings,
      format: tool.fixedFormat,
    };
  }

  if (tool.formatMode === "original") {
    return {
      ...settings,
      format: getOriginalOutputFormat(file) ?? settings.format,
    };
  }

  return settings;
};

export const convertImage = async (
  file: File,
  settings: ConversionSettings
): Promise<ConvertedFile> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      let { width, height } = img;

      if (settings.resizeEnabled) {
        const targetWidth = Math.max(1, Math.round(settings.maxWidth));
        const targetHeight = Math.max(1, Math.round(settings.maxHeight));

        if (settings.resizeMode === "stretch") {
          width = targetWidth;
          height = targetHeight;
        } else {
          const ratio = Math.min(targetWidth / width, targetHeight / height);
          if (ratio < 1) {
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      
      if (!ctx) {
        reject(new Error("Could not get canvas context"));
        return;
      }

      // Fill background for formats that don't support transparency if converting from transparent
      if (settings.format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Canvas to Blob failed"));
            return;
          }
          
          let extension = "";
          switch (settings.format) {
            case "image/jpeg": extension = ".jpg"; break;
            case "image/png": extension = ".png"; break;
            case "image/webp": extension = ".webp"; break;
          }

          const originalName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
          const newName = `${originalName}${extension}`;

          resolve({
            blob,
            name: newName,
            size: blob.size,
            format: settings.format,
            originalSize: file.size,
            url: URL.createObjectURL(blob)
          });
        },
        settings.format,
        settings.quality / 100
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };

    img.src = url;
  });
};
