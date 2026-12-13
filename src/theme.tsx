import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'algora-theme-v2';

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  isDark: true,
  setTheme: () => {},
  toggleTheme: () => {},
});

function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function saveTheme(mode: ThemeMode) {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // ignore storage errors
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(readInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme: (mode) => {
        saveTheme(mode);
        setThemeState(mode);
      },
      toggleTheme: () =>
        setThemeState((t) => {
          const next = t === 'dark' ? 'light' : 'dark';
          saveTheme(next);
          return next;
        }),
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

/**
 * Semantic palette for 2D SVG renderers, charts, and exported captures.
 * Light mode: Architectural Drafting Paper.
 * Dark mode: Obsidian Atelier (Linear / Vercel / Vesper inspired, WCAG AA balanced).
 */
export interface StagePalette {
  isDark: boolean;
  stageBg: string;
  surface: string;
  surfaceAlt: string;
  surfaceMuted: string;
  hairline: string;
  gridLine: string;
  axis: string;
  ink: string;
  inkSecondary: string;
  inkMuted: string;
  neutralBar: string;
  neutralNodeFill: string;
  neutralNodeStroke: string;
  wallFill: string;
  wallStroke: string;
  wallText: string;
  boardEven: string;
  boardOdd: string;
  bitOneFill: string;
  bitOneText: string;
  shadowFlood: string;
  shadowOpacity: number;
  highlightOpacity: number;

  // Semantic accents (stroke / strong, soft surface fill, readable foreground text)
  active: string;
  activeSoft: string;
  activeText: string;

  compare: string;
  compareSoft: string;
  compareText: string;

  swap: string;
  swapSoft: string;
  swapText: string;

  settled: string;
  settledSoft: string;
  settledText: string;

  pivot: string;
  pivotSoft: string;
  pivotText: string;
}

const LIGHT_STAGE_PALETTE: StagePalette = {
  isDark: false,
  stageBg: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#F8F9F7',
  surfaceMuted: '#F5F6F3',
  hairline: '#D9DDD5',
  gridLine: '#ECEEE9',
  axis: '#C9CEC4',
  ink: '#16181A',
  inkSecondary: '#555C63',
  inkMuted: '#788089',
  neutralBar: '#31373F',
  neutralNodeFill: '#FFFFFF',
  neutralNodeStroke: '#9AA1A8',
  wallFill: '#2D3238',
  wallStroke: '#16181A',
  wallText: '#9AA1A8',
  boardEven: '#FFFFFF',
  boardOdd: '#F8F9F7',
  bitOneFill: '#16181A',
  bitOneText: '#FFFFFF',
  shadowFlood: '#16181A',
  shadowOpacity: 0.15,
  highlightOpacity: 0.22,

  active: '#1D4ED8',
  activeSoft: '#EBF1FE',
  activeText: '#1E40AF',

  compare: '#C26B08',
  compareSoft: '#FEF4E6',
  compareText: '#92400E',

  swap: '#C82829',
  swapSoft: '#FDECEC',
  swapText: '#991B1B',

  settled: '#0D7A68',
  settledSoft: '#E7F6F3',
  settledText: '#0F5C4F',

  pivot: '#4338CA',
  pivotSoft: '#EEF0FE',
  pivotText: '#3730A3',
};

const DARK_STAGE_PALETTE: StagePalette = {
  isDark: true,
  stageBg: '#0E1116',
  surface: '#151921',
  surfaceAlt: '#191E28',
  surfaceMuted: '#1C222D',
  hairline: '#28303E',
  gridLine: '#1D232E',
  axis: '#343E4F',
  ink: '#EDF0F5',
  inkSecondary: '#A0A8B8',
  inkMuted: '#7B8596',
  neutralBar: '#5C697D',
  neutralNodeFill: '#171C25',
  neutralNodeStroke: '#4A5568',
  wallFill: '#080A0E',
  wallStroke: '#28303E',
  wallText: '#556070',
  boardEven: '#151922',
  boardOdd: '#1B212C',
  bitOneFill: '#EDF0F5',
  bitOneText: '#0B0D10',
  shadowFlood: '#000000',
  shadowOpacity: 0.45,
  highlightOpacity: 0.16,

  active: '#5B9BFF',
  activeSoft: '#132440',
  activeText: '#93C0FF',

  compare: '#F5A623',
  compareSoft: '#2E210D',
  compareText: '#FCD07A',

  swap: '#F86B6B',
  swapSoft: '#331519',
  swapText: '#FCA5A5',

  settled: '#2DD4B8',
  settledSoft: '#0E2B27',
  settledText: '#6EE7D5',

  pivot: '#9B8CFF',
  pivotSoft: '#211C3D',
  pivotText: '#C4BAFF',
};

export function useStagePalette(): StagePalette {
  const { isDark } = useTheme();
  return isDark ? DARK_STAGE_PALETTE : LIGHT_STAGE_PALETTE;
}
