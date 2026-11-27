/**
 * Save a generated file. Uses the host's "downloads" capability when running as a
 * published Claude artifact, otherwise a normal <a download> click.
 */
type DownloadsApi = { save(o: { filename: string; data: Blob | string | Uint8Array }): Promise<unknown> };
type Host = { use?: (name: string) => Promise<unknown> };

let apiPromise: Promise<DownloadsApi | null> | null = null;
function hostDownloads(): Promise<DownloadsApi | null> {
  if (!apiPromise) {
    const host = (window as unknown as { claude?: Host }).claude;
    apiPromise = host?.use
      ? Promise.race([host.use("downloads") as Promise<DownloadsApi | null>, new Promise<null>((r) => setTimeout(() => r(null), 2500))]).catch(() => null)
      : Promise.resolve(null);
  }
  return apiPromise;
}

export async function saveFile(filename: string, data: Blob): Promise<boolean> {
  const api = await hostDownloads();
  if (api) {
    try {
      await api.save({ filename, data });
      return true;
    } catch {
      return false;
    }
  }
  try {
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch {
    return false;
  }
}

export const saveText = (filename: string, text: string, type = "text/csv;charset=utf-8") =>
  saveFile(filename, new Blob(["﻿" + text], { type }));
