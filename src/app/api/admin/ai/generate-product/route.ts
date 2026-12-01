import { ApiError, GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { adminDb } from "@/lib/firebase/admin";
import { hasPermission, UserRole } from "@/lib/rbac/roles";
import { isProductSuggestions, ProductSuggestions } from "@/lib/ai/productSuggestions";
import {
  ImageSizeLimitError,
  InvalidImageInputError,
  isProductImageMimeType,
  validateProductImageBytes,
} from "@/lib/ai/productImageValidation";
import { getGeminiErrorResponse, isGeminiApiKeyConfigured } from "@/lib/ai/geminiErrors";

export const runtime = "nodejs";

const MAX_IMAGES = 3;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_TOTAL_SIZE = 20 * 1024 * 1024;
const MAX_MULTIPART_SIZE = MAX_TOTAL_SIZE + 1024 * 1024;
const REQUEST_COOLDOWN_MS = 60_000;
const MAX_TRACKED_REQUESTS = 10_000;
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const rateLimitState = globalThis as typeof globalThis & {
  __awegiftGeminiRequests?: Map<string, number>;
};
const recentRequests = (rateLimitState.__awegiftGeminiRequests ??= new Map());

type ImageInput = { mimeType: string; data: string; size: number };

function toImageInput(bytes: Uint8Array, mimeType: string): ImageInput {
  return { mimeType, data: Buffer.from(bytes).toString("base64"), size: bytes.byteLength };
}

async function readImageResponse(response: Response): Promise<Uint8Array> {
  if (!response.body) throw new Error("The product image could not be retrieved.");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_IMAGE_SIZE) {
      await reader.cancel();
      throw new InvalidImageInputError("Each product image must be smaller than 10 MB.");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

async function readMultipartBody(request: NextRequest): Promise<Uint8Array> {
  const reader = request.body?.getReader();
  if (!reader) throw new InvalidImageInputError("No product images were provided.");
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_MULTIPART_SIZE) {
      await reader.cancel();
      throw new ImageSizeLimitError("The selected images exceed the 20 MB total limit.");
    }
    chunks.push(value);
  }
  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

async function validateFile(file: File): Promise<ImageInput> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  validateProductImageBytes(bytes, file.type, MAX_IMAGE_SIZE);
  return toImageInput(bytes, file.type);
}

async function downloadCloudinaryImage(value: string): Promise<ImageInput> {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new InvalidImageInputError("A product image URL is invalid.");
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (
    !cloudName ||
    url.protocol !== "https:" ||
    url.hostname !== "res.cloudinary.com" ||
    url.username ||
    url.password ||
    url.port ||
    url.search ||
    url.hash ||
    url.pathname.split("/")[1] !== cloudName ||
    url.pathname.split("/")[2] !== "image" ||
    url.pathname.split("/")[3] !== "upload"
  ) {
    throw new InvalidImageInputError("Only images uploaded to this site's Cloudinary account can be analyzed.");
  }

  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error("A product image could not be retrieved. Please upload it again.");
  const mimeType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase() || "";
  if (!isProductImageMimeType(mimeType)) throw new InvalidImageInputError("Use JPEG, PNG, or WebP product images.");
  const contentLength = Number(response.headers.get("content-length") || 0);
  if (contentLength > MAX_IMAGE_SIZE) throw new InvalidImageInputError("Each product image must be smaller than 10 MB.");
  const bytes = await readImageResponse(response);
  if (bytes.length === 0 || bytes.length > MAX_IMAGE_SIZE) {
    throw new InvalidImageInputError("Each product image must be smaller than 10 MB.");
  }
  try {
    validateProductImageBytes(bytes, mimeType, MAX_IMAGE_SIZE);
  } catch (error) {
    if (error instanceof ImageSizeLimitError) throw error;
    throw new InvalidImageInputError("A product image has invalid image data.");
  }
  return toImageInput(bytes, mimeType);
}

