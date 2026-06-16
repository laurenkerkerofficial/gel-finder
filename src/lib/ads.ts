export const adsenseClientId =
  process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_ID?.trim() ?? "";

export const adsenseSlots = {
  sidebarTop: process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_TOP?.trim() ?? "",
  sidebarBottom:
    process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_BOTTOM?.trim() ?? "",
} as const;

export function isAdsenseConfigured(): boolean {
  return Boolean(
    adsenseClientId &&
      adsenseSlots.sidebarTop &&
      adsenseSlots.sidebarBottom,
  );
}
