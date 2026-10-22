export type ZoomPoint = { x: number; y: number };
export type ZoomSize = { width: number; height: number };
export type ImageZoom = ZoomPoint & { scale: number };

export const INITIAL_IMAGE_ZOOM: ImageZoom = { scale: 1, x: 0, y: 0 };
export const MAX_IMAGE_ZOOM = 3;

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

export function constrainImageZoom(zoom: ImageZoom, size: ZoomSize): ImageZoom {
  const scale = Math.max(1, Math.min(MAX_IMAGE_ZOOM, zoom.scale));
  if (scale === 1) return INITIAL_IMAGE_ZOOM;
  return {
    scale,
    x: clamp(zoom.x, Math.max(0, size.width * (scale - 1) / 2)),
    y: clamp(zoom.y, Math.max(0, size.height * (scale - 1) / 2)),
  };
}

// Pontos relativos ao centro da área: mantém o detalhe sob os dedos durante a pinça.
export function pinchImageZoom(
  zoom: ImageZoom, previous: readonly [ZoomPoint, ZoomPoint],
  current: readonly [ZoomPoint, ZoomPoint], size: ZoomSize,
): ImageZoom {
  const distance = (points: readonly [ZoomPoint, ZoomPoint]) =>
    Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
  const oldDistance = distance(previous);
  if (oldDistance < 1) return zoom;
  const scale = Math.max(1, Math.min(MAX_IMAGE_ZOOM, zoom.scale * distance(current) / oldDistance));
  const ratio = scale / zoom.scale;
  const middle = (points: readonly [ZoomPoint, ZoomPoint]): ZoomPoint => ({
    x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2,
  });
  const before = middle(previous);
  const after = middle(current);
  return constrainImageZoom({
    scale, x: after.x - (before.x - zoom.x) * ratio, y: after.y - (before.y - zoom.y) * ratio,
  }, size);
}

export function panImageZoom(zoom: ImageZoom, delta: ZoomPoint, size: ZoomSize): ImageZoom {
  return constrainImageZoom({ ...zoom, x: zoom.x + delta.x, y: zoom.y + delta.y }, size);
}
