import Script from "next/script";
import { adsenseClientId } from "@/lib/ads";

export function GoogleAdSenseScript() {
  if (!adsenseClientId) return null;

  return (
    <Script
      id="google-adsense"
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
