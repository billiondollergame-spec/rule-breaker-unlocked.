import { useEffect } from "react";
import { useSave } from "@/lib/rule-breaker/save";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const save = useSave();
  useEffect(() => {
    const root = document.documentElement;
    if (save.theme === "classic") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", save.theme);
    if (save.settings.highContrast) root.style.setProperty("--foreground", "oklch(1 0 0)");
  }, [save.theme, save.settings.highContrast]);
  return <>{children}</>;
}
