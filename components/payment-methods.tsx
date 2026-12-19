import Image from "next/image";

import { Button } from "@/components/ui/button";
import type { GiftCardButton, SquareButton, VenmoButton } from "@/lib/sections/schemas/columns";

interface PaymentMethodsProps {
  giftCardButton?: GiftCardButton;
  venmoButton?: VenmoButton;
  squareButton?: SquareButton;
  venmoQr: string | null;
  squareQr: string | null;
}

function QrImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-lg border">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-contain"
        sizes="(min-width: 640px) 20rem, 60vw"
        unoptimized
      />
    </div>
  );
}

export function PaymentMethods({
  giftCardButton,
  venmoButton,
  squareButton,
  venmoQr,
  squareQr,
}: PaymentMethodsProps) {
  if (!giftCardButton && !venmoButton && !squareButton) {
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      {giftCardButton && (
        <Button
          className="h-10 w-full max-w-xs text-base"
          nativeButton={false}
          render={
            <a href={giftCardButton.url} target="_blank" rel="noopener noreferrer">
              {giftCardButton.label}
            </a>
          }
        />
      )}

      {giftCardButton && (venmoButton || squareButton) && (
        <div className="h-px w-full max-w-xs bg-border" />
      )}

      {venmoButton && (
        <div className="flex flex-col gap-3">
          <Button
            className="h-10 w-full max-w-xs text-base"
            nativeButton={false}
            render={
              <a
                href={`https://venmo.com/u/${venmoButton.handle}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Pay with Venmo
              </a>
            }
          />
          {venmoQr && <QrImage src={venmoQr} alt="Scan to pay with Venmo" />}
        </div>
      )}

      {venmoButton && squareButton && <div className="h-px w-full max-w-xs bg-border" />}

      {squareButton && (
        <div className="flex flex-col gap-3">
          <Button
            className="h-10 w-full max-w-xs text-base"
            nativeButton={false}
            render={
              <a href={squareButton.checkoutUrl} target="_blank" rel="noopener noreferrer">
                Pay with Square
              </a>
            }
          />
          {squareQr && <QrImage src={squareQr} alt="Scan to pay with Square" />}
        </div>
      )}
    </div>
  );
}
