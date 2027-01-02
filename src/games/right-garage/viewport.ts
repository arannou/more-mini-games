import { WORLD_HEIGHT, WORLD_WIDTH } from './network';

/** How the world is placed on a screen area: as large as possible, and centred. */
export interface Viewport {
  readonly zoom: number;
  /** World coordinates of the top left corner of the area. */
  readonly left: number;
  readonly top: number;
}

export function fitWorld(width: number, height: number): Viewport {
  const zoom = Math.max(0.001, Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT));
  return { zoom, left: (WORLD_WIDTH - width / zoom) / 2, top: (WORLD_HEIGHT - height / zoom) / 2 };
}

/**
 * World coordinates of a point of the page inside the play area.
 * @param turned Whether the play area is shown turned a quarter turn clockwise.
 */
export function pageToWorld(
  point: { readonly clientX: number; readonly clientY: number },
  area: Pick<DOMRect, 'left' | 'top' | 'right' | 'width' | 'height'>,
  turned: boolean,
): { x: number; y: number } {
  const [x, y] = turned
    ? [point.clientY - area.top, area.right - point.clientX]
    : [point.clientX - area.left, point.clientY - area.top];
  const view = turned ? fitWorld(area.height, area.width) : fitWorld(area.width, area.height);
  return { x: view.left + x / view.zoom, y: view.top + y / view.zoom };
}
