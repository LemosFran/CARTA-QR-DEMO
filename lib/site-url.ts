export function getSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
  const isVercel = process.env.VERCEL === "1" || Boolean(process.env.VERCEL_ENV);
  if (isVercel) {
    const vercelHost = process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_URL;
    if (vercelHost) return `https://${vercelHost}`;
  }

  if (configured && (!isVercel || !/^https?:\/\/localhost(?::\d+)?$/i.test(configured))) return configured;
  return isVercel ? "https://carta-qr-demo-nine.vercel.app" : "http://localhost:3000";
}
