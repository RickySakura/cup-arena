import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Send, Users, CalendarClock, Gift, Crown } from 'lucide-react';
import type { Cup, CupStatus, Game } from '../lib/types';
import { CUP_STATUS_TEXT } from '../lib/types';
import { getTheme, themeIcon } from '../lib/themes';
import { cn, formatDateTime, rankLabel } from '../lib/utils';

export const STATUS_STYLE: Record<CupStatus, string> = {
  signup: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  ongoing: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
  ended: 'border-white/10 bg-white/5 text-white/45',
  draft: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
};

interface Props {
  cup: Cup;
  game?: Game;
  count?: number;
  index?: number;
}

export function CupCard({ cup, game, count = 0, index = 0 }: Props) {
  const theme = getTheme(game);
  const Icon = themeIcon(game?.theme);
  const topPrize = cup.prizes?.find((p) => p.rank === 1);
  const full = !!cup.max_slots && count >= cup.max_slots;
  const deadlinePassed = !!cup.signup_deadline && new Date(cup.signup_deadline).getTime() < Date.now();
  const canSignup = cup.status === 'signup' && !deadlinePassed && !full;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -8 }}
      className="group"
    >
      <div className="glass flex h-full flex-col overflow-hidden transition-shadow duration-500 group-hover:shadow-glow">
        {/* 上半区：封面 + 标题 + 信息，一整块点击进详情 */}
        <Link
          to={`/cup/${cup.id}`}
          className="flex flex-1 flex-col outline-none"
        >
          <div className="relative h-36 overflow-hidden">
            {cup.cover ? (
              <img src={cup.cover} alt="" className="h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <div
                className="h-full w-full"
                style={{
                  background: `radial-gradient(120% 120% at 20% 10%, ${theme.accent}44, transparent 60%), linear-gradient(140deg, ${theme.accent}22, transparent 70%), #0b0d14`,
                }}
              />
            )}
            <div
              className="absolute inset-0 opacity-70"
              style={{ background: 'linear-gradient(180deg, transparent 30%, rgba(5,6,10,.85))' }}
            />
            <Icon
              className="absolute -right-3 -top-3 h-28 w-28 rotate-12 text-white/[0.07] transition-transform duration-700 group-hover:rotate-0"
              strokeWidth={1}
            />
            <div className="absolute inset-x-4 top-4 flex items-center justify-between">
              <span className={cn('rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur', STATUS_STYLE[cup.status])}>
                {CUP_STATUS_TEXT[cup.status]}
              </span>
              <span
                className="rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur"
                style={{ borderColor: `${theme.accent}44`, background: `${theme.accent}1a`, color: theme.accent }}
              >
                {game?.name ?? '综合赛事'}
              </span>
          </div>
          </div>

          <div className="flex flex-1 flex-col px-5 pb-3 pt-5">
            <h3 className="text-[17px] font-semibold leading-snug tracking-tight text-white/95">{cup.title}</h3>
            {cup.subtitle && <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-white/45">{cup.subtitle}</p>}

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-white/40">
              {cup.format && (
                <span className="inline-flex items-center gap-1.5">
                  <Crown className="h-3.5 w-3.5" strokeWidth={2} />
                  {cup.format}
                </span>
              )}
              {cup.event_start && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="h-3.5 w-3.5" strokeWidth={2} />
                  {formatDateTime(cup.event_start)}
                </span>
              )}
            </div>

            {topPrize && (
              <div className="mt-4 flex items-start gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5">
                <Gift className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} style={{ color: theme.accent }} />
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-[0.16em] text-white/30">{rankLabel(1)}奖品</div>
                  <div className="truncate text-[13px] font-medium text-white/80">{topPrize.title}</div>
                </div>
              </div>
            )}
          </div>
        </Link>

        {/* 底部操作行：报名（直跳表单） + 查看详情，独立的两个链接 */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-white/[0.06] px-5 py-3.5">
          <span className="inline-flex items-center gap-1.5 text-[12px] text-white/45">
            <Users className="h-3.5 w-3.5" strokeWidth={2} />
            {count} 人报名
            {cup.max_slots ? <span className="text-white/25">/ {cup.max_slots}</span> : null}
            {full && <span className="ml-1 text-amber-300/80">已满</span>}
          </span>
          <div className="flex items-center gap-2.5">
            {canSignup && (
              <Link
                to={`/cup/${cup.id}#signup`}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-semibold text-ink-0 shadow-[0_8px_22px_-10px_var(--accent-glow)] transition-transform duration-200 active:scale-[0.97]"
                style={{ background: `linear-gradient(140deg, ${theme.accent}, ${theme.accent2})` }}
              >
                <Send className="h-3.5 w-3.5" strokeWidth={2.4} />
                立即报名
              </Link>
            )}
            <Link
              to={`/cup/${cup.id}`}
              className="inline-flex items-center gap-1 text-[13px] font-medium text-white/55 transition-colors hover:text-white"
            >
              查看详情
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
