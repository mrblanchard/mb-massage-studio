import { z } from "zod";

export const ctaTileSchema = z.object({
  title: z.string().min(1, "Title is required"),
  detail: z.string().optional(),
  price: z.string().optional(),
  href: z.string().optional(),
});

export const ctaSchema = z.object({
  heading: z.string().min(1, "Heading is required"),
  body: z.string().optional(),
  ctaLabel: z.string().min(1, "Button label is required"),
  ctaHref: z.string().min(1, "Button link is required"),
  // "feature" is a warmer, two-column layout with an eyebrow, tiles and a watermark.
  layout: z.enum(["simple", "feature"]).optional(),
  eyebrow: z.string().optional(),
  secondaryLabel: z.string().optional(),
  secondaryHref: z.string().optional(),
  tiles: z.array(ctaTileSchema).max(4).optional(),
  watermarkUrl: z.string().optional(),
  // Server-derived at render time (see resolvePageSections), not user-editable.
  accentColor: z.string().nullable().optional(),
});

export type CtaTile = z.infer<typeof ctaTileSchema>;
export type CtaContent = z.infer<typeof ctaSchema>;

export const ctaDefaultContent: CtaContent = {
  heading: "Ready to get started?",
  body: "Reach out today and let's talk about how we can help.",
  ctaLabel: "Contact Us",
  ctaHref: "/contact",
};
