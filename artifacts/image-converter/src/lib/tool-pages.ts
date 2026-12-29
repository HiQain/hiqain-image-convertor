// Text for each /tools/<id> page. Used by the React app and by the server (first HTML).
export type ToolPage = {
  name: string;
  description: string;
  intro: string;
  steps: string[];
  faq: string[][];
};

export const TOOL_PAGES: Record<string, ToolPage> = {
  "image-compressor": {
    "name": "Image Compressor",
    "description": "Make JPG, PNG and WebP images smaller in your browser. Set the quality, pick an output format and download. Files stay on your device.",
    "intro": "Shrink photos and graphics before you upload them to a website or attach them to an email.",
    "steps": [
      "Add one or more images.",
      "Choose the output format and move the quality slider.",
      "Process the images and download the results."
    ],
    "faq": [
      [
        "Will the image lose quality?",
        "Lower quality settings remove detail. Compare the result and raise the slider if you see blocks or blur."
      ],
      [
        "Which format gives the smallest file?",
        "WebP is usually smaller than JPG or PNG for the same visual quality."
      ]
    ]
  },
  "batch-compress-images": {
    "name": "Batch Compress Images",
    "description": "Compress many images at once with one quality setting and download them all in a single ZIP file. Everything runs in your browser.",
    "intro": "Use this when you have a whole folder of photos that all need the same treatment.",
    "steps": [
      "Select all the images together.",
      "Set one quality level and output format.",
      "Download the files one by one or as a ZIP."
    ],
    "faq": [
      [
        "Is there a file limit?",
        "There is no fixed limit, but very large batches depend on your device memory."
      ],
      [
        "Are the file names kept?",
        "Yes. Output files keep the original name with the new extension."
      ]
    ]
  },
  "image-converter": {
    "name": "Convert PNG, JPG and WebP",
    "description": "Convert images between PNG, JPG and WebP in your browser, with optional resizing. No upload and no account needed.",
    "intro": "Change an image into the format a website, form or app asks for.",
    "steps": [
      "Add your images.",
      "Pick the format you need.",
      "Convert and download."
    ],
    "faq": [
      [
        "What happens to transparency?",
        "PNG and WebP keep it. JPG has no transparency, so clear areas become white."
      ],
      [
        "Does converting PNG to JPG reduce size?",
        "For photos it usually does. For flat graphics PNG can be smaller."
      ]
    ]
  },
  "image-to-base64": {
    "name": "Image to Base64",
    "description": "Turn an image into a Base64 string or data URL you can paste into HTML, CSS or JSON. The image is processed in your browser.",
    "intro": "Developers use Base64 to embed small icons directly in code.",
    "steps": [
      "Add an image.",
      "Process it to create the text.",
      "Copy the Base64 string or data URL."
    ],
    "faq": [
      [
        "Is Base64 smaller than the file?",
        "No. It is about a third larger, so keep it for small images."
      ],
      [
        "How do I use it in HTML?",
        "Put the full data URL in the src attribute of an img tag."
      ]
    ]
  },
  "base64-to-image": {
    "name": "Base64 to Image",
    "description": "Paste a Base64 string or data URL and turn it back into an image file you can download. Decoding happens in your browser.",
    "intro": "Check what an encoded string contains, or recover an image from code.",
    "steps": [
      "Paste the Base64 text or data URL.",
      "Process it.",
      "Download the image."
    ],
    "faq": [
      [
        "Why does it say the text is invalid?",
        "Part of the string is usually missing or has extra characters. Copy the whole value again."
      ],
      [
        "Do I need the data: prefix?",
        "No. A raw Base64 string also works and is treated as PNG."
      ]
    ]
  },
  "svg-to-png": {
    "name": "SVG to PNG",
    "description": "Convert SVG artwork to PNG at the width and height you choose, with transparency kept. Runs fully in your browser.",
    "intro": "Use this when a platform does not accept SVG logos or icons.",
    "steps": [
      "Add an SVG file.",
      "Set the output size.",
      "Convert and download the PNG."
    ],
    "faq": [
      [
        "Will the PNG stay sharp if enlarged later?",
        "No. PNG is made of pixels, so export at the largest size you need."
      ],
      [
        "Is the background transparent?",
        "Yes, unless the SVG draws its own background."
      ]
    ]
  },
  "webp-converter": {
    "name": "WebP Converter",
    "description": "Convert images to or from WebP with quality control. Batch files, keep transparency and download without uploading anything.",
    "intro": "WebP helps web pages load faster; convert back to JPG or PNG for older software.",
    "steps": [
      "Add your images.",
      "Choose WebP or another output format.",
      "Convert and download."
    ],
    "faq": [
      [
        "Do all browsers show WebP?",
        "All current major browsers do. Some older programs do not."
      ],
      [
        "Does WebP support transparency?",
        "Yes."
      ]
    ]
  },
  "avif-converter": {
    "name": "AVIF Converter",
    "description": "Work with AVIF images in your browser. Saving as AVIF depends on browser support, so check the downloaded file before you publish it.",
    "intro": "AVIF can make very small files, but not every browser can create it.",
    "steps": [
      "Add your images.",
      "Choose the output settings.",
      "Download and check the result opens as expected."
    ],
    "faq": [
      [
        "Why is my file not real AVIF?",
        "Some browsers cannot encode AVIF and save another format instead. Use WebP if that happens."
      ],
      [
        "Can I open AVIF files here?",
        "Yes, in browsers that can display AVIF."
      ]
    ]
  },
  "image-to-pdf": {
    "name": "Image to PDF",
    "description": "Combine JPG, PNG or WebP images into one PDF in your browser. One image per page, and your files never leave your device.",
    "intro": "Good for sending scans, receipts or photo pages as a single document.",
    "steps": [
      "Add the images.",
      "Check they are in the order you want.",
      "Create the PDF and download it."
    ],
    "faq": [
      [
        "How big are the pages?",
        "Each page matches the size of its image."
      ],
      [
        "Can I add more than one image?",
        "Yes, each one becomes its own page."
      ]
    ]
  },
  "image-resizer": {
    "name": "Image Resizer",
    "description": "Resize images to exact pixel dimensions with contain, cover or stretch behaviour. Free, private and processed in your browser.",
    "intro": "Set the width and height a website, listing or print service asks for.",
    "steps": [
      "Add your images.",
      "Enter width and height and choose a resize mode.",
      "Process and download."
    ],
    "faq": [
      [
        "Which mode keeps the shape?",
        "Contain and cover keep the aspect ratio. Stretch does not."
      ],
      [
        "Can I make an image larger?",
        "Yes, but enlarging cannot add detail and may look soft."
      ]
    ]
  },
  "image-cropper": {
    "name": "Image Cropper",
    "description": "Crop images with precise percentage controls for banners, avatars and tighter framing. Your files are processed on your device.",
    "intro": "Cut away unwanted edges without installing an editor.",
    "steps": [
      "Add an image.",
      "Set the crop position and size.",
      "Process and download."
    ],
    "faq": [
      [
        "Why percentages?",
        "The same crop can be applied to several images of different sizes."
      ],
      [
        "Is the original changed?",
        "No. You download a new copy."
      ]
    ]
  },
  "image-rotate-flip": {
    "name": "Rotate and Flip Images",
    "description": "Rotate images by any angle and flip them horizontally or vertically, then download. Works in your browser with no upload.",
    "intro": "Fix sideways phone photos or mirror a picture.",
    "steps": [
      "Add your images.",
      "Set the angle or choose a flip.",
      "Process and download."
    ],
    "faq": [
      [
        "Can I rotate by 15 degrees?",
        "Yes. The canvas grows so the corners are not cut off."
      ],
      [
        "Can I do several images?",
        "Yes, the same setting applies to all of them."
      ]
    ]
  },
  "image-watermark": {
    "name": "Image Watermark",
    "description": "Add a text or logo watermark to photos with control over position, size, colour and opacity. Nothing is uploaded to a server.",
    "intro": "Mark your photos before sharing them.",
    "steps": [
      "Add your images.",
      "Type the text or choose a logo and set its position.",
      "Process and download."
    ],
    "faq": [
      [
        "Can a watermark be removed?",
        "It discourages copying but cannot fully prevent removal."
      ],
      [
        "Can I watermark many photos?",
        "Yes, add them together."
      ]
    ]
  },
  "add-text-image": {
    "name": "Add Text to Image",
    "description": "Put headings or captions on a picture, choose the font, colour and position, and download the result. Runs in your browser.",
    "intro": "Make a quick social graphic or label a screenshot.",
    "steps": [
      "Add an image.",
      "Write your text and style it.",
      "Process and download."
    ],
    "faq": [
      [
        "Can I add an outline or shadow?",
        "Yes, both can be switched on."
      ],
      [
        "Can I edit the text later?",
        "Not in the downloaded file. Keep your original and make it again."
      ]
    ]
  },
  "image-filters": {
    "name": "Image Filters",
    "description": "Apply grayscale, sepia, warm, cool or contrast filters to images and set the strength. Private processing in your browser.",
    "intro": "Give a set of photos the same look.",
    "steps": [
      "Add your images.",
      "Pick a filter and intensity.",
      "Process and download."
    ],
    "faq": [
      [
        "Can I combine blur with a filter?",
        "Yes."
      ],
      [
        "Is the original kept?",
        "Yes, you download a new file."
      ]
    ]
  },
  "image-blur": {
    "name": "Blur an Image",
    "description": "Blur a whole image with an adjustable radius for soft backgrounds or to hide detail. Processed on your own device.",
    "intro": "Make background art for text, or soften a picture before sharing.",
    "steps": [
      "Add an image.",
      "Set the blur strength.",
      "Process and download."
    ],
    "faq": [
      [
        "Can I blur only one area?",
        "No, this tool blurs the whole image."
      ],
      [
        "Is a light blur safe for private details?",
        "No. Use a strong blur or crop the detail out."
      ]
    ]
  },
  "image-border": {
    "name": "Image Border",
    "description": "Add a coloured border and rounded corners to images, with control over width and radius. Free and processed in your browser.",
    "intro": "Frame product shots or profile pictures.",
    "steps": [
      "Add your images.",
      "Choose colour, width and corner radius.",
      "Process and download."
    ],
    "faq": [
      [
        "How do I keep transparent corners?",
        "Export as PNG or WebP."
      ],
      [
        "Does the border make the image bigger?",
        "Yes, it is added around the picture."
      ]
    ]
  },
  "remove-background": {
    "name": "Remove Background",
    "description": "Make a plain or studio background transparent using colour-based removal with a threshold control. Runs in your browser.",
    "intro": "Works best on product photos and logos with a plain, even background.",
    "steps": [
      "Add an image.",
      "Adjust the threshold.",
      "Process and download a PNG."
    ],
    "faq": [
      [
        "Does it work on busy photos?",
        "Usually not. It removes colours similar to the edges of the picture."
      ],
      [
        "Part of my subject disappeared. Why?",
        "Lower the threshold, or use a photo with more contrast against the background."
      ]
    ]
  },
  "pdf-compress": {
    "name": "Compress PDF",
    "description": "Reduce PDF size by rebuilding its pages as compressed images in your browser. Best for scanned documents.",
    "intro": "Use it when a scanned PDF is too large to email or upload.",
    "steps": [
      "Add one PDF.",
      "Choose the quality level.",
      "Process and download."
    ],
    "faq": [
      [
        "Can I still select text afterwards?",
        "No. Pages become images, so keep the original if you need selectable text."
      ],
      [
        "What if it does not get smaller?",
        "You get your original file back."
      ]
    ]
  },
  "pdf-to-image": {
    "name": "PDF to Image",
    "description": "Turn PDF pages into PNG, JPG or WebP images and download them individually or as a ZIP. No upload needed.",
    "intro": "Share a single page as a picture or use it in a presentation.",
    "steps": [
      "Add a PDF.",
      "Pick the image format.",
      "Process and download the pages."
    ],
    "faq": [
      [
        "Are all pages converted?",
        "Yes, each page becomes one image."
      ],
      [
        "Which format is best for text pages?",
        "PNG keeps text edges sharp."
      ]
    ]
  },
  "merge-pdf": {
    "name": "Merge PDF",
    "description": "Combine several PDF files into one document in your browser. Your documents are not uploaded to any server.",
    "intro": "Join contracts, invoices or chapters into one file.",
    "steps": [
      "Add the PDFs.",
      "Check the order.",
      "Merge and download."
    ],
    "faq": [
      [
        "Do the pages lose quality?",
        "No, pages are copied as they are."
      ],
      [
        "Can I merge protected PDFs?",
        "Password-protected files may fail. Remove the password first if you are allowed to."
      ]
    ]
  },
  "split-pdf": {
    "name": "Split PDF",
    "description": "Split a PDF into smaller files using page ranges such as 1-2,4,7-9 and download them in a ZIP. Runs on your device.",
    "intro": "Extract only the pages you need to send.",
    "steps": [
      "Add one PDF.",
      "Type the page ranges.",
      "Split and download the ZIP."
    ],
    "faq": [
      [
        "What if I leave the range empty?",
        "Every page becomes its own file."
      ],
      [
        "Is the original changed?",
        "No."
      ]
    ]
  },
  "color-picker": {
    "name": "Image Color Picker",
    "description": "Upload a picture, click any point to read its HEX and RGB colour, and pull a small palette. The image stays on your device.",
    "intro": "Match brand colours from a logo or photo.",
    "steps": [
      "Add an image.",
      "Click the colour you want.",
      "Copy the HEX or RGB value."
    ],
    "faq": [
      [
        "Where does the palette come from?",
        "From the most common colours in the picture."
      ],
      [
        "Are the values exact?",
        "Picked values come from the displayed pixels; compressed photos can vary slightly."
      ]
    ]
  },
  "social-media-resizer": {
    "name": "Social Media Image Resizer",
    "description": "Resize images for Instagram posts, Stories, YouTube thumbnails and Facebook in one step, right in your browser.",
    "intro": "Get the common sizes without looking them up.",
    "steps": [
      "Add your images.",
      "Choose a platform preset.",
      "Process and download."
    ],
    "faq": [
      [
        "Which sizes are used?",
        "Instagram 1080x1080, Story 1080x1920, YouTube 1280x720 and Facebook 1200x630."
      ],
      [
        "Will my picture be cut?",
        "The resize mode decides. Contain fits the whole picture inside the size."
      ]
    ]
  }
};
