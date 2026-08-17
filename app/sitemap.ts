import type { MetadataRoute } from "next";

const routes = [
  "/",
  "/receipt-to-spreadsheet",
  "/scan-receipts-to-google-sheets",
  "/receipt-to-csv",
  "/receipt-to-excel",
  "/scan-receipts-to-excel",
  "/receipt-ocr-online",
  "/receipt-scanner-for-taxes",
  "/receipt-scanner-for-small-business",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return routes.map((route) => ({
    url: new URL(route, siteUrl).toString(),
    lastModified: new Date(),
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : 0.8,
  }));
}

function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL || "http://127.0.0.1:3000";
}
