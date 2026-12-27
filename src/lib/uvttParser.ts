type Point = { x: number; y: number };
type RecordValue = Record<string, unknown>;

function object(value: unknown): RecordValue {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Invalid UVTT object");
  }
  return value as RecordValue;
}

function number(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Invalid UVTT number");
  }
  return value;
}

function point(value: unknown): Point {
  const p = object(value);
  return { x: number(p.x), y: number(p.y) };
}

function array(value: unknown): unknown[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new Error("Invalid UVTT array");
  return value;
}

export function parseUvtt(text: string) {
  if (text.length > 50 * 1024 * 1024) throw new Error("UVTT file too large");
  const data = object(JSON.parse(text));
  const resolution = object(data.resolution);
  const origin = point(resolution.map_origin);
  const size = point(resolution.map_size);
  const pixelsPerGrid = number(resolution.pixels_per_grid);
  if (size.x <= 0 || size.y <= 0 || pixelsPerGrid <= 0) {
    throw new Error("Invalid UVTT resolution");
  }
  if (typeof data.image !== "string" || !data.image || !/^[A-Za-z0-9+/]+={0,2}$/.test(data.image)) {
    throw new Error("Invalid UVTT image");
  }
  const walls = array(data.line_of_sight).map((line) => {
    const points = array(line).map(point);
    if (points.length < 2) throw new Error("Invalid UVTT wall");
    return points;
  });
  const portals = array(data.portals).map((value) => {
    const portal = object(value);
    const bounds = array(portal.bounds).map(point);
    if (bounds.length !== 2 || typeof portal.closed !== "boolean") {
      throw new Error("Invalid UVTT portal");
    }
    return { position: point(portal.position), bounds, closed: portal.closed };
  });
  const lights = array(data.lights).map((value) => {
    const light = object(value);
    const range = number(light.range);
    const intensity = number(light.intensity);
    if (range < 0 || intensity < 0 || typeof light.color !== "string") {
      throw new Error("Invalid UVTT light");
    }
    return { position: point(light.position), range, intensity, color: light.color };
  });
  return { origin, size, pixelsPerGrid, image: data.image, walls, portals, lights };
}
