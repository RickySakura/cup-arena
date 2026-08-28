import { db } from '../lib/data';

export function Footer() {
  return (
    <footer className="mt-28 border-t border-white/[0.06] px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-center text-xs text-white/30 sm:flex-row sm:text-left">
        <p>
          群杯赛 Arena · 由群主维护 · 数据源：
          <span className="ml-1 text-white/50">{db.mode === 'supabase' ? 'Supabase 云数据库' : '本地演示数据'}</span>
        </p>
        <p>报名即视为同意遵守各杯赛规则 · 最终解释权归群主所有</p>
      </div>
    </footer>
  );
}
