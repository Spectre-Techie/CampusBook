import QRCode from "qrcode";

export function getPassReferenceCode(bookingId: string): string {
  return `REQ-${bookingId.slice(0, 6).toUpperCase()}`;
}

export function getVerificationUrl(bookingId: string, origin?: string): string {
  const base = (
    origin ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000"
  ).replace(/\/+$/, "");
  return `${base}/verify/${bookingId}`;
}

export async function generatePassQrDataUrl(
  verificationUrl: string
): Promise<string> {
  return QRCode.toDataURL(verificationUrl, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 240,
    color: {
      dark: "#0F172A",
      light: "#FFFFFF",
    },
  });
}
