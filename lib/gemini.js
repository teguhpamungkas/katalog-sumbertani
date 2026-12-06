import { toko } from "@/lib/toko";

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const PREFERRED_MODELS = [
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-2.5-flash-lite",
];
const EXCLUDED_MODEL_PATTERNS = [
  "embedding",
  "-tts",
  "-image",
  "audio",
  "robotics",
  "computer-use",
];

async function callGenerateContent(modelName, prompt, apiKey) {
  const cleanName = modelName.replace(/^models\//, "");
  const endpoint = `${GEMINI_BASE_URL}/models/${cleanName}:generateContent`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    }),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    return {
      ok: false,
      status: response.status,
      errorMessage: data?.error?.message || "",
    };
  }

  const teks = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!teks) {
    return {
      ok: false,
      status: response.status,
      errorMessage: "Gemini API tidak mengembalikan teks deskripsi.",
    };
  }

  return { ok: true, text: teks };
}

async function findAvailableGeminiModels(apiKey) {
  const response = await fetch(`${GEMINI_BASE_URL}/models`, {
    method: "GET",
    headers: {
      "x-goog-api-key": apiKey,
    },
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const apiMsg = data?.error?.message;
    throw new Error(
      apiMsg
        ? `Gagal memeriksa daftar model Gemini: ${apiMsg}`
        : `Gagal memeriksa daftar model Gemini (status ${response.status}).`
    );
  }

  const candidates = (data?.models || [])
    .filter((m) => {
      const name = (m.name || "").toLowerCase();
      const methods = m.supportedGenerationMethods || [];
      return (
        methods.includes("generateContent") &&
        name.includes("gemini") &&
        !EXCLUDED_MODEL_PATTERNS.some((pattern) => name.includes(pattern))
      );
    })
    .map((m) => m.name.replace(/^models\//, ""));

  return candidates.sort((a, b) => {
    const aFlash = a.includes("flash") ? 0 : 1;
    const bFlash = b.includes("flash") ? 0 : 1;
    return aFlash - bFlash;
  });
}

/**
 * Memanggil Gemini API dari sisi server untuk membuat deskripsi produk.
 */
export async function generateDeskripsiProduk({ nama, kategori }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY belum diisi di environment variable server (.env.local / Vercel)."
    );
  }

  const prompt = [
    `Buatkan deskripsi produk singkat, jelas, dan menarik dalam bahasa Indonesia (2-3 kalimat, tanpa format markdown atau tanda bintang) untuk katalog toko "${toko.nama}".`,
    `Nama produk: ${nama}`,
    `Kategori: ${kategori || "Umum"}`,
    "Jelaskan manfaat, kegunaan, atau keunggulan produk secara ringkas bagi calon pembeli.",
  ].join("\n");

  let lastError = "Model Gemini tidak tersedia.";

  for (const model of PREFERRED_MODELS) {
    const result = await callGenerateContent(model, prompt, apiKey);
    if (result.ok) {
      return result.text;
    }
    if (result.status !== 404) {
      throw new Error(
        result.errorMessage
          ? `Gagal membuat deskripsi AI: ${result.errorMessage}`
          : `Gagal menghubungi Gemini API (status ${result.status}).`
      );
    }
    lastError = result.errorMessage || `Model ${model} tidak tersedia.`;
  }

  // Jika model default tidak ditemukan (404), cari model yang aktif untuk API key ini
  const availableModels = await findAvailableGeminiModels(apiKey);
  const untriedModels = availableModels.filter(
    (m) => !PREFERRED_MODELS.includes(m)
  );

  for (const model of untriedModels.slice(0, 3)) {
    const result = await callGenerateContent(model, prompt, apiKey);
    if (result.ok) {
      return result.text;
    }
    if (result.status !== 404) {
      throw new Error(
        result.errorMessage
          ? `Gagal membuat deskripsi AI: ${result.errorMessage}`
          : `Gagal menghubungi Gemini API (status ${result.status}).`
      );
    }
    lastError = result.errorMessage || `Model ${model} tidak tersedia.`;
  }

  throw new Error(
    availableModels.length === 0
      ? "Tidak ada model Gemini yang mendukung generateContent untuk API key ini."
      : `Gagal membuat deskripsi AI: ${lastError}`
  );
}
