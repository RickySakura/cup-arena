import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function uid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function formatDateTime(input?: string | null, withTime = true) {
  if (!input) return '待定';
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return '待定';
  const pad = (n: number) => String(n).padStart(2, '0');
  const base = `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
  return withTime ? `${base} ${pad(d.getHours())}:${pad(d.getMinutes())}` : base;
}

export function toLocalInputValue(input?: string | null) {
  if (!input) return '';
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 把 datetime-local 的本地时间字符串转成 ISO */
export function fromLocalInputValue(value: string) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export const RANK_LABEL: Record<number, string> = {
  1: '冠军',
  2: '亚军',
  3: '季军',
};

export function rankLabel(rank?: number | null) {
  if (!rank) return null;
  return RANK_LABEL[rank] ?? `第 ${rank} 名`;
}

export function isValidQQ(qq: string) {
  return /^\d{5,12}$/.test(qq.trim());
}

export function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
