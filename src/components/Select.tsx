import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../lib/utils';

export interface Option {
  value: string;
  label: string;
}

interface Props {
  options: Option[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function Select({ options, value, onChange, placeholder = '请选择', className, disabled }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);
  const label = selected?.label || placeholder;

  // 点击外部关闭
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent | TouchEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown, { passive: true });
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
    };
  }, [open]);

  // 键盘导航
  const [focusedIdx, setFocusedIdx] = useState(-1);
  useEffect(() => {
    if (!open) { setFocusedIdx(-1); return; }
    setFocusedIdx(options.findIndex((o) => o.value === value));
  }, [open, options, value]);

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (open && focusedIdx >= 0) onChange(options[focusedIdx].value); setOpen(!open); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); if (!open) setOpen(true); else setFocusedIdx((i) => Math.min(i + 1, options.length - 1)); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); if (!open) setOpen(true); else setFocusedIdx((i) => Math.max(i - 1, 0)); return; }
  }

  // 滚动到聚焦项
  useEffect(() => {
    if (!open || focusedIdx < 0 || !listRef.current) return;
    const el = listRef.current.children[focusedIdx] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }, [focusedIdx, open]);

  return (
    <div ref={ref} className={cn('relative', className)} onKeyDown={handleKey}>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => { if (disabled) return; setOpen((v) => !v); }}
        className={cn(
          'field flex w-full cursor-pointer items-center justify-between gap-2 text-left',
          disabled && 'cursor-not-allowed opacity-45',
          !selected && !disabled && 'text-white/30',
          open && 'ring-2 ring-[color:var(--accent-soft)] bg-white/[0.07]',
        )}
      >
        <span className="truncate">{label}</span>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-white/40 transition-transform duration-200"
          style={{ transform: open ? 'rotate(180deg)' : undefined }}
          strokeWidth={2.2}
        />
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* 遮罩层：移动端点遮罩也能关 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-40"
              style={{ display: window.innerWidth < 640 ? 'block' : 'none' }}
              onClick={() => setOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="listbox"
              className="absolute left-0 right-0 top-full z-50 mt-2 max-h-60 overflow-y-auto rounded-2xl border border-white/[0.12] bg-ink-2/95 shadow-glass backdrop-blur-xl no-scrollbar"
              ref={listRef}
            >
              {options.map((opt, i) => {
                const isActive = opt.value === value;
                const isFocus = i === focusedIdx;
                return (
                  <button
                    key={opt.value}
                    role="option"
                    aria-selected={isActive}
                    type="button"
                    onMouseEnter={() => setFocusedIdx(i)}
                    onClick={() => { onChange(opt.value); setOpen(false); }}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-2.5 px-4 py-2.5 text-left text-[13.5px] transition-colors',
                      isActive
                        ? 'font-medium'
                        : isFocus
                          ? 'text-white/90'
                          : 'text-white/55 hover:text-white/85',
                    )}
                    style={{
                      background: isActive ? 'rgba(255,255,255,.06)' : isFocus ? 'rgba(255,255,255,.03)' : undefined,
                    }}
                  >
                    <Check
                      className={cn(
                        'h-3.5 w-3.5 shrink-0 transition-colors',
                        isActive ? '' : 'invisible',
                      )}
                      strokeWidth={2.6}
                      style={isActive ? { color: 'var(--accent)' } : undefined}
                    />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
