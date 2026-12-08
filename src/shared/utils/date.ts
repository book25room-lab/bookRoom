export function timeAgo(
  isoString: string,
  locales: Intl.LocalesArgument = "en",
) {
  const rtf = new Intl.RelativeTimeFormat(locales, { numeric: "auto" });
  const diff = (new Date(isoString).getTime() - Date.now()) / 1000;

  if (Math.abs(diff) < 60) return rtf.format(Math.round(diff), "second");
  if (Math.abs(diff) < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (Math.abs(diff) < 86400)
    return rtf.format(Math.round(diff / 3600), "hour");
  return rtf.format(Math.round(diff / 86400), "day");
}
