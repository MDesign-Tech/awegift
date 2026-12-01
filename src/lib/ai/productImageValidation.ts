export const PRODUCT_IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type ProductImageMimeType = (typeof PRODUCT_IMAGE_MIME_TYPES)[number];

export class InvalidImageInputError extends Error {}
export class ImageSizeLimitError extends InvalidImageInputError {}

export function isProductImageMimeType(value: string): value is ProductImageMimeType {
  return PRODUCT_IMAGE_MIME_TYPES.some((mimeType) => mimeType === value);
}

export function isValidImageBytes(bytes: Uint8Array, mimeType: string): boolean {
  if (mimeType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return bytes.length >= 8 &&
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  return mimeType === "image/webp" && bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
}

export function validateProductImageBytes(
  bytes: Uint8Array,
  mimeType: string,
  maxSize: number
): asserts mimeType is ProductImageMimeType {
  if (!isProductImageMimeType(mimeType)) {
    throw new InvalidImageInputError("Use JPEG, PNG, or WebP product images.");
  }
  if (bytes.length === 0 || bytes.length > maxSize) {
    throw new ImageSizeLimitError("Each product image must be smaller than 10 MB.");
  }
  if (!isValidImageBytes(bytes, mimeType)) {
    throw new InvalidImageInputError("An uploaded file does not match its image format.");
  }
}
