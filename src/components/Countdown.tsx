import { useEffect, useState } from 'react';

function diff(target: string) {
  const ms = new Date(target).getTime() - Date.now();
  if (Number.isNaN(ms)) return null;
  const total = Math.max(0, ms);
  return {
    expired: total === 0,
    d: Math.floor(total / 86400000),
    h: Math.floor((total / 3600000) % 24),
    m: Math.floor((total / 60000) % 60),
    s: Math.floor((total / 1000) % 60),
  };
}

interface Props {
  target?: string;
  label?: string;
  onExpireText?: string;
  className?: string;
}

export function Countdown({ target, label, onExpireText = '已开始 / 已截止', className }: Props) {
  const [state, setState] = useState(() => (target ? diff(target) : null));

  useEffect(() => {
    if (!target) return;
    setState(diff(target));
    const timer = window.setInterval(() => setState(diff(target)), 1000);
    return () => window.clearInterval(timer);
  }, [target]);

  if (!state) return null;

  if (state.expired) {
    return <span className={className}>{onExpireText}</span>;
  }

  const cells: Array<[number, string]> = [
    [state.d, '天'],
    [state.h, '时'],
    [state.m, '分'],
    [state.s, '秒'],
  ];

  return (
    <div className={className}>
      {label && <div className="mb-1 text-[11px] uppercase tracking-[0.16em] text-white/40">{label}</div>}
      <div className="flex items-end gap-2">
        {cells.map(([value, unit], i) => (
          <div key={unit} className="flex items-end gap-2">
            <div className="flex flex-col items-center">
              <span className="min-w-[2ch] text-center text-2xl font-semibold tabular-nums leading-none text-white sm:text-3xl">
                {String(value).padStart(2, '0')}
              </span>
              <span className="mt-1 text-[10px] text-white/35">{unit}</span>
            </div>
            {i < cells.length - 1 && <span className="pb-4 text-white/20">:</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
