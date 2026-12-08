// The owner picks which part of the cover photo must stay visible when phones crop it.
// Stored on the invitation as `heroFocalPoint: "x% y%"` and applied as CSS object-position.

const FOCAL_POINT_PATTERN = /^\d{1,3}(\.\d+)?% \d{1,3}(\.\d+)?%$/;

export function getFocalPoint(data: { heroFocalPoint?: unknown } | null | undefined): string | undefined {
  const value = data?.heroFocalPoint;
  return typeof value === "string" && FOCAL_POINT_PATTERN.test(value) ? value : undefined;
}

export function toFocalPoint(x: number, y: number): string {
  const clamp = (n: number) => Math.round(Math.min(100, Math.max(0, n)));
  return `${clamp(x)}% ${clamp(y)}%`;
}
