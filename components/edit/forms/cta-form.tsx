"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";

import { ImageUpload } from "@/components/edit/image-upload";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ctaSchema, type CtaContent } from "@/lib/sections/schemas/cta";
import type { SectionEditFormProps } from "@/lib/sections/types";

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

const MAX_TILES = 4;

export function CtaEditForm({
  content,
  onSave,
  isSaving,
}: SectionEditFormProps<CtaContent>) {
  const { control, handleSubmit } = useForm<CtaContent>({
    resolver: zodResolver(ctaSchema),
    defaultValues: {
      heading: content.heading,
      body: content.body ?? "",
      ctaLabel: content.ctaLabel,
      ctaHref: content.ctaHref,
      layout: content.layout ?? "simple",
      eyebrow: content.eyebrow ?? "",
      secondaryLabel: content.secondaryLabel ?? "",
      secondaryHref: content.secondaryHref ?? "",
      tiles: content.tiles ?? [],
      watermarkUrl: content.watermarkUrl ?? "",
    },
  });

  const layout = useWatch({ control, name: "layout" });
  const { fields, append, remove } = useFieldArray({ control, name: "tiles" });

  const text = (
    name: "eyebrow" | "secondaryLabel" | "secondaryHref",
    label: string,
    placeholder?: string,
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Input
            id={name}
            placeholder={placeholder}
            {...field}
            value={field.value ?? ""}
          />
        </Field>
      )}
    />
  );

  return (
    <form
      onSubmit={handleSubmit(onSave)}
      noValidate
      className="flex flex-col gap-4"
    >
      <FieldGroup>
        <Controller
          control={control}
          name="layout"
          render={({ field }) => (
            <Field>
              <FieldLabel htmlFor="layout">Layout</FieldLabel>
              <select
                id="layout"
                className={selectClass}
                {...field}
                value={field.value ?? "simple"}
              >
                <option value="simple">
                  Simple (centered heading and button)
                </option>
                <option value="feature">
                  Feature (heading beside clickable tiles)
                </option>
              </select>
            </Field>
          )}
        />
        {layout === "feature" &&
          text(
            "eyebrow",
            "Small label above the heading (optional)",
            "Book your visit",
          )}
        <Controller
          control={control}
          name="heading"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="heading">Heading</FieldLabel>
              <Input
                id="heading"
                aria-invalid={fieldState.invalid}
                {...field}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          control={control}
          name="body"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="body">Body</FieldLabel>
              <Textarea id="body" rows={3} {...field} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <Controller
            control={control}
            name="ctaLabel"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="ctaLabel">Button label</FieldLabel>
                <Input
                  id="ctaLabel"
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            control={control}
            name="ctaHref"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid || undefined}>
                <FieldLabel htmlFor="ctaHref">Button link</FieldLabel>
                <Input
                  id="ctaHref"
                  placeholder="/contact"
                  aria-invalid={fieldState.invalid}
                  {...field}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>

        {layout === "feature" && (
          <>
            <div className="grid grid-cols-2 gap-4">
              {text(
                "secondaryLabel",
                "Second link text (optional)",
                "or call 555-123-4567",
              )}
              {text("secondaryHref", "Second link", "tel:5551234567")}
            </div>

            <div className="flex flex-col gap-3">
              <FieldLabel>Tiles (optional, up to {MAX_TILES})</FieldLabel>
              {fields.map((tile, index) => (
                <div
                  key={tile.id}
                  className="flex flex-col gap-2 rounded-lg border border-dashed p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Tile {index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Remove tile"
                      onClick={() => remove(index)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Controller
                      control={control}
                      name={`tiles.${index}.title`}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid || undefined}>
                          <FieldLabel>Title</FieldLabel>
                          <Input placeholder="1 Hour Massage" {...field} />
                          <FieldError errors={[fieldState.error]} />
                        </Field>
                      )}
                    />
                    <Controller
                      control={control}
                      name={`tiles.${index}.price`}
                      render={({ field }) => (
                        <Field>
                          <FieldLabel>Price (optional)</FieldLabel>
                          <Input
                            placeholder="$95"
                            {...field}
                            value={field.value ?? ""}
                          />
                        </Field>
                      )}
                    />
                  </div>
                  <Controller
                    control={control}
                    name={`tiles.${index}.detail`}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel>Short description (optional)</FieldLabel>
                        <Input
                          placeholder="60 minutes"
                          {...field}
                          value={field.value ?? ""}
                        />
                      </Field>
                    )}
                  />
                  <Controller
                    control={control}
                    name={`tiles.${index}.href`}
                    render={({ field }) => (
                      <Field>
                        <FieldLabel>
                          Link (optional, defaults to the button link)
                        </FieldLabel>
                        <Input {...field} value={field.value ?? ""} />
                      </Field>
                    )}
                  />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                disabled={fields.length >= MAX_TILES}
                onClick={() =>
                  append({ title: "", detail: "", price: "", href: "" })
                }
              >
                <Plus /> Add tile
              </Button>
            </div>

            <Controller
              control={control}
              name="watermarkUrl"
              render={({ field }) => (
                <Field>
                  <FieldLabel>Faint background image (optional)</FieldLabel>
                  <ImageUpload value={field.value} onChange={field.onChange} />
                  <p className="text-xs text-muted-foreground">
                    A logo with a transparent background works best.
                  </p>
                </Field>
              )}
            />
          </>
        )}
      </FieldGroup>
      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}
