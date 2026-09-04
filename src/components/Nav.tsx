import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, History, Settings2 } from 'lucide-react';
import { cn } from '../lib/utils';

const LINKS = [
  { to: '/', label: '杯赛', icon: Trophy },
  { to: '/history', label: '战绩', icon: History },
  { to: '/admin', label: '后台', icon: Settings2 },
];

function readAccent(): string {
  if (typeof document === 'undefined') return '#4dd0e1';
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
  return raw.startsWith('#') && (raw.length === 7 || raw.length === 9) ? raw : '#4dd0e1';
}

export function Nav() {
  const location = useLocation();
  const active = LINKS.find((l) => (l.to === '/' ? location.pathname === '/' : location.pathname.startsWith(l.to)));
  const activeTo = active?.to;

  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  /* 滑块用「测量出来的位置」驱动，而不是 layoutId。
     这样动画只作用于脱离文档流的滑块，不会让导航条宽度抖动。 */
  const [pill, setPill] = useState<{ x: number; width: number } | null>(null);

  const measure = useCallback(() => {
    const idx = LINKS.findIndex((l) => l.to === activeTo);
    const el = idx >= 0 ? linkRefs.current[idx] : null;
    if (!el || !navRef.current) return;
    setPill({ x: el.offsetLeft, width: el.offsetWidth });
  }, [activeTo]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  // 窗口尺寸、字体加载、容器宽度变化后都重新测量，避免位置漂移
  useEffect(() => {
    window.addEventListener('resize', measure);
    const fonts = (document as unknown as { fonts?: FontFaceSet }).fonts;
    fonts?.ready.then(measure).catch(() => undefined);

    // 滚动条出现/消失等导致容器宽度变化时同步修正滑块位置
    const nav = navRef.current;
    let ro: ResizeObserver | undefined;
    if (nav && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => measure());
      ro.observe(nav);
    }

    return () => {
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, [measure]);

  const [pillColor, setPillColor] = useState(readAccent);
  const rafRef = useRef(0);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = requestAnimationFrame(() => setPillColor(readAccent()));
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

        <nav ref={navRef} className="relative flex items-center gap-1">
          {/* 独立滑块：只做 transform + width 动画，不参与布局 */}
          {pill && (
            <motion.span
              aria-hidden
              className="pointer-events-none absolute left-0 top-0 h-full rounded-full"
              initial={false}
              animate={{
                x: pill.x,
                width: pill.width,
                opacity: 1,
                backgroundColor: pillColor,
                boxShadow: `0 8px 28px -10px ${pillColor}66`,
              }}
              style={{ zIndex: 0 }}
              transition={{
                x: { type: 'spring', stiffness: 420, damping: 34 },
                width: { type: 'spring', stiffness: 420, damping: 34 },
                backgroundColor: { duration: 0.45, ease: 'easeInOut' },
                opacity: { duration: 0.2 },
              }}
            />
          )}

          {LINKS.map((link, i) => {
            const isActive = activeTo === link.to;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                ref={(el) => {
                  linkRefs.current[i] = el;
                }}
                className={cn(
                  'relative z-10 flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-300 sm:px-4',
                  isActive ? 'text-ink-0' : 'text-white/55 hover:text-white/90',
                )}
                style={isActive ? { color: '#05060a' } : undefined}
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
