import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, History, Settings2 } from 'lucide-react';
import { cn } from '../lib/utils';

const LINKS = [
  { to: '/', label: '杯赛', icon: Trophy },
  { to: '/history', label: '战绩', icon: History },
  { to: '/admin', label: '后台', icon: Settings2 },
];

/** 从 DOM 读取当前主题色的实际 rgba 值 */
function readAccent(): string {
  if (typeof document === 'undefined') return '#4dd0e1';
  const el = document.documentElement;
  const raw = getComputedStyle(el).getPropertyValue('--accent').trim();
  // 如果是 hex 格式直接用，否则 fallback
  if (raw.startsWith('#') && (raw.length === 7 || raw.length === 9)) return raw;
  return '#4dd0e1'; // arena 默认色
}

export function Nav() {
  const location = useLocation();
  const active = LINKS.find((l) => (l.to === '/' ? location.pathname === '/' : location.pathname.startsWith(l.to)));

  /* 滑块颜色：读 CSS 变量实际值，Framer Motion 能对具体颜色做插值 */
  const [pillColor, setPillColor] = useState(readAccent);
  const rafRef = useRef(0);

  useEffect(() => {
    // CSS 变量切换后延迟一帧再读，确保 DOM 已更新
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => {
        setPillColor(readAccent());
      });
    });
    return () => cancelAnimationFrame(rafRef.current);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-50 px-4 pt-4 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/[0.08] bg-white/[0.04] px-3 py-2 backdrop-blur-2xl sm:px-4">
        <NavLink to="/" className="flex items-center gap-2.5 pl-1.5 pr-2">
          <span
            className="grid h-8 w-8 place-items-center rounded-xl text-ink-0 transition-colors duration-500"
            style={{ background: 'linear-gradient(140deg, var(--accent), var(--accent-2))' }}
          >
            <Trophy className="h-4 w-4" strokeWidth={2.4} />
          </span>
          <span className="hidden text-[15px] font-semibold tracking-tight text-white/90 sm:block">
            群杯赛
            <span className="ml-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white/35">Arena</span>
          </span>
        </NavLink>

        <nav className="relative flex items-center gap-1">
          {/* 独立滑块：位置用 layoutId 驱动，颜色用 animate 插值 */}
          {active && (
            <motion.span
              layoutId="nav-pill"
              className="absolute rounded-full"
              style={{
                inset: '4px 0',
                zIndex: -1,
              }}
              animate={{
                backgroundColor: pillColor,
                boxShadow: `0 8px 28px -10px ${pillColor}66`,
              }}
              transition={{
                type: 'spring',
                stiffness: 420,
                damping: 34,
              }}
            />
          )}

          {LINKS.map((link) => {
            const isActive = active?.to === link.to;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={cn(
                  'relative z-10 flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-300 sm:px-4',
                  isActive ? 'text-ink-0' : 'text-white/55 hover:text-white/90',
                )}
              >
                <link.icon className="h-3.5 w-3.5" strokeWidth={2.2} />
                {link.label}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
