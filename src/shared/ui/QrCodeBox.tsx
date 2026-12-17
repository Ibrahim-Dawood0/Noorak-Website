"use client";

import { QRCodeSVG } from "qrcode.react";

export function QrCodeBox({
  value,
  size = 150,
  label = "QR code to download Noorak APK",
}: {
  value: string;
  size?: number;
  label?: string;
}) {
  return (
    <QRCodeSVG
      value={value}
      size={size}
      level="M"
      title={label}
      aria-label={label}
    />
  );
}
