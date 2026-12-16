const clean = (text: string) => text.replace(/\*\*/g, "").replace(/^#+\s*/gm, "").trim();

const BULLET = /^[-•*▪▸]\s+/;
const NUMBERED = /^\d{1,2}[.)]\s+/;
const QUOTE = /^[“"«].*[”"»]$/;

function isHeading(block: string): boolean {
  const text = clean(block);
  return !text.includes("\n") && text.length <= 90 && text.split(/\s+/).length <= 12 && !/[.!?:;,]$/.test(text);
}

const headingIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
    <path d="M12 2v4m0 12v4M2 12h4m12 0h4" />
    <circle cx="12" cy="12" r="4" />
  </svg>
);
const checkIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5">
    <path d="m5 13 4 4L19 7" />
  </svg>
);
const quoteIcon = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
    <path d="M10 7H6a3 3 0 0 0-3 3v7h7v-7H7a2 2 0 0 1 2-2h1V7Zm11 0h-4a3 3 0 0 0-3 3v7h7v-7h-3a2 2 0 0 1 2-2h1V7Z" />
  </svg>
);

export default function ArticleBody({ content, image, imageAlt }: { content: string; image?: string; imageAlt?: string }) {
  const blocks = content.split(/\n{2,}/).map((block) => block.trim()).filter(Boolean);
  const imageAt = Math.max(1, Math.floor(blocks.length * 0.4));

  const imageCard = image ? (
    <figure key="inline-image" className="float-none my-6 w-full sm:float-right sm:my-1 sm:ml-6 sm:mb-5 sm:w-64 sm:max-w-[45%]">
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 shadow-sm">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={imageAlt || ""} loading="lazy" className="w-full object-cover" />
      </div>
      {imageAlt && <figcaption className="mt-2 text-[11px] text-zinc-400">{imageAlt}</figcaption>}
    </figure>
  ) : null;

  const rendered: React.ReactNode[] = [];
  blocks.forEach((block, index) => {
    if (index === imageAt && imageCard) rendered.push(imageCard);
    const text = clean(block);
    if (!text) return;

    if (isHeading(text)) {
      rendered.push(
        <h2 key={index} className="mt-10 mb-4 flex items-center gap-2.5 text-lg font-bold tracking-tight text-zinc-900 first:mt-0">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-950 text-white">{headingIcon}</span>
          {text}
        </h2>
      );
      return;
    }

    const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
    const bulletLines = lines.filter((line) => BULLET.test(line) || NUMBERED.test(line));
    if (bulletLines.length > 0 && bulletLines.length >= lines.length - 1) {
      const intro = lines.filter((line) => !BULLET.test(line) && !NUMBERED.test(line));
      rendered.push(
        <div key={index} className="my-5">
          {intro.length > 0 && <p className="mb-3 text-zinc-600 leading-relaxed">{intro.join(" ")}</p>}
          <ul className="space-y-2.5">
            {bulletLines.map((line, li) => (
              <li key={li} className="flex items-start gap-3">
                <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white">
                  {NUMBERED.test(line) ? <span className="text-[10px] font-bold">{li + 1}</span> : checkIcon}
                </span>
                <span className="text-zinc-600 leading-relaxed">{line.replace(BULLET, "").replace(NUMBERED, "")}</span>
              </li>
            ))}
          </ul>
        </div>
      );
      return;
    }

    if (QUOTE.test(text)) {
      rendered.push(
        <blockquote key={index} className="my-6 flex gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
          <span className="shrink-0 text-blue-500">{quoteIcon}</span>
          <p className="text-zinc-700 italic leading-relaxed">{text.replace(/^[“"«]|[”"»]$/g, "")}</p>
        </blockquote>
      );
      return;
    }

    rendered.push(
      <p key={index} className={`my-5 text-zinc-600 leading-relaxed ${index === 0 ? "text-lg text-zinc-700 first-letter:float-left first-letter:mr-3 first-letter:text-6xl first-letter:font-bold first-letter:leading-[0.8] first-letter:text-zinc-950" : ""}`}>
        {lines.join(" ")}
      </p>
    );
  });
  if (imageCard && blocks.length <= imageAt) rendered.push(imageCard);

  return <div className="flow-root text-[15px] sm:text-base">{rendered}</div>;
}
