import { useCallback, useEffect, useRef, useState } from "react";

const THEME_KEY = "skill-foundry-theme";

export type Theme = "light" | "dark";

export function useTheme(): { theme: Theme; toggle: () => void } {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") return "light";
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === "dark" || stored === "light") return stored;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  return {
    theme,
    toggle: () => setTheme((current) => (current === "light" ? "dark" : "light")),
  };
}

export function useCopy(resetMs = 1800): { copied: string | null; copy: (value: string, id?: string) => void } {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const copy = useCallback(
    (value: string, id = "default") => {
      const clipboard = navigator.clipboard;
      const write = clipboard?.writeText
        ? clipboard.writeText(value)
        : Promise.reject(new Error("Clipboard unavailable"));
      write
        .catch(() => {
          const area = document.createElement("textarea");
          area.value = value;
          area.style.position = "fixed";
          area.style.opacity = "0";
          document.body.append(area);
          area.select();
          document.execCommand("copy");
          area.remove();
        })
        .finally(() => {
          setCopied(id);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopied(null), resetMs);
        });
    },
    [resetMs],
  );

  return { copied, copy };
}

export function useKeyboardShortcut(
  key: string,
  handler: (event: KeyboardEvent) => void,
  options: { meta?: boolean; enabled?: boolean } = {},
): void {
  useEffect(() => {
    if (options.enabled === false) return;
    const listener = (event: KeyboardEvent) => {
      const meta = options.meta ? event.metaKey || event.ctrlKey : true;
      if (!meta) return;
      if (event.key.toLowerCase() !== key.toLowerCase()) return;
      event.preventDefault();
      handler(event);
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [key, handler, options.meta, options.enabled]);
}

export function useLockBody(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}
