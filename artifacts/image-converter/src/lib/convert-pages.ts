// Text for the one-conversion pages (/png-to-jpg and friends). Each opens an existing
// tool with the output format already chosen. Used by the React app and the server.
import type { ToolPage } from "./tool-pages";

export type ConvertPage = ToolPage & {
  tool: "image-converter" | "image-to-pdf" | "pdf-to-image";
  output?: "image/png" | "image/jpeg" | "image/webp";
};

const jpg = { tool: "image-converter", output: "image/jpeg" } as const;

export const CONVERT_PAGES: Record<string, ConvertPage> = {
  "png-to-jpg": {
    ...jpg,
    name: "PNG to JPG Converter",
    description: "Convert PNG images to JPG in your browser. Smaller files for photos, no upload, no account and the original pixel size is kept.",
    intro: "Use this when a form or website only accepts JPG, or when a PNG photo or screenshot is too large to send.",
    steps: ["Add your PNG files.", "JPEG is already selected. Lower the quality slider if you want a smaller file.", "Convert and download the JPG files."],
    faq: [
      ["What happens to a transparent background?", "JPG cannot store transparency, so transparent areas are filled with white."],
      ["Will the JPG be smaller than the PNG?", "For photos it usually is, often by a lot. For logos and flat graphics the PNG can stay smaller and sharper."],
    ],
  },
  "jpg-to-png": {
    tool: "image-converter",
    output: "image/png",
    name: "JPG to PNG Converter",
    description: "Convert JPG or JPEG images to PNG in your browser. No upload and no account, and the original pixel size is kept.",
    intro: "Use this when an app asks for PNG, or before editing a picture that you will save several times.",
    steps: ["Add your JPG or JPEG files.", "PNG is already selected.", "Convert and download the PNG files."],
    faq: [
      ["Does converting to PNG improve quality?", "No. It keeps the picture as it is now. Detail that JPG compression removed cannot be brought back."],
      ["Does the background become transparent?", "No. A JPG has no transparency. Use the Remove Background tool if you need a clear background."],
    ],
  },
  "webp-to-jpg": {
    ...jpg,
    name: "WebP to JPG Converter",
    description: "Turn WebP images saved from websites into JPG files that open almost anywhere. Runs in your browser with no upload.",
    intro: "Many websites serve pictures as WebP, which some editors and upload forms still refuse.",
    steps: ["Add your WebP files.", "JPEG is already selected.", "Convert and download."],
    faq: [
      ["Can I convert several WebP files at once?", "Yes. Add them all together and they are converted with the same settings."],
      ["What about animated WebP?", "Only a single still frame is converted, because JPG cannot hold animation."],
    ],
  },
  "jpg-to-webp": {
    tool: "image-converter",
    output: "image/webp",
    name: "JPG to WebP Converter",
    description: "Convert JPG photos to WebP to make web pages load faster. Set the quality and convert in your browser with no upload.",
    intro: "WebP is made for websites and is usually smaller than JPG at a similar look.",
    steps: ["Add your JPG files.", "WebP is already selected. Set the quality, around 80 suits most photos.", "Convert and download."],
    faq: [
      ["How much smaller will the file be?", "It depends on the photo and the quality setting. Compare the sizes shown before and after."],
      ["Do browsers support WebP?", "Current versions of Chrome, Edge, Firefox and Safari all display WebP."],
    ],
  },
  "bmp-to-jpg": {
    ...jpg,
    name: "BMP to JPG Converter",
    description: "Shrink large BMP bitmap files by converting them to JPG in your browser. No upload and no account.",
    intro: "BMP files from older scanners and Windows programs are very large. JPG makes them easy to email and upload.",
    steps: ["Add your BMP files.", "JPEG is already selected. Keep the quality high for scans with text.", "Convert and download."],
    faq: [
      ["Why is my BMP so big?", "Most BMP files store every pixel without compression."],
      ["Will text in a scan stay readable?", "At a high quality setting it normally does. Zoom in on the result to check before deleting the original."],
    ],
  },
  "gif-to-jpg": {
    ...jpg,
    name: "GIF to JPG Converter",
    description: "Save a GIF as a still JPG image in your browser. No upload and no account needed.",
    intro: "Use this when you need a normal picture from a GIF, for example as a thumbnail or in a document.",
    steps: ["Add your GIF file.", "JPEG is already selected.", "Convert and download the still image."],
    faq: [
      ["Which frame of an animated GIF is saved?", "One still frame, normally the first. JPG cannot hold animation."],
      ["What happens to transparent parts?", "They are filled with white."],
    ],
  },
  "jpg-to-pdf": {
    tool: "image-to-pdf",
    name: "JPG to PDF Converter",
    description: "Combine JPG photos or scans into one PDF in your browser. One image per page, with no upload and no watermark.",
    intro: "Useful for sending receipts, ID scans, homework or a set of photos as a single file.",
    steps: ["Add your JPG files in the order you want the pages.", "Run the tool.", "Download the PDF."],
    faq: [
      ["How big is each page?", "Each page takes the size of its image, so nothing is cropped or stretched."],
      ["Is the photo quality reduced?", "No. JPG files are placed in the PDF as they are. Use PDF Compress if you need a smaller file."],
    ],
  },
  "pdf-to-jpg": {
    tool: "pdf-to-image",
    output: "image/jpeg",
    name: "PDF to JPG Converter",
    description: "Turn each page of a PDF into a JPG image in your browser. The document is not uploaded anywhere.",
    intro: "Use this to post a page as a picture, add it to a slide or send it where PDFs are not accepted.",
    steps: ["Add one PDF file.", "JPEG is already selected.", "Run the tool and download the page images."],
    faq: [
      ["Do I get one JPG per page?", "Yes. Every page of the PDF becomes its own image."],
      ["Can I copy text from the JPG?", "No. The page becomes a picture, so keep the PDF if you need selectable text."],
    ],
  },
};
