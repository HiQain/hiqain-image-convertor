export interface ConversionSettings {
  format: "image/png" | "image/jpeg" | "image/webp";
  quality: number; // 0 to 100
  resizeEnabled: boolean;
  maxWidth: number;
  maxHeight: number;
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
        const ratio = Math.min(
          settings.maxWidth / width,
          settings.maxHeight / height
        );
        if (ratio < 1) {
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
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
