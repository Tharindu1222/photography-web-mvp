/**
 * Detect image type from magic bytes. Do not trust client Content-Type alone.
 */

export type DetectedImageType =
  | "image/jpeg"
  | "image/png"
  | "image/webp"
  | "image/avif";

export function detectImageMime(buffer: Buffer): DetectedImageType | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }

  // AVIF: ISO BMFF with ftyp brand containing avif / avis
  if (buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12);
    if (brand === "avif" || brand === "avis") {
      return "image/avif";
    }
    // Compatible brands may appear later in the ftyp box
    const boxSize = buffer.readUInt32BE(0);
    const end = Math.min(buffer.length, Math.max(16, boxSize));
    const ftyp = buffer.toString("ascii", 8, end);
    if (ftyp.includes("avif") || ftyp.includes("avis")) {
      return "image/avif";
    }
  }

  return null;
}
