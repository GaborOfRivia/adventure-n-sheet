import type { FloorAsset,FloorBook } from "./battlemapFloors";
export type StoredMap = FloorAsset & {book?:FloorBook};
const databaseName = "ans-vtt-local";
const storeName = "maps";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(storeName)) request.result.createObjectStore(storeName);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("A térképtár megnyitása blokkolva van."));
  });
}
export async function readLocalMap(campaignId?: string): Promise<StoredMap | undefined> {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, "readonly");
      const request = tx.objectStore(storeName).get(campaignId ? "campaign:"+campaignId : "current");
      request.onsuccess = () => resolve(request.result as StoredMap | undefined);
      request.onerror = () => reject(request.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}
export async function saveLocalMap(map: StoredMap, campaignId?: string): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).put(map, campaignId ? "campaign:"+campaignId : "current");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
}
