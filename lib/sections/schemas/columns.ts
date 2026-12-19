import { z } from "zod";

export const giftCardButtonSchema = z.object({
  label: z.string().min(1, "Button text is required"),
  url: z.string().min(1, "Gift card link is required").url("Enter a valid URL"),
  // Optional decorative card shown above the button.
  showCard: z.boolean().optional(),
  cardTitle: z.string().optional(),
  cardLogoUrl: z.string().optional(),
});

export const venmoButtonSchema = z.object({
  handle: z.string().min(1, "Venmo username is required"),
});

export const squareButtonSchema = z.object({
  checkoutUrl: z.string().min(1, "Checkout link is required").url("Enter a valid URL"),
});

export const columnSchema = z.object({
  imageUrl: z.string().optional(),
  content: z.string().optional(),
  giftCardButton: giftCardButtonSchema.optional(),
  venmoButton: venmoButtonSchema.optional(),
  squareButton: squareButtonSchema.optional(),
  // Server-derived at render time (see resolvePageSections) — not user-editable.
  venmoQr: z.string().nullable().optional(),
  squareQr: z.string().nullable().optional(),
  accentColor: z.string().nullable().optional(),
});

export type GiftCardButton = z.infer<typeof giftCardButtonSchema>;
export type VenmoButton = z.infer<typeof venmoButtonSchema>;
export type SquareButton = z.infer<typeof squareButtonSchema>;

export const columnsSchema = z.object({
  heading: z.string().optional(),
  columns: z.array(columnSchema).min(2).max(4),
});

export type Column = z.infer<typeof columnSchema>;
export type ColumnsContent = z.infer<typeof columnsSchema>;

export const columnsDefaultContent: ColumnsContent = {
  heading: "",
  columns: [
    { content: "<p>Column content goes here.</p>" },
    { content: "<p>Column content goes here.</p>" },
  ],
};
