import { NextResponse } from "next/server";
import { auth, ALLOWED_EMAILS } from "@/auth";
import { finalizeAIText, formatDescription } from "@/lib/description-assistant";
import { UserError } from "@/lib/types";

export const runtime = "nodejs";

function json(body: object, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const SYSTEM_PROMPT = `Sen bir B2B kurumsal web sitesi için ürün açıklaması düzenliyorsun. Ham metni SADECE verilen bilgilere dayanarak yeniden yaz.

Kurallar:
- Türkçe; yazım, noktalama ve kelime dizilişindeki hataları düzelt, profesyonel ve akıcı olsun.
- Giriş 1-2 cümle; başına ürüne uygun tek bir emoji koy (örn. ⚙️ 🏭 📦 🥤).
- En fazla 6 madde; her madde tek satır, "•" işaretiyle; maddelerde emoji kullanma.
- Kategoriye göre işlevi doğru yorumla: makine sadece dolum, paketleme, etiket baskı, karıştırma veya taşıma yapıyor olabilir. Gıda ifadesini yalnızca metinde gıda geçtiğinde kullan; plastik/ambalaj ürünleri için genelleştir.
- Uydurma teknik özellik, kapasite, fiyat, süre veya garanti ekleme; metinde olmayan bilgiyi çıkarım yapma.
- Telefon, e-posta, adres, WhatsApp, firma adı ve iletişim notlarını alma; firma adı ve telefon zaten eklenecek.
- Çıktı yalnızca giriş cümlesi ve maddeler olsun; markdown, başlık, açıklama, tırnak kullanma.`;

async function generateWithGemini(input: { name: string; category: string; text: string }) {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const prompt = `${SYSTEM_PROMPT}\n\nÜrün adı: ${input.name || "-"}\nKategori: ${input.category || "-"}\nHam metin:\n${input.text}`;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.3, maxOutputTokens: 1200 } }),
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error(`AI servisi yanıt vermedi (${response.status}).`);
  const data = await response.json();
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const text = parts.filter((part: { thought?: boolean }) => part.thought !== true).map((part: { text?: string }) => part.text || "").join("");
  return finalizeAIText(text);
}

export async function POST(request: Request) {
  const session = await auth();
  const email = session?.user?.email;
  if (!email || !ALLOWED_EMAILS.includes(email)) return json({ error: "Yönetici girişi gerekli." }, 403);
  if (request.headers.get("origin") !== new URL(request.url).origin) return json({ error: "Geçersiz istek kaynağı." }, 403);
  try {
    if (Number(request.headers.get("content-length") || 0) > 24000) return json({ error: "İstek çok büyük." }, 413);
    const raw = await request.text();
    if (raw.length > 24000) return json({ error: "İstek çok büyük." }, 413);
    const body = JSON.parse(raw);
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 200) : "";
    const category = typeof body?.category === "string" ? body.category.trim().slice(0, 160) : "";
    const text = typeof body?.text === "string" ? body.text.trim().slice(0, 8000) : "";
    if (!text) return json({ error: "Önce açıklama metnini yapıştırın." }, 400);
    const input = { name, category, text };
    try {
      const ai = await generateWithGemini(input);
      if (ai) return json({ description: ai, mode: "ai" });
    } catch {
      // AI yapılandırılmamışsa veya yanıt veremezse yerel düzenleyici devreye girer.
    }
    return json({ description: formatDescription(input), mode: "format" });
  } catch (error) {
    return json({ error: error instanceof UserError ? error.message : "Açıklama düzenlenemedi. Lütfen tekrar deneyin." }, error instanceof SyntaxError ? 400 : 503);
  }
}
