/**
 * Converter addresses from the earlier version of the site. The other old
 * conversion addresses are real pages now (see convert-pages). Formats the tools
 * cannot read or write (PSD, TIFF, TGA, ICO and so on) answer 404 on purpose.
 */
export const OLD_URLS: Record<string, string> = {
  "/converter": "/tools/image-converter",
};
