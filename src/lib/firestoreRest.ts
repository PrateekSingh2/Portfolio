import { getFirebaseProjectId } from "./adminAuth";

type FirestoreValue =
  | { nullValue: null }
  | { booleanValue: boolean }
  | { integerValue: string }
  | { doubleValue: number }
  | { stringValue: string }
  | { arrayValue: { values?: FirestoreValue[] } }
  | { mapValue: { fields?: Record<string, FirestoreValue> } };

interface FirestoreDocument {
  name?: string;
  fields?: Record<string, FirestoreValue>;
  createTime?: string;
  updateTime?: string;
}

function getFirestoreBaseUrl(): string | null {
  const projectId = getFirebaseProjectId();
  if (!projectId) return null;
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId,
  )}/databases/(default)/documents`;
}

export function toFirestoreValue(val: unknown): FirestoreValue {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === "boolean") {
    return { booleanValue: val };
  }
  if (typeof val === "number") {
    if (Number.isInteger(val)) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (typeof val === "string") {
    return { stringValue: val };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof val === "object") {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export function fromFirestoreValue(val: FirestoreValue | undefined): unknown {
  if (!val) return undefined;
  if ("nullValue" in val) return null;
  if ("booleanValue" in val) return val.booleanValue;
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return val.doubleValue;
  if ("stringValue" in val) return val.stringValue;
  if ("arrayValue" in val) {
    return (val.arrayValue.values || []).map((v) => fromFirestoreValue(v));
  }
  if ("mapValue" in val) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

export function fromFirestoreDocument<T = Record<string, unknown>>(
  doc: FirestoreDocument,
): (T & { _docId: string }) | null {
  if (!doc?.fields) return null;
  const obj: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(doc.fields)) {
    obj[k] = fromFirestoreValue(v);
  }
  const _docId = doc.name ? doc.name.split("/").pop() || "" : "";
  return { ...(obj as T), _docId };
}

export function toFirestoreFields(
  data: Record<string, unknown>,
): Record<string, FirestoreValue> {
  const fields: Record<string, FirestoreValue> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  return fields;
}

export async function firestoreGetDoc<T>(
  collection: string,
  docId: string,
  options?: { tags?: string[]; revalidate?: number | false; idToken?: string },
): Promise<T | null> {
  const base = getFirestoreBaseUrl();
  if (!base) return null;

  try {
    const headers: HeadersInit = {};
    if (options?.idToken) {
      headers.Authorization = `Bearer ${options.idToken}`;
    }

    const fetchOpts: RequestInit & {
      next?: { tags?: string[]; revalidate?: number | false };
    } = {
      headers,
      signal: AbortSignal.timeout(6000),
    };

    if (options?.idToken) {
      fetchOpts.cache = "no-store";
    } else if (options?.tags || options?.revalidate !== undefined) {
      fetchOpts.next = {
        tags: options.tags,
        revalidate: options.revalidate ?? 60,
      };
    }

    const res = await fetch(
      `${base}/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}`,
      fetchOpts,
    );

    if (res.status === 404 || !res.ok) return null;
    const json = (await res.json()) as FirestoreDocument;
    return fromFirestoreDocument<T>(json);
  } catch (err) {
    console.error(`Firestore GET ${collection}/${docId} error:`, err);
    return null;
  }
}

export async function firestoreListDocs<T>(
  collection: string,
  options?: { tags?: string[]; revalidate?: number | false; idToken?: string },
): Promise<Array<T & { _docId: string }>> {
  const base = getFirestoreBaseUrl();
  if (!base) return [];

  try {
    const headers: HeadersInit = {};
    if (options?.idToken) {
      headers.Authorization = `Bearer ${options.idToken}`;
    }

    const fetchOpts: RequestInit & {
      next?: { tags?: string[]; revalidate?: number | false };
    } = {
      headers,
      signal: AbortSignal.timeout(6000),
    };

    if (options?.idToken) {
      fetchOpts.cache = "no-store";
    } else if (options?.tags || options?.revalidate !== undefined) {
      fetchOpts.next = {
        tags: options.tags,
        revalidate: options.revalidate ?? 60,
      };
    }

    const res = await fetch(
      `${base}/${encodeURIComponent(collection)}?pageSize=200`,
      fetchOpts,
    );

    if (!res.ok) return [];
    const json = (await res.json()) as { documents?: FirestoreDocument[] };
    return (json.documents || [])
      .map((d) => fromFirestoreDocument<T>(d))
      .filter((d): d is T & { _docId: string } => d !== null);
  } catch (err) {
    console.error(`Firestore LIST ${collection} error:`, err);
    return [];
  }
}

export async function firestoreSetDoc(
  collection: string,
  docId: string,
  data: Record<string, unknown>,
  idToken: string,
): Promise<{ ok: boolean; error?: string }> {
  const base = getFirestoreBaseUrl();
  if (!base) {
    return { ok: false, error: "Firebase Project ID is not configured." };
  }

  try {
    const res = await fetch(
      `${base}/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          fields: toFirestoreFields(data),
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      },
    );

    if (!res.ok) {
      const text = await res.text();
      return {
        ok: false,
        error: `Firestore write failed (${res.status}): ${text}`,
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Firestore write failed",
    };
  }
}

export async function firestoreDeleteDoc(
  collection: string,
  docId: string,
  idToken: string,
): Promise<{ ok: boolean; error?: string }> {
  const base = getFirestoreBaseUrl();
  if (!base) {
    return { ok: false, error: "Firebase Project ID is not configured." };
  }

  try {
    const res = await fetch(
      `${base}/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      },
    );

    if (!res.ok && res.status !== 404) {
      const text = await res.text();
      return {
        ok: false,
        error: `Firestore delete failed (${res.status}): ${text}`,
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Firestore delete failed",
    };
  }
}
