const STORAGE_MARKER = "supabase-storage://";

function shouldUseSupabaseStorage() {
  const driver = process.env.UPLOAD_DRIVER ?? (process.env.NODE_ENV === "production" ? "supabase" : "local");
  if (driver !== "local" && driver !== "supabase") {
    throw new Error("UPLOAD_DRIVER must be either local or supabase");
  }
  if (driver === "local" && process.env.NODE_ENV === "production") {
    throw new Error("Local uploads are not supported in production; configure Supabase Storage");
  }
  return driver === "supabase";
}

function storageConfig() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for Supabase Storage");
  }
  return { url: url.replace(/\/+$/, ""), key };
}

function encodedPath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

async function storageRequest(path: string, init: RequestInit) {
  const { url, key } = storageConfig();
  const response = await fetch(`${url}/storage/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      authorization: `Bearer ${key}`,
      ...init.headers,
    },
  });
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`Supabase Storage request failed (${response.status}): ${details}`);
  }
  return { response, url };
}

export async function uploadPublicAsset(fileName: string, contentType: string, buffer: Buffer) {
  if (!shouldUseSupabaseStorage()) return null;

  const bucket = process.env.SUPABASE_STORAGE_BUCKET_BRAND || "brand-assets";
  await storageRequest(`object/${encodeURIComponent(bucket)}/${encodedPath(fileName)}`, {
    method: "POST",
    headers: {
      "content-type": contentType,
      "cache-control": "31536000",
      "x-upsert": "false",
    },
    body: new Uint8Array(buffer),
  });

  const { url } = storageConfig();
  return `${url}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodedPath(fileName)}`;
}

export async function uploadPaymentProof(fileName: string, contentType: string, buffer: Buffer) {
  if (!shouldUseSupabaseStorage()) return null;

  const bucket = process.env.SUPABASE_STORAGE_BUCKET_PROOFS || "payment-proofs";
  await storageRequest(`object/${encodeURIComponent(bucket)}/${encodedPath(fileName)}`, {
    method: "POST",
    headers: {
      "content-type": contentType,
      "cache-control": "no-store",
      "x-upsert": "false",
    },
    body: new Uint8Array(buffer),
  });
  return `${STORAGE_MARKER}${bucket}/${fileName}`;
}

export async function resolvePaymentProofUrl(value: string) {
  if (!value.startsWith(STORAGE_MARKER)) return value;

  const [bucket, ...pathParts] = value.slice(STORAGE_MARKER.length).split("/");
  const path = pathParts.join("/");
  if (!bucket || !path) throw new Error("Invalid Supabase payment proof reference");

  const { response, url } = await storageRequest(
    `object/sign/${encodeURIComponent(bucket)}/${encodedPath(path)}`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ expiresIn: 300 }),
    },
  );
  const result: unknown = await response.json();
  if (!result || typeof result !== "object" || !("signedURL" in result) || typeof result.signedURL !== "string") {
    throw new Error("Supabase Storage did not return a signed payment proof URL");
  }
  const signedUrl = result.signedURL;
  if (/^https?:\/\//i.test(signedUrl)) return signedUrl;
  return new URL(signedUrl.replace(/^\/+/, ""), `${url}/storage/v1/`).toString();
}
