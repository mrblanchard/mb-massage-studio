"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type Control,
  type UseFormSetValue,
} from "react-hook-form";

import { ImageUpload } from "@/components/edit/image-upload";
import { RichTextEditor } from "@/components/edit/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { columnsSchema, type ColumnsContent } from "@/lib/sections/schemas/columns";
import type { SectionEditFormProps } from "@/lib/sections/types";

const MIN_COLUMNS = 2;
const MAX_COLUMNS = 4;

export function ColumnsEditForm({
  content,
  onSave,
  isSaving,
}: SectionEditFormProps<ColumnsContent>) {
  const { control, handleSubmit, setValue } = useForm<ColumnsContent>({
    resolver: zodResolver(columnsSchema),
    defaultValues: {
      heading: content.heading ?? "",
      columns: content.columns.map((column) => ({
        imageUrl: column.imageUrl ?? "",
        content: column.content ?? "",
        giftCardButton: column.giftCardButton,
        venmoButton: column.venmoButton,
        squareButton: column.squareButton,
      })),
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "columns" });

  return (
    <form onSubmit={handleSubmit(onSave)} noValidate className="flex flex-col gap-4">
      <FieldGroup>
        <Controller
          control={control}
          name="heading"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid || undefined}>
              <FieldLabel htmlFor="heading">Heading (optional)</FieldLabel>
              <Input id="heading" {...field} />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        {fields.map((field, index) => (
          <div key={field.id} className="flex flex-col gap-3 rounded-lg border p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Column {index + 1}</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Remove column"
                disabled={fields.length <= MIN_COLUMNS}
                onClick={() => remove(index)}
              >
                <Trash2 />
              </Button>
            </div>
            <Controller
              control={control}
              name={`columns.${index}.imageUrl`}
              render={({ field }) => (
                <Field>
                  <FieldLabel>Image (optional)</FieldLabel>
                  <ImageUpload value={field.value} onChange={field.onChange} />
                </Field>
              )}
            />
            <Controller
              control={control}
              name={`columns.${index}.content`}
              render={({ field }) => (
                <Field>
                  <FieldLabel>Content (optional)</FieldLabel>
                  <RichTextEditor value={field.value ?? ""} onChange={field.onChange} />
                </Field>
              )}
            />
            <GiftCardButtonEditor control={control} setValue={setValue} columnIndex={index} />
            <VenmoButtonEditor control={control} setValue={setValue} columnIndex={index} />
            <SquareButtonEditor control={control} setValue={setValue} columnIndex={index} />
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          disabled={fields.length >= MAX_COLUMNS}
          onClick={() => append({ imageUrl: "", content: "" })}
        >
          <Plus /> Add column
        </Button>
      </FieldGroup>
      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}

function GiftCardButtonEditor({
  control,
  setValue,
  columnIndex,
}: {
  control: Control<ColumnsContent>;
  setValue: UseFormSetValue<ColumnsContent>;
  columnIndex: number;
}) {
  const giftCardButton = useWatch({ control, name: `columns.${columnIndex}.giftCardButton` });
  const showCard = useWatch({ control, name: `columns.${columnIndex}.giftCardButton.showCard` });

  if (!giftCardButton) {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          setValue(`columns.${columnIndex}.giftCardButton`, {
            label: "Buy a Gift Card",
            url: "",
            showCard: true,
            cardTitle: "",
            cardLogoUrl: "",
          })
        }
      >
        <Plus /> Add gift card button
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Gift card button</span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Remove gift card button"
          onClick={() => setValue(`columns.${columnIndex}.giftCardButton`, undefined)}
        >
          <Trash2 />
        </Button>
      </div>
      <Controller
        control={control}
        name={`columns.${columnIndex}.giftCardButton.label`}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel>Button text</FieldLabel>
            <Input placeholder="Buy a Gift Card" {...field} />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Controller
        control={control}
        name={`columns.${columnIndex}.giftCardButton.url`}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel>Gift card page link</FieldLabel>
            <Input placeholder="https://www.bookedandnoted.com/book/your-studio/gift-card" {...field} />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <p className="text-xs text-muted-foreground">
        Opens your online gift card page in a new tab, where customers pick a service or amount
        and pay by card.
      </p>
      <Controller
        control={control}
        name={`columns.${columnIndex}.giftCardButton.showCard`}
        render={({ field }) => (
          <Field orientation="horizontal">
            <Switch
              id={`giftCardShowCard-${columnIndex}`}
              checked={!!field.value}
              onCheckedChange={(checked) => field.onChange(checked)}
            />
            <FieldLabel htmlFor={`giftCardShowCard-${columnIndex}`} className="mb-0">
              Show a gift card picture above the button
            </FieldLabel>
          </Field>
        )}
      />
      {showCard && (
        <>
          <Controller
            control={control}
            name={`columns.${columnIndex}.giftCardButton.cardTitle`}
            render={({ field }) => (
              <Field>
                <FieldLabel>Name on the card</FieldLabel>
                <Input placeholder="Your studio name" {...field} value={field.value ?? ""} />
              </Field>
            )}
          />
          <Controller
            control={control}
            name={`columns.${columnIndex}.giftCardButton.cardLogoUrl`}
            render={({ field }) => (
              <Field>
                <FieldLabel>Logo on the card (optional)</FieldLabel>
                <ImageUpload value={field.value} onChange={field.onChange} />
                <p className="text-xs text-muted-foreground">
                  A logo with a transparent background works best. It is shown in white.
                </p>
              </Field>
            )}
          />
        </>
      )}
    </div>
  );
}

function VenmoButtonEditor({
  control,
  setValue,
  columnIndex,
}: {
  control: Control<ColumnsContent>;
  setValue: UseFormSetValue<ColumnsContent>;
  columnIndex: number;
}) {
  const venmoButton = useWatch({ control, name: `columns.${columnIndex}.venmoButton` });

  if (!venmoButton) {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => setValue(`columns.${columnIndex}.venmoButton`, { handle: "" })}
      >
        <Plus /> Add Venmo button
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Venmo button</span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Remove Venmo button"
          onClick={() => setValue(`columns.${columnIndex}.venmoButton`, undefined)}
        >
          <Trash2 />
        </Button>
      </div>
      <Controller
        control={control}
        name={`columns.${columnIndex}.venmoButton.handle`}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel>Venmo username</FieldLabel>
            <Input placeholder="e.g. Melissa-Blanchard-25" {...field} />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <p className="text-xs text-muted-foreground">
        Customers are sent to your Venmo profile to complete payment and enter the amount
        themselves. A matching QR code is generated automatically.
      </p>
    </div>
  );
}

function SquareButtonEditor({
  control,
  setValue,
  columnIndex,
}: {
  control: Control<ColumnsContent>;
  setValue: UseFormSetValue<ColumnsContent>;
  columnIndex: number;
}) {
  const squareButton = useWatch({ control, name: `columns.${columnIndex}.squareButton` });

  if (!squareButton) {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => setValue(`columns.${columnIndex}.squareButton`, { checkoutUrl: "" })}
      >
        <Plus /> Add Square button
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-dashed p-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Square button</span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Remove Square button"
          onClick={() => setValue(`columns.${columnIndex}.squareButton`, undefined)}
        >
          <Trash2 />
        </Button>
      </div>
      <Controller
        control={control}
        name={`columns.${columnIndex}.squareButton.checkoutUrl`}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel>Square checkout link</FieldLabel>
            <Input placeholder="https://square.link/u/..." {...field} />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <p className="text-xs text-muted-foreground">
        Create this link from your Square Dashboard (Online Checkout &rarr; Checkout Links). A
        matching QR code is generated automatically.
      </p>
    </div>
  );
}
