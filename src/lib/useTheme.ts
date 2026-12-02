import { useCallback, useEffect, useState } from "react";

export type Theme = "dark" | "light";

const read = (): Theme =>
  (document.documentElement.getAttribute("data-theme") as Theme) === "light" ? "light" : "dark";

/** Theme is applied pre-paint by an inline script in index.html; this hook just syncs React to it. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(read);

  useEffect(() => {
    // keep in sync if another component (or tab) flips the attribute
    const obs = new MutationObserver(() => setTheme(read()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = read() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* storage can be blocked — theme still works for this visit */
    }
  }, []);

  return { theme, toggle };
}
