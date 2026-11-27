import { useEffect, useState } from "react";

/**
 * Minimal hash router (#modul, #pelajaran-m1l2, #kuis-q3 …).
 * Hash names use only letters, digits and hyphens so links survive any host.
 * With React Router, map these to <Route path="/modul/:id"> etc.
 */
export interface Route {
  name: string;
  id?: string;
  path: string;
}

const PREFIXES = ["modul", "pelajaran", "simulasi", "kuis", "hasil", "forum"];

export function parseHash(hash: string): Route {
  const path = hash.replace(/^#/, "") || "beranda";
  for (const p of PREFIXES) {
    if (path.startsWith(p + "-")) return { name: p + "-detail", id: path.slice(p.length + 1), path };
  }
  return { name: path, path };
}

export function navigate(to: string) {
  const h = "#" + to;
  if (location.hash === h) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    location.hash = to;
  }
  window.scrollTo({ top: 0 });
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(location.hash));
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
