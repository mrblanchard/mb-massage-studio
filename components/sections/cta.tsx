import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, CSSProperties } from "react";

import { Button } from "@/components/ui/button";
import type { CtaContent } from "@/lib/sections/schemas/cta";

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/i.test(href);

/** A Link for site paths; a plain anchor (new tab for web links) for everything else. Forwards all props so it works as a Button render target. */
function SmartLink({
  href,
  children,
  ...rest
}: ComponentProps<"a"> & { href: string }) {
  if (isExternal(href)) {
    const newTab = /^https?:/i.test(href);
    return (
      <a
        href={href}
        {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...rest}>
      {children}
    </Link>
  );
}

export function CtaSection({
  content,
  id,
  sectionPadding,
}: {
  content: CtaContent;
  id?: string;
  sectionPadding?: CSSProperties;
}) {
  if (content.layout === "feature") {
    return (
      <FeatureCta content={content} id={id} sectionPadding={sectionPadding} />
    );
  }

  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-heading` : undefined}
      className="border-y bg-muted/40"
    >
      <div
        className="mx-auto max-w-3xl px-4 py-16 text-center"
        style={sectionPadding}
      >
        <h2
          id={id ? `${id}-heading` : undefined}
          className="text-3xl tracking-tight"
        >
          {content.heading}
        </h2>
        {content.body && (
          <p className="mt-4 text-muted-foreground">{content.body}</p>
        )}
        <div className="mt-8">
          <Button
            render={
              <SmartLink href={content.ctaHref}>{content.ctaLabel}</SmartLink>
            }
            nativeButton={false}
          />
        </div>
      </div>
    </section>
  );
}

function FeatureCta({
  content,
  id,
  sectionPadding,
}: {
  content: CtaContent;
  id?: string;
  sectionPadding?: CSSProperties;
}) {
  const headingId = id ? `${id}-heading` : undefined;
  const accent = content.accentColor || "#171717";
  const tiles = content.tiles ?? [];
  const vars = { "--cta-accent": accent } as CSSProperties;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className="relative overflow-hidden bg-[color-mix(in_oklab,var(--cta-accent)_6%,#fbf6ef)]"
      style={vars}
    >
      {content.watermarkUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- decorative watermark
        <img
          src={content.watermarkUrl}
          alt=""
          aria-hidden
          className="pointer-events-none absolute -left-24 top-1/2 h-[130%] w-auto -translate-y-1/2 select-none opacity-[0.08] [mask-image:linear-gradient(to_bottom,black_45%,transparent_72%)]"
        />
      )}
      <div
        className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 md:grid-cols-[1.15fr_1fr] md:gap-16"
        style={sectionPadding}
      >
        <div className="text-center md:text-left">
          {content.eyebrow && (
            <p
              className="text-xs uppercase tracking-[0.35em]"
              style={{ color: "var(--cta-accent)" }}
            >
              {content.eyebrow}
            </p>
          )}
          <h2
            id={headingId}
            className="mt-3 text-4xl leading-[1.05] tracking-tight md:text-5xl"
          >
            {content.heading}
          </h2>
          {content.body && (
            <p className="mx-auto mt-5 max-w-md text-lg leading-relaxed opacity-90 md:mx-0">
              {content.body}
            </p>
          )}
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row md:items-center md:justify-start sm:justify-center">
            <Button
              className="h-12 px-7 text-base shadow-[0_10px_25px_-12px_var(--cta-accent)]"
              render={
                <SmartLink href={content.ctaHref}>
                  {content.ctaLabel}
                  <ArrowRight className="ml-1" />
                </SmartLink>
              }
              nativeButton={false}
            />
            {content.secondaryLabel && content.secondaryHref && (
              <SmartLink
                href={content.secondaryHref}
                className="text-base underline-offset-4 hover:underline"
              >
                {content.secondaryLabel}
              </SmartLink>
            )}
          </div>
        </div>

        {tiles.length > 0 && (
          <ul className="flex flex-col gap-4">
            {tiles.map((tile, index) => (
              <li key={index}>
                <SmartLink
                  href={tile.href || content.ctaHref}
                  className="group flex items-center gap-4 rounded-2xl border border-[color-mix(in_oklab,var(--cta-accent)_18%,transparent)] bg-white/80 p-5 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-[color-mix(in_oklab,var(--cta-accent)_45%,transparent)] hover:shadow-[0_18px_35px_-22px_var(--cta-accent)]"
                >
                  <span
                    aria-hidden
                    className="flex size-11 shrink-0 items-center justify-center rounded-full text-lg text-white"
                    style={{ background: "var(--cta-accent)" }}
                  >
                    &#10022;
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span
                      className="text-xl leading-tight"
                      style={{ fontFamily: "var(--font-heading, inherit)" }}
                    >
                      {tile.title}
                    </span>
                    {tile.detail && (
                      <span
                        className="text-sm opacity-75"
                        style={{ fontFamily: "var(--font-body, inherit)" }}
                      >
                        {tile.detail}
                      </span>
                    )}
                  </span>
                  {tile.price && (
                    <span
                      className="text-2xl"
                      style={{ fontFamily: "var(--font-heading, inherit)" }}
                    >
                      {tile.price}
                    </span>
                  )}
                  <ArrowRight
                    aria-hidden
                    className="size-5 shrink-0 opacity-40 transition-transform duration-300 group-hover:translate-x-1 group-hover:opacity-100"
                  />
                </SmartLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
