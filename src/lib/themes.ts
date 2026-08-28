import { Crosshair, Swords, Sparkles, Gem, Gamepad2, Trophy, type LucideIcon } from 'lucide-react';
import type { Game } from './types';

export interface ThemeDef {
  key: string;
  label: string;
  accent: string;
  accent2: string;
  icon: LucideIcon;
}

export const THEMES: ThemeDef[] = [
  { key: 'delta', label: '三角洲行动', accent: '#9ee06a', accent2: '#d8c47c', icon: Crosshair },
  { key: 'elden', label: '艾尔登法环', accent: '#dcb46a', accent2: '#8d6a3a', icon: Swords },
  { key: 'tavern', label: '酒馆战棋', accent: '#b683ff', accent2: '#ff9d4d', icon: Sparkles },
  { key: 'lostark', label: '命运方舟', accent: '#5b8cff', accent2: '#e6c877', icon: Gem },
  { key: 'arena', label: '通用赛事', accent: '#4dd0e1', accent2: '#8aa2ff', icon: Gamepad2 },
];

const GENERIC = THEMES[THEMES.length - 1];

export function getTheme(game?: Pick<Game, 'theme' | 'accent' | 'accent2'> | null) {
  const base = THEMES.find((t) => t.key === game?.theme) ?? GENERIC;
  return {
    ...base,
    accent: game?.accent?.trim() || base.accent,
    accent2: game?.accent2?.trim() || base.accent2,
  };
}

export function themeIcon(themeKey?: string): LucideIcon {
  return (THEMES.find((t) => t.key === themeKey) ?? GENERIC).icon;
}

export function hexToRgba(hex: string, alpha: number) {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(255,255,255,${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

/** 把主题色写入 CSS 变量，整站配色/光效随之切换 */
export function applyTheme(theme: Pick<ThemeDef, 'accent' | 'accent2'>) {
  if (typeof document === 'undefined') return;
  const el = document.documentElement;
  el.style.setProperty('--accent', theme.accent);
  el.style.setProperty('--accent-2', theme.accent2);
  el.style.setProperty('--accent-soft', hexToRgba(theme.accent, 0.34));
  el.style.setProperty('--accent-glow', hexToRgba(theme.accent, 0.4));
}

export function resetTheme() {
  applyTheme(GENERIC);
}

export const CROWN_ICON = Trophy;
