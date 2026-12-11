import { optimizePhoto, photoError } from "./photo-upload";
import { compressVideo, isCloudinaryVideo, isVideoFile } from "./video-compress";
import { siteConfirm } from "@/components/SiteConfirm";

type UploadedMedia = { url: string; token: string };
export type UploadProgress = { stage: "processing" | "signing" | "uploading" | "verifying" | "saving" | "complete"; index: number; total: number; name?: string; percent?: number };
type FileProgress = Pick<UploadProgress, "stage" | "percent">;
const uploaded = new WeakMap<File, UploadedMedia>();
const awaitingVerification = new WeakMap<File, { publicId: string; kind: "image" | "video" }>();

function aborted() { return new DOMException("Yükleme durduruldu. Seçtiğiniz dosyalar ve bilgiler korunuyor.", "AbortError"); }

async function request(body: object, signal?: AbortSignal, timeout = 20000) {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  const timer = setTimeout(cancel, timeout);
  signal?.addEventListener("abort", cancel, { once: true });
  if (signal?.aborted) controller.abort();
  try {
    const response = await fetch("/api/admin/uploads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: controller.signal });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Yükleme hizmeti yanıt vermedi. Tekrar deneyin.");
    return data;
  } catch (error) {
    if (signal?.aborted) throw aborted();
    if (controller.signal.aborted) throw new Error("Bağlantı zaman aşımına uğradı. Dosyalarınız seçili duruyor; tekrar deneyebilirsiniz.");
    if (error instanceof TypeError || error instanceof SyntaxError) throw new Error("Yükleme hizmetine bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.");
    throw error;
  } finally { clearTimeout(timer); signal?.removeEventListener("abort", cancel); }
}

function transfer(url: string, body: FormData, report: (progress: FileProgress) => void, signal?: AbortSignal, timeoutMs = 300000): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(aborted()); return; }
    const xhr = new XMLHttpRequest();
    const cancel = () => xhr.abort();
    const finish = () => signal?.removeEventListener("abort", cancel);
    xhr.open("POST", url);
    xhr.timeout = timeoutMs;
    xhr.upload.onprogress = (event) => { if (event.lengthComputable) report({ stage: "uploading", percent: Math.round(event.loaded / event.total * 100) }); };
    xhr.onload = () => {
      finish();
      if (xhr.status >= 200 && xhr.status < 300) { resolve(); return; }
      let message = "Dosya Cloudinary’ye yüklenemedi. Hesap kotasını kontrol edip tekrar deneyin.";
      try {
        const detail = JSON.parse(xhr.responseText || "{}")?.error?.message;
        if (typeof detail === "string" && detail) message = `Cloudinary hatası: ${detail}`;
      } catch { /* keep generic message */ }
      reject(new Error(message));
    };
    xhr.onerror = () => { finish(); reject(new Error("Dosya aktarımı kesildi. Bilgileriniz korunuyor; bağlantınızı kontrol edip yeniden deneyin.")); };
    xhr.ontimeout = () => { finish(); reject(new Error("Dosya yüklemesi zaman aşımına uğradı. Daha iyi bir bağlantıyla tekrar deneyin.")); };
    xhr.onabort = () => { finish(); reject(aborted()); };
    signal?.addEventListener("abort", cancel, { once: true });
    try { xhr.send(body); } catch { finish(); reject(new Error("Dosya yüklemesi başlatılamadı. Tekrar deneyin.")); }
  });
}

async function upload(file: File, kind: "image" | "video", report: (progress: FileProgress) => void, signal?: AbortSignal): Promise<UploadedMedia> {
  if (signal?.aborted) throw aborted();
  const cached = uploaded.get(file);
  if (cached) return cached;
  const original = file;
  let pending = awaitingVerification.get(original);
  if (!pending) {
    report({ stage: "processing" });
    if (kind === "image") file = await optimizePhoto(file, signal);
    report({ stage: "signing" });
    const signed = await request({ operation: "sign", kind }, signal);
    const body = new FormData();
    body.set("file", file); body.set("api_key", signed.apiKey); body.set("signature", signed.signature);
    for (const [name, value] of Object.entries(signed.params)) body.set(name, String(value));
    report({ stage: "uploading", percent: 0 });
    const timeoutMs = Math.max(300000, Math.ceil(file.size / (150 * 1024)) * 1000);
    await transfer(signed.url, body, report, signal, timeoutMs);
    pending = { publicId: signed.params.public_id, kind };
    awaitingVerification.set(original, pending);
  }
  report({ stage: "verifying" });
  const verified = await request({ operation: "verify", kind: pending.kind, publicId: pending.publicId }, signal, 30000);
  uploaded.set(original, verified);
  awaitingVerification.delete(original);
  return verified;
}

const VIDEO_LIMIT = 100 * 1024 * 1024;
const VIDEO_COMPRESS_LIMIT = 500 * 1024 * 1024;

export async function prepareMedia(data: FormData, status: (progress: UploadProgress) => void, signal?: AbortSignal) {
  const files = [...data.entries()].filter((entry): entry is [string, File] => ["image", "gallery", "video"].includes(entry[0]) && entry[1] instanceof File && entry[1].size > 0);
  if (data.getAll("retainedImage").length + files.filter(([name]) => name === "gallery").length > 6) throw new Error("Kapak dışında en fazla 6 galeri fotoğrafı ekleyebilirsiniz.");
  for (const [name, file] of files) {
    const video = name === "video";
    const error = video
      ? (!isVideoFile(file) || file.size > VIDEO_COMPRESS_LIMIT ? "Video dosyası en fazla 500 MB olabilir." : "")
      : photoError(file);
    if (error) throw new Error(error);
  }
  for (const name of ["image", "gallery", "video"]) data.delete(name);
  const results = await Promise.all(files.map(async ([name, original], index) => {
    let file = original;
    const report = (progress: FileProgress) => status({ ...progress, index: index + 1, total: files.length, name: file.name });
    if (name === "video" && (file.size > VIDEO_LIMIT || !isCloudinaryVideo(file))) {
      if (file.size > VIDEO_LIMIT) {
        const mb = (file.size / 1024 / 1024).toFixed(0);
        const approved = await siteConfirm(`Bu video ${mb} MB; yükleme sınırı 100 MB. Sıkıştırılırsa görüntü kalitesi biraz düşer ama dosya yüklenebilir. Sıkıştırılsın mı?`);
        if (!approved) throw new Error(`Video 100 MB sınırını aşıyor (${mb} MB). Daha küçük bir dosya seçin veya sıkıştırmayı onaylayın.`);
      }
      report({ stage: "processing" });
      file = await compressVideo(file, (percent) => report({ stage: "processing", percent }));
      if (file.size > VIDEO_LIMIT) throw new Error("Video sıkıştırıldı ancak hâlâ 100 MB sınırının üzerinde. Daha kısa veya düşük çözünürlüklü bir video seçin.");
    }
    const receipt = await upload(file, name === "video" ? "video" : "image", report, signal);
    return { field: name === "gallery" ? "galleryUpload" : `${name}Upload`, token: receipt.token };
  }));
  for (const result of results) data.append(result.field, result.token);
}
