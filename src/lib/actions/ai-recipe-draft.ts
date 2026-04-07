"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { GoogleGenerativeAI } from "@google/generative-ai";

export type AiRecipeDraft = {
  name: string;
  categorySlug: string;
  steps: string[];
  confidence?: number;
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

async function requireSession() {
  const session = await auth();
  if (!session?.user?.email) throw new Error("未登入");
  return session;
}

function sanitizeText(s: unknown, max = 200): string {
  const t = String(s ?? "").trim();
  return t.length > max ? t.slice(0, max) : t;
}

function asNonEmptyString(v: unknown, max = 120): string | null {
  const t = sanitizeText(v, max);
  return t ? t : null;
}

function asStringArray(v: unknown, maxItems = 30): string[] | null {
  if (!Array.isArray(v)) return null;
  const out: string[] = [];
  for (const item of v.slice(0, maxItems)) {
    const t = sanitizeText(item, 1000);
    if (t) out.push(t);
  }
  return out.length ? out : null;
}

function pickFallbackCategorySlug(allowed: string[]): string {
  if (allowed.includes("main")) return "main";
  return allowed[0] ?? "main";
}

function parseDraftJson(jsonText: string, allowedSlugs: string[]): AiRecipeDraft {
  let data: unknown;
  try {
    data = JSON.parse(jsonText);
  } catch {
    // Sometimes models wrap JSON in code fences or extra text.
    const start = jsonText.indexOf("{");
    const end = jsonText.lastIndexOf("}");
    if (start >= 0 && end > start) {
      data = JSON.parse(jsonText.slice(start, end + 1));
    } else {
      throw new Error("AI 回傳格式無法解析（非 JSON）");
    }
  }

  const obj = data as Record<string, unknown>;
  const name = asNonEmptyString(obj.name) ?? "未命名食譜";
  const steps = asStringArray(obj.steps) ?? ["（請補上步驟）"];
  const rawSlug = asNonEmptyString(obj.categorySlug, 64);
  const categorySlug =
    rawSlug && allowedSlugs.includes(rawSlug)
      ? rawSlug
      : pickFallbackCategorySlug(allowedSlugs);

  const confidenceRaw = obj.confidence;
  const confidence =
    typeof confidenceRaw === "number" && Number.isFinite(confidenceRaw)
      ? Math.max(0, Math.min(1, confidenceRaw))
      : undefined;

  return { name, categorySlug, steps, confidence };
}

function extToMime(ext: string): string | null {
  switch (ext) {
    case "jpeg":
    case "jpg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "gif":
      return "image/gif";
    default:
      return null;
  }
}

function fileToInlinePart(file: File) {
  const mime = file.type || extToMime(file.name.split(".").pop()?.toLowerCase() ?? "");
  if (!mime) throw new Error("不支援的圖片格式");
  if (!ALLOWED_IMAGE_TYPES.has(mime)) throw new Error("不支援的圖片格式");
  return { mimeType: mime } as const;
}

export async function generateRecipeDraft(formData: FormData): Promise<AiRecipeDraft> {
  await requireSession();

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("尚未設定 GEMINI_API_KEY");
  }

  const photo = formData.get("photo");
  const hint = sanitizeText(formData.get("hint"), 400);
  if (!(photo instanceof File) || photo.size === 0) {
    throw new Error("請選擇一張照片");
  }
  if (photo.size > MAX_IMAGE_BYTES) {
    throw new Error("圖片過大（上限 5MB）");
  }

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { slug: true, name: true },
  });
  if (categories.length === 0) {
    throw new Error("尚無分類，請先新增分類或執行 seed");
  }
  const allowedSlugs = categories.map((c) => c.slug);

  const genai = new GoogleGenerativeAI(apiKey);
  const model = genai.getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: {
      temperature: 0.2,
      maxOutputTokens: 800,
    },
  });

  const bytes = Buffer.from(await photo.arrayBuffer());
  const inlinePart = fileToInlinePart(photo);

  const prompt = [
    "你是食譜編輯助理。根據使用者提供的料理照片，產生一份『食譜草稿』，讓使用者後續可自行微調。",
    "",
    "請嚴格輸出 JSON，且只輸出 JSON（不要加上任何說明或 markdown code fence）。JSON 格式：",
    '{ "name": string, "categorySlug": string, "steps": string[], "confidence": number }',
    "",
    "規則：",
    "- name：短且具體（繁體中文）",
    "- categorySlug：必須從下列清單選一個（完全一致）",
    `  ${allowedSlugs.join(", ")}`,
    "- steps：1~12 步，每步是可直接照做的敘述（繁體中文）",
    "- confidence：0~1 之間的小數（你對這份草稿的自信程度）",
    "",
    hint ? `使用者補充：${hint}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        data: bytes.toString("base64"),
        mimeType: inlinePart.mimeType,
      },
    },
  ]);

  const text = result.response.text();
  return parseDraftJson(text, allowedSlugs);
}

