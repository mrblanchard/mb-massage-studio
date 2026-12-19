import type { CSSProperties } from "react";

interface GiftCardArtProps {
  title: string;
  logoUrl?: string;
  accent: string;
}

/** A decorative gift card in the site's accent color, shown above a gift card button. */
export function GiftCardArt({ title, logoUrl, accent }: GiftCardArtProps) {
  const style = {
    "--gc": accent,
    background:
      "linear-gradient(135deg, color-mix(in oklab, var(--gc) 82%, white) 0%, var(--gc) 48%, color-mix(in oklab, var(--gc) 70%, black) 100%)",
  } as CSSProperties;

  return (
    <div
      role="img"
      aria-label={`${title} gift card`}
      className="group relative aspect-[1.586/1] w-full max-w-xs -rotate-2 overflow-hidden rounded-2xl text-[#fdf6ee] shadow-[0_22px_45px_-20px_rgba(60,20,10,0.55)] transition-transform duration-500 ease-out hover:rotate-0 hover:-translate-y-1"
      style={style}
    >
      {/* soft light sweep */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_35%,rgba(255,255,255,0.22)_48%,transparent_62%)] opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
      {/* inner frame */}
      <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-white/30" />

      {logoUrl ? (
        <div className="relative flex h-full flex-col p-4">
          <div className="flex items-center justify-between text-[0.6rem] uppercase tracking-[0.35em] text-white/85">
            <span>Gift Card</span>
            <span aria-hidden>&#10022;</span>
          </div>
          <div className="relative min-h-0 flex-1">
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative, tinted with a CSS filter */}
            <img
              src={logoUrl}
              alt=""
              aria-hidden
              className="absolute inset-0 m-auto h-full w-auto object-contain [filter:brightness(0)_invert(1)_drop-shadow(0_2px_6px_rgba(0,0,0,0.18))]"
            />
          </div>
        </div>
      ) : (
        <div className="relative flex h-full flex-col justify-between p-5 text-left">
          <span className="text-[0.65rem] uppercase tracking-[0.35em] text-white/85">
            Gift Card
          </span>
          <div>
            <span
              className="block text-2xl leading-tight"
              style={{ fontFamily: "var(--font-heading, inherit)" }}
            >
              {title}
            </span>
            <span className="mt-1 block text-[0.65rem] uppercase tracking-[0.3em] text-white/75">
              A gift of calm
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
