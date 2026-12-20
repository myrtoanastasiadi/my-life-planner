"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { AccentPreset, ThemeMode } from "@/lib/progress";
import { defaultPreferences } from "@/lib/progress";

interface ThemeContextValue {
  mode: ThemeMode;
  accent: AccentPreset;
  setMode: (mode: ThemeMode) => void;
  setAccent: (accent: AccentPreset) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const accentNames: AccentPreset[] = ["sage", "lavender", "rose", "ocean", "teal", "terracotta", "graphite", "violet"];
const preferenceEvent = "planner-preferences-change";

function readPreferences() {
  try {
    const saved = window.localStorage.getItem("phase5-preferences");
    const stored = saved ? JSON.parse(saved) as Record<string, unknown> : {};
    const legacyAccent = stored.accent === "blue" ? "ocean" : stored.accent === "neutral" ? "graphite" : stored.accent;
    return {
      mode: stored.theme === "dark" || stored.theme === "system" ? stored.theme : "light",
      accent: accentNames.includes(legacyAccent as AccentPreset) ? legacyAccent as AccentPreset : "sage",
      preferences: { ...defaultPreferences(), ...stored },
    } as const;
  } catch {
    return { mode: "light" as ThemeMode, accent: "sage" as AccentPreset, preferences: defaultPreferences() };
  }
}

function applyTheme(mode: ThemeMode, accent: AccentPreset, preset: string) {
  const root = document.documentElement;
  const dark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.accent = accent;
  root.dataset.themePreset = preset;
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("light");
  const [accent, setAccentState] = useState<AccentPreset>("sage");
  const [preset, setPreset] = useState("soft");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = readPreferences();
      setModeState(saved.mode as ThemeMode);
      setAccentState(saved.accent);
      setPreset(String(saved.preferences.themePreset ?? "soft"));
      applyTheme(saved.mode as ThemeMode, saved.accent, String(saved.preferences.themePreset ?? "soft"));
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const sync = (event: Event) => {
      const preferences = (event as CustomEvent<Record<string, unknown>>).detail;
      if (!preferences) return;
      if (preferences.theme === "light" || preferences.theme === "dark" || preferences.theme === "system") setModeState(preferences.theme);
      const legacy = preferences.accent === "blue" ? "ocean" : preferences.accent === "neutral" ? "graphite" : preferences.accent;
      if (typeof legacy === "string" && accentNames.includes(legacy as AccentPreset)) setAccentState(legacy as AccentPreset);
      if (typeof preferences.themePreset === "string") setPreset(preferences.themePreset);
    };
    window.addEventListener(preferenceEvent, sync);
    return () => window.removeEventListener(preferenceEvent, sync);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyTheme(mode, accent, preset);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystem = () => { if (mode === "system") applyTheme(mode, accent, preset); };
    media.addEventListener("change", updateSystem);
    return () => media.removeEventListener("change", updateSystem);
  }, [mode, accent, preset, ready]);

  const update = useCallback((next: Partial<{ theme: ThemeMode; accent: AccentPreset }>) => {
    try {
      const current = readPreferences().preferences;
      const preferences = { ...current, ...next };
      window.localStorage.setItem("phase5-preferences", JSON.stringify(preferences));
      window.dispatchEvent(new CustomEvent(preferenceEvent, { detail: preferences }));
    } catch { /* The in-memory theme remains available when storage is disabled. */ }
  }, []);
  const setMode = useCallback((value: ThemeMode) => { setModeState(value); update({ theme: value }); }, [update]);
  const setAccent = useCallback((value: AccentPreset) => { setAccentState(value); update({ accent: value }); }, [update]);
  const value = useMemo(() => ({ mode, accent, setMode, setAccent }), [mode, accent, setMode, setAccent]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}

export const themeBootstrap = `(()=>{try{const p=JSON.parse(localStorage.getItem("phase5-preferences")||"{}");const mode=["light","dark","system"].includes(p.theme)?p.theme:"light";const a=p.accent==="blue"?"ocean":p.accent==="neutral"?"graphite":p.accent;const accent=["sage","lavender","rose","ocean","teal","terracotta","graphite","violet"].includes(a)?a:"sage";const dark=mode==="dark"||(mode==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);const r=document.documentElement;r.dataset.theme=dark?"dark":"light";r.dataset.accent=accent;r.dataset.themePreset=p.themePreset||"soft";r.classList.toggle("dark",dark);r.style.colorScheme=dark?"dark":"light"}catch{}})();`;
