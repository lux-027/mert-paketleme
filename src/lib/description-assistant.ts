import { site } from "./i18n";

export type AssistantInput = {
  name?: string;
  category?: string;
  text: string;
};

const contactPattern = /(telefon|tel\.?|whatsapp|e-?posta|e-mail|@|www\.|https?:|daha fazla|bilgi için|ulaşın|adres|konum)/i;
const phonePattern = /(?:\+\d{1,3}[\s-]?)?(?:\(\d{2,4}\)|\d{3,4})[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/;
const bulletPattern = /^\s*(?:[•▪◦·*\-–—]|\d{1,2}[.)])\s*/u;
const emojiPattern = /^\p{Extended_Pictographic}/u;
const FOOTER = `📍 ${site.name}\n📞 ${site.phone}`;
const MAX_BULLETS = 6;
const MAX_INTRO = 260;

function cleanLine(line: string, keepEmoji = false) {
  return (keepEmoji ? line : line.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, ""))
    .replace(/\s+/g, " ")
    .trim();
}

function labelFor(item: string): string | null {
  const head = item.split(":")[0]?.toLocaleLowerCase("tr") ?? "";
  if (/garanti|güvence|servis|warranty/.test(head)) return "Garanti";
  if (/hijyen|gıda|paslanmaz|kontrol|dokunmatik|ekran|emniyet|güvenlik/.test(head)) return "Hijyen & Kontrol";
  if (/hız|performans|çıkış|üretim/.test(head)) return "Performans";
  if (/kapasite|aralık|ölçü|gramaj|hacim|boyut|debi/.test(head)) return "Kapasite";
  if (/örnek|uygun|kullanım|ürün|malzeme|sektör/.test(head)) return "Uygun Ürünler";
  if (/malzeme|gövde|yapı|tasarım|teknik/.test(head)) return "Teknik Özellikler";
  return null;
}

function normalizeItem(raw: string): string {
  const item = raw.replace(/\s+/g, " ").trim().replace(/\.+$/, "");
  const label = labelFor(item);
  if (!label) return item;
  const rest = item.includes(":") ? item.slice(item.indexOf(":") + 1).trim() : item;
  return rest ? `${label}: ${rest}` : label;
}

function isTitleLine(line: string, name?: string) {
  const lower = line.toLocaleLowerCase("tr");
  const company = site.name.toLocaleLowerCase("tr");
  if (lower.includes(company) || (lower.length > 8 && company.includes(lower))) return true;
  const key = name?.trim().toLocaleLowerCase("tr").slice(0, 24);
  return !!key && key.length > 8 && lower.includes(key);
}

function compose(intro: string, bullets: string[]) {
  const lead = emojiPattern.test(intro) ? intro : `⚙️ ${intro}`;
  const parts = [lead];
  if (bullets.length) parts.push(bullets.map((item) => `• ${item}`).join("\n"));
  parts.push(FOOTER);
  return parts.join("\n\n");
}

export function formatDescription({ name, text }: AssistantInput): string {
  const introLines: string[] = [];
  const bullets: string[] = [];
  const seen = new Set<string>();
  for (const raw of text.split(/\r?\n/)) {
    const line = cleanLine(raw);
    if (!line || contactPattern.test(line) || phonePattern.test(line) || isTitleLine(line, name)) continue;
    if (bulletPattern.test(line)) {
      const item = normalizeItem(line.replace(bulletPattern, ""));
      const key = item.toLocaleLowerCase("tr");
      if (item && !seen.has(key)) {
        seen.add(key);
        bullets.push(item);
      }
    } else {
      introLines.push(line);
    }
  }
  let intro = introLines.join(" ").trim();
  if (intro.length > MAX_INTRO) {
    const cut = intro.slice(0, MAX_INTRO);
    intro = cut.slice(0, Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! ")) + 1 || MAX_INTRO).trim();
  }
  if (!intro) intro = name?.trim() ? `${name.trim()} için öne çıkan teknik özellikler aşağıdadır.` : "Ürünün öne çıkan teknik özellikleri aşağıdadır.";
  return compose(intro, bullets.slice(0, MAX_BULLETS));
}

export function finalizeAIText(raw: string): string | null {
  const cleaned = raw.replace(/```[\s\S]*?```/g, "").trim();
  if (!cleaned) return null;
  const introLines: string[] = [];
  const bullets: string[] = [];
  let inBullets = false;
  for (const rawLine of cleaned.split(/\r?\n/)) {
    const line = cleanLine(rawLine, true);
    if (!line) continue;
    if (contactPattern.test(line) || phonePattern.test(line) || isTitleLine(line)) continue;
    if (bulletPattern.test(line)) {
      inBullets = true;
      bullets.push(line.replace(bulletPattern, "").replace(/\.+$/, ""));
    } else if (inBullets && bullets.length) {
      bullets[bullets.length - 1] += ` ${line}`;
    } else {
      introLines.push(line);
    }
  }
  const seen = new Set<string>();
  const unique = bullets.map((item) => item.replace(/\s+/g, " ").trim()).filter((item) => {
    const key = item.toLocaleLowerCase("tr");
    if (!item || seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, MAX_BULLETS);
  if (!unique.length) return null;
  let intro = introLines.join(" ").trim();
  if (intro.length > MAX_INTRO) intro = intro.slice(0, MAX_INTRO).trim();
  if (!intro) intro = "Ürünün öne çıkan teknik özellikleri aşağıdadır.";
  return compose(intro, unique);
}
