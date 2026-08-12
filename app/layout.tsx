import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReceiptFlow | Receipt to Spreadsheet",
  description:
    "Upload receipts, invoices, or screenshots and export a clean CSV, Excel file, or Google Sheet.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
