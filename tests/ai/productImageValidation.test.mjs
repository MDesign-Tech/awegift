import assert from "node:assert/strict";
import test from "node:test";
import {
  ImageSizeLimitError,
  InvalidImageInputError,
  isValidImageBytes,
  validateProductImageBytes,
} from "../../src/lib/ai/productImageValidation.ts";

const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0x00]);
const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const webp = Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0x04, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);

test("accepts JPEG, PNG, and WebP signatures", () => {
  for (const [bytes, mimeType] of [
    [jpeg, "image/jpeg"],
    [png, "image/png"],
    [webp, "image/webp"],
  ]) {
    assert.equal(isValidImageBytes(bytes, mimeType), true);
    assert.doesNotThrow(() => validateProductImageBytes(bytes, mimeType, 1024));
  }
});

test("rejects unsupported, empty, oversized, and mismatched image files", () => {
  assert.throws(() => validateProductImageBytes(jpeg, "application/pdf", 1024), InvalidImageInputError);
  assert.throws(() => validateProductImageBytes(new Uint8Array(), "image/png", 1024), ImageSizeLimitError);
  assert.throws(() => validateProductImageBytes(png, "image/png", 2), ImageSizeLimitError);
  assert.throws(() => validateProductImageBytes(png, "image/jpeg", 1024), InvalidImageInputError);
});
