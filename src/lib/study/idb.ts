import type { PersistedStudy } from "@/lib/study/types";
import {
  migratePersistedStudy,
  normalizePersistedStudy,
} from "@/lib/study/persistence-schema";

const DB_NAME = "kashkool";
const STORE = "kv";
const BLOBS = "blobs";
const KEY = "root";

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
      if (!db.objectStoreNames.contains(BLOBS)) db.createObjectStore(BLOBS);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("تعذر فتح الحفظ"));
  });
}

export async function loadStudy(): Promise<PersistedStudy | null> {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(KEY);
      req.onsuccess = () => {
        const raw = req.result as unknown;
        resolve(raw === undefined ? null : migratePersistedStudy(raw));
      };
      req.onerror = () => reject(req.error ?? new Error("تعذر قراءة الحفظ"));
    });
  } finally {
    db.close();
  }
}

export async function saveStudy(data: PersistedStudy): Promise<void> {
  const safeData = normalizePersistedStudy(data);
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(safeData, KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("تعذر الحفظ"));
    });
  } finally {
    db.close();
  }
}

export async function putBlob(id: string, blob: Blob): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(BLOBS, "readwrite");
      tx.objectStore(BLOBS).put(blob, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("تعذر حفظ الملف"));
    });
  } finally {
    db.close();
  }
}

export async function getBlob(id: string): Promise<Blob | null> {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(BLOBS, "readonly");
      const req = tx.objectStore(BLOBS).get(id);
      req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
      req.onerror = () => reject(req.error ?? new Error("تعذر قراءة الملف"));
    });
  } finally {
    db.close();
  }
}

export async function deleteBlob(id: string): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(BLOBS, "readwrite");
      tx.objectStore(BLOBS).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("تعذر مسح الملف"));
    });
  } finally {
    db.close();
  }
}
