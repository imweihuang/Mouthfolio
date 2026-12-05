export function desktopPreviewEnabled() {
  return process.env.NODE_ENV === "development" && process.env.MOUTHFOLIO_DESKTOP_PREVIEW === "1";
}
