'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

// Turns a UPI link into a QR image the payer can scan with any UPI app.
export default function UpiQr({ link }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    QRCode.toDataURL(link, { width: 220, margin: 1 }).then(setSrc).catch(() => setSrc(''));
  }, [link]);
  if (!src) return null;
  return <img src={src} width="220" height="220" alt="UPI QR code for this payment" className="qr" />;
}