export async function POST(request: NextRequest) {
  try {
    let session;
    try {
      session = await getServerSession(authOptions);
    } catch (error) {
      console.error("Product image analysis could not read the admin session", {
        name: error instanceof Error ? error.name : "UnknownError",
      });
      return NextResponse.json({ error: "Unable to verify your admin session. Please sign in again." }, { status: 503 });
    }
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let user;
    try {
      const userDoc = await adminDb.collection("users").doc(session.user.id).get();
      user = userDoc.exists ? userDoc.data() : null;
    } catch (error) {
      console.error("Product image analysis could not verify the admin account", {
        name: error instanceof Error ? error.name : "UnknownError",
      });
      return NextResponse.json({ error: "Unable to verify your admin permissions right now. Please try again." }, { status: 503 });
    }
    if (!user) return NextResponse.json({ error: "User deleted", code: "USER_DELETED" }, { status: 401 });
    const role = session.user.role as UserRole;
    if (
      user.role !== "admin" ||
      role !== "admin" ||
      (!hasPermission(role, "canCreateProducts") && !hasPermission(role, "canUpdateProducts"))
    ) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!isGeminiApiKeyConfigured(apiKey)) {
      return NextResponse.json({ error: "AI generation is not configured. Ask an administrator to set GEMINI_API_KEY." }, { status: 503 });
    }
    const configuredModel = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
    for (const [userId, timestamp] of recentRequests) {
      if (Date.now() - timestamp >= REQUEST_COOLDOWN_MS) recentRequests.delete(userId);
    }
    if (!recentRequests.has(session.user.id) && recentRequests.size >= MAX_TRACKED_REQUESTS) {
      return NextResponse.json({ error: "AI generation is busy. Please try again shortly." }, { status: 429 });
    }
    const lastRequest = recentRequests.get(session.user.id) || 0;
    if (Date.now() - lastRequest < REQUEST_COOLDOWN_MS) {
      return NextResponse.json({ error: "Please wait a minute before generating product suggestions again." }, { status: 429 });
    }
    recentRequests.set(session.user.id, Date.now());

    if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data")) {
      return NextResponse.json({ error: "Send product images as multipart form data." }, { status: 400 });
    }
    const requestSize = Number(request.headers.get("content-length") || 0);
    if (requestSize > MAX_MULTIPART_SIZE) {
      return NextResponse.json({ error: "The selected images exceed the 20 MB total limit." }, { status: 413 });
    }
    const body = await readMultipartBody(request);
    const requestBody = new ArrayBuffer(body.byteLength);
    new Uint8Array(requestBody).set(body);
    const formData = await new Request(request.url, {
      method: "POST",
      headers: request.headers,
      body: requestBody,
    }).formData();
    const files = formData.getAll("images").filter((entry): entry is File => entry instanceof File);
    const imageUrlsValue = formData.get("imageUrls");
    let imageUrls: string[] = [];
    if (typeof imageUrlsValue === "string" && imageUrlsValue) {
      try {
        const parsed: unknown = JSON.parse(imageUrlsValue);
        if (!Array.isArray(parsed) || parsed.some((url) => typeof url !== "string")) {
          return NextResponse.json({ error: "Product image references are invalid." }, { status: 400 });
        }
        imageUrls = parsed;
      } catch {
        return NextResponse.json({ error: "Product image references are invalid." }, { status: 400 });
      }
    }
    if (files.length + imageUrls.length === 0 || files.length + imageUrls.length > MAX_IMAGES) {
      return NextResponse.json({ error: "Provide between one and three product images." }, { status: 400 });
    }

    const inputs: ImageInput[] = [];
    for (const file of files) inputs.push(await validateFile(file));
    for (const url of imageUrls) inputs.push(await downloadCloudinaryImage(url));
    const totalBytes = inputs.reduce((total, image) => total + image.size, 0);
    if (totalBytes > MAX_TOTAL_SIZE) {
      throw new ImageSizeLimitError("The selected images exceed the 20 MB total limit.");
    }

    const prompt = `Analyze the supplied product photographs for an e-commerce store serving Rwanda and international customers.
Return only the requested JSON fields. Never invent specifications, dimensions, weight, prices, discounts, certifications, warranties, or a brand. Only suggest a brand if its name is clearly legible in the images. Only identify materials when visually clear; otherwise use an empty string/list. Distinguish observable appearance from uncertain suggestions and leave unknown values empty. Write original, concise, professional customer-friendly copy without repetitive marketing language or keyword stuffing. Do not include inferred factual claims.`;
    const ai = new GoogleGenAI({ apiKey });
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45_000);
    let response;
    try {
      response = await ai.models.generateContent({
        model: configuredModel,
        contents: [{
          role: "user",
          parts: [
            { text: prompt },
            ...inputs.map((image) => ({
              inlineData: { mimeType: image.mimeType, data: image.data },
            })),
          ],
        }],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              shortDescription: { type: "STRING" },
              description: { type: "STRING" },
              brand: { type: "STRING" },
              category: { type: "STRING" },
              tags: { type: "ARRAY", items: { type: "STRING" } },
              colors: { type: "ARRAY", items: { type: "STRING" } },
              materials: { type: "ARRAY", items: { type: "STRING" } },
              productType: { type: "STRING" },
              characteristics: { type: "ARRAY", items: { type: "STRING" } },
              seoTitle: { type: "STRING" },
              metaDescription: { type: "STRING" },
              seoKeywords: { type: "ARRAY", items: { type: "STRING" } },
              imageAltText: { type: "STRING" },
            },
            required: [
              "title", "shortDescription", "description", "brand", "category",
              "tags", "colors", "materials", "productType", "characteristics",
              "seoTitle", "metaDescription", "seoKeywords", "imageAltText",
            ],
          },
          abortSignal: controller.signal,
        },
      });
    } catch (error) {
      const result = getGeminiErrorResponse(error);
      console.error("Gemini product generation request failed", {
        name: error instanceof Error ? error.name : "UnknownError",
        status: error instanceof ApiError ? error.status : undefined,
        model: configuredModel,
      });
      return NextResponse.json({ error: result.error }, { status: result.status });
    } finally {
      clearTimeout(timeout);
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(response.text || "");
    } catch {
      return NextResponse.json({ error: "The AI service returned an invalid response. Please try again." }, { status: 502 });
    }
    if (!isProductSuggestions(parsed)) {
      return NextResponse.json({ error: "The AI service returned an invalid response. Please try again." }, { status: 502 });
    }
    return NextResponse.json(parsed);
  } catch (error) {
    const errorInfo = error as { name?: string; status?: number; message?: string; code?: number };
    const message = `${errorInfo.message || ""} ${errorInfo.status || ""} ${errorInfo.code || ""}`.toLowerCase();
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json({ error: "Image analysis timed out. Please try again." }, { status: 504 });
    }
    if (error instanceof ImageSizeLimitError) {
      return NextResponse.json({ error: error.message }, { status: 413 });
    }
    if (message.includes("quota") || message.includes("resource_exhausted") || message.includes("429")) {
      return NextResponse.json({ error: "The Gemini free-tier quota is temporarily exhausted. Please try again when the quota resets." }, { status: 429 });
    }
    if (error instanceof InvalidImageInputError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Gemini product generation failed", {
      name: errorInfo.name,
      status: errorInfo.status || errorInfo.code,
    });
    return NextResponse.json({ error: "Image analysis failed. Please try again later." }, { status: 502 });
  }
}
