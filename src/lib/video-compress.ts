const CORE_BASE = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
const TARGET_BYTES = 92 * 1024 * 1024;
const VIDEO_EXTENSIONS = ["mp4", "webm", "mov", "mkv", "avi", "m4v", "3gp", "mts", "m2ts", "flv", "wmv"];

export function isVideoFile(file: File): boolean {
  if (file.type.startsWith("video/")) return true;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return VIDEO_EXTENSIONS.includes(ext);
}

export function isCloudinaryVideo(file: File): boolean {
  return file.type === "video/mp4" || file.type === "video/webm";
}

type FFmpegInstance = {
  load(config?: Record<string, string>): Promise<boolean>;
  on(event: "progress", callback: (data: { progress?: number }) => void): void;
  off(event: "progress", callback: (data: { progress?: number }) => void): void;
  writeFile(path: string, data: Uint8Array): Promise<boolean>;
  readFile(path: string): Promise<Uint8Array | string>;
  exec(args: string[]): Promise<number>;
  terminate(): void;
};

declare global {
  interface Window {
    FFmpegWASM?: { FFmpeg: new () => FFmpegInstance };
  }
}

let ffmpegClass: (new () => FFmpegInstance) | null | undefined;

function loadFFmpegClass(): Promise<new () => FFmpegInstance> {
  if (ffmpegClass) return Promise.resolve(ffmpegClass);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="/ffmpeg/ffmpeg.js"]');
    if (window.FFmpegWASM?.FFmpeg) {
      ffmpegClass = window.FFmpegWASM.FFmpeg;
      resolve(ffmpegClass);
      return;
    }
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => {
      if (window.FFmpegWASM?.FFmpeg) {
        ffmpegClass = window.FFmpegWASM.FFmpeg;
        resolve(ffmpegClass);
      } else reject(new Error("Video sıkıştırma bileşeni yüklenemedi."));
    }, { once: true });
    script.addEventListener("error", () => reject(new Error("Video sıkıştırma bileşeni indirilemedi.")), { once: true });
    if (!existing) {
      script.src = "/ffmpeg/ffmpeg.js";
      document.head.appendChild(script);
    }
  });
}

async function getFFmpeg() {
  const FFmpeg = await loadFFmpegClass();
  const engine = new FFmpeg();
  await engine.load({
    coreURL: `${CORE_BASE}/ffmpeg-core.js`,
    wasmURL: `${CORE_BASE}/ffmpeg-core.wasm`,
  });
  return engine;
}

function probeDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(0);
    };
    video.src = url;
  });
}

export async function compressVideo(file: File, onProgress?: (percent: number) => void): Promise<File> {
  const engine = await getFFmpeg();
  try {
    const onFfmpegProgress = ({ progress }: { progress?: number }) => {
      if (typeof progress === "number" && Number.isFinite(progress)) onProgress?.(Math.min(99, Math.max(1, Math.round(progress * 100))));
    };
    engine.on("progress", onFfmpegProgress);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const input = `input-${Date.now()}.${/^[a-z0-9]{2,5}$/.test(ext) ? ext : "mp4"}`;
    const output = `output-${Date.now()}.mp4`;
    await engine.writeFile(input, new Uint8Array(await file.arrayBuffer()));
    const duration = await probeDuration(file);
    const audioBits = 96_000;
    const videoKbps = duration > 0
      ? Math.min(4000, Math.max(300, Math.floor(((TARGET_BYTES * 8) / duration - audioBits) / 1000)))
      : 800;
    const code = await engine.exec([
      "-i", input,
      "-vf", "scale='min(1280,iw)':-2",
      "-c:v", "libx264",
      "-preset", "ultrafast",
      "-b:v", `${videoKbps}k`,
      "-maxrate", `${Math.floor(videoKbps * 1.5)}k`,
      "-bufsize", `${videoKbps * 2}k`,
      "-c:a", "aac",
      "-b:a", "96k",
      "-movflags", "+faststart",
      output,
    ]);
    if (code !== 0) throw new Error("Sıkıştırma tamamlanamadı.");
    onProgress?.(100);
    const data = await engine.readFile(output);
    const bytes = typeof data === "string" ? new TextEncoder().encode(data) : data;
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const name = `${file.name.replace(/\.[^.]+$/, "")}-kucuk.mp4`;
    return new File([buffer], name, { type: "video/mp4", lastModified: Date.now() });
  } finally {
    try { engine.off("progress", () => {}); engine.terminate(); } catch { /* ignore */ }
  }
}
