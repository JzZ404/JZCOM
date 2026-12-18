// Which routes use the wider content column (max-w-page-wide, 80rem) instead
// of the default max-w-6xl (72rem). Nav and Footer read this so their edges
// stay lined up with the page content on both kinds of page.
const WIDE_PAGE_PATHS = ["/", "/work", "/archive"];

export function pageContainerClass(pathname: string | null): string {
  return pathname && WIDE_PAGE_PATHS.includes(pathname) ? "max-w-page-wide" : "max-w-6xl";
}
