const prefix = "owlbearsheet/portrait/";
const limit = 160000;

export function isPortrait(value: unknown): value is string {
  return typeof value === "string" && value.length <= limit &&
    /^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(value);
}

export function readPortrait(id?: string) {
  if (!id || !/^[a-f0-9-]{36}$/.test(id)) return undefined;
  try {
    const data = localStorage.getItem(prefix + id);
    return isPortrait(data) ? data : undefined;
  } catch {
    return undefined;
  }
}

export function storePortrait(data: string) {
  if (!isPortrait(data)) throw new Error("Érvénytelen portré.");
  const id = crypto.randomUUID();
  localStorage.setItem(prefix + id, data);
  return id;
}

export function removePortrait(id?: string) {
  if (id && /^[a-f0-9-]{36}$/.test(id)) localStorage.removeItem(prefix + id);
}

export async function makePortrait(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 12 * 1024 * 1024)
    throw new Error("Legfeljebb 12 MB-os JPG, PNG vagy WebP képet válassz.");
  const bitmap = await createImageBitmap(file);
  try {
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = Math.min(256, side);
    const ctx = canvas.getContext("2d");
    if (!ctx || !side) throw new Error("Nem olvasható kép.");
    ctx.fillStyle = "#141a22";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2,
      side, side, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.86);
  } finally {
    bitmap.close();
  }
}
