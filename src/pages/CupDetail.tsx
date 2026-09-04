import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Crown,
  ListChecks,
  PartyPopper,
  ScrollText,
  Timer,
  Trophy,
  Users,
} from 'lucide-react';
import { db } from '../lib/data';
import type { Cup, Game, PublicEntry } from '../lib/types';
import { CUP_STATUS_TEXT } from '../lib/types';
import { getTheme, themeIcon } from '../lib/themes';
import { useSiteTheme } from '../lib/useTheme';
import { Aurora } from '../components/Aurora';
import { Reveal } from '../components/Reveal';
import { Countdown } from '../components/Countdown';
import { PrizePodium } from '../components/PrizePodium';
import { SignupForm } from '../components/SignupForm';
import { cn, formatDateTime, rankLabel } from '../lib/utils';

export default function CupDetail() {
  const { id = '' } = useParams();
  const location = useLocation();
  const [cup, setCup] = useState<Cup | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [entries, setEntries] = useState<PublicEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useSiteTheme(game);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const c = await db.getCup(id);
      setCup(c);
      if (c) {
        const [games, list] = await Promise.all([db.getGames(), db.getEntries(id)]);
        setGame(games.find((g) => g.id === c.game_id) ?? null);
        setEntries(list);
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  /* 路由带 #signup 时，渲染完成后滚动到报名区（避开顶部 sticky 导航） */
  useEffect(() => {
    if (loading) return;
    if (location.hash === '#signup') {
      const t = setTimeout(() => {
        const el = document.getElementById('signup');
        if (el) {
          const navHeight = 72;
          const top = el.getBoundingClientRect().top + window.scrollY - navHeight - 16;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }, 60);
      return () => clearTimeout(t);
    }
  }, [loading, location.hash, cup?.id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-2 pt-16">
        <div className="glass h-96 animate-pulse" />
      </div>
    );
  }

  if (!cup) {
    return (
      <div className="mx-auto max-w-3xl px-2 pt-24 text-center">
        <Trophy className="mx-auto h-10 w-10 text-white/15" />
        <h1 className="mt-5 text-xl font-semibold text-white/90">找不到这场杯赛</h1>
        <Link to="/" className="btn-ghost mt-6">
          返回首页
        </Link>
      </div>
    );
  }

  const theme = getTheme(game);
  const Icon = themeIcon(game?.theme);
  const ranked = entries.filter((e) => e.rank).sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
  const isEnded = cup.status === 'ended';
  const deadlinePassed = !!cup.signup_deadline && new Date(cup.signup_deadline).getTime() < Date.now();

  return (
    <>
      <Aurora />

      <div className="mx-auto max-w-5xl px-2 pt-8">
        <Link to="/" className="inline-flex items-center gap-1.5 text-[13px] text-white/40 transition hover:text-white/80">
          <ArrowLeft className="h-4 w-4" />
          全部杯赛
        </Link>
      </div>

      {/* ---------- 头部 ---------- */}
      <section className="mx-auto max-w-5xl px-2 pt-6">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="glass-strong relative overflow-hidden px-6 py-10 sm:px-10"
        >
          <Icon
            className="pointer-events-none absolute -right-6 -top-8 h-56 w-56 rotate-12 text-white/[0.05] animate-float"
            strokeWidth={1}
          />
          <div
            className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full blur-[110px] opacity-35"
            style={{ background: theme.accent }}
          />

          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-full border px-3 py-1 text-[11px] font-semibold"
                style={{ borderColor: `${theme.accent}44`, background: `${theme.accent}1a`, color: theme.accent }}
              >
                {game?.name ?? '综合赛事'}
              </span>
              <span className="chip">{CUP_STATUS_TEXT[cup.status]}</span>
              {cup.format && <span className="chip">{cup.format}</span>}
            </div>

            <h1 className="mt-5 text-[30px] font-semibold leading-tight tracking-tight text-white sm:text-5xl">{cup.title}</h1>
            {cup.subtitle && <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-white/50 sm:text-base">{cup.subtitle}</p>}

            <div className="mt-8 flex flex-wrap items-end gap-x-12 gap-y-6">
              {!isEnded && (
                <Countdown
                  target={cup.status === 'signup' && !deadlinePassed ? cup.signup_deadline : cup.event_start}
                  label={cup.status === 'signup' && !deadlinePassed ? '报名截止倒计时' : '开赛倒计时'}
                  onExpireText="即将开始"
                />
              )}
              <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-[13px]">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.14em] text-white/30">开赛</div>
                  <div className="mt-0.5 text-white/80">{formatDateTime(cup.event_start)}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-[0.14em] text-white/30">报名截止</div>
                  <div className="mt-0.5 text-white/80">{formatDateTime(cup.signup_deadline)}</div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-[0.14em] text-white/30">已报名</div>
                  <div className="mt-0.5 text-white/80">
                    {entries.length} 人{cup.max_slots ? ` / ${cup.max_slots}` : ''}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-[0.14em] text-white/30">奖品档位</div>
                  <div className="mt-0.5 text-white/80">{cup.prizes?.length ?? 0} 档</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ---------- 赛制与规则 ---------- */}
      <section className="mx-auto grid max-w-5xl gap-5 px-2 py-10 lg:grid-cols-5">
        <Reveal className="lg:col-span-3">
          <div className="glass h-full p-6 sm:p-7">
            <div className="flex items-center gap-2">
              <ScrollText className="h-4 w-4" strokeWidth={2.2} style={{ color: theme.accent }} />
              <h2 className="text-[15px] font-semibold tracking-tight text-white/95">赛制与规则</h2>
            </div>
            {cup.description && (
              <p className="mt-4 text-[14px] leading-relaxed text-white/60">{cup.description}</p>
            )}
            {cup.rules?.length > 0 ? (
              <ul className="mt-5 space-y-3">
                {cup.rules.map((rule, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.05 }}
                    className="flex gap-3 text-[14px] leading-relaxed text-white/70"
                  >
                    <span
                      className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md text-[11px] font-semibold text-ink-0"
                      style={{ background: `linear-gradient(140deg, ${theme.accent}, ${theme.accent2})` }}
                    >
                      {i + 1}
                    </span>
                    <span>{rule}</span>
                  </motion.li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-white/30">规则待群主补充</p>
            )}
          </div>
        </Reveal>

        <Reveal className="lg:col-span-2" delay={0.08}>
          <div className="glass flex h-full flex-col p-6 sm:p-7">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" strokeWidth={2.2} style={{ color: theme.accent }} />
              <h2 className="text-[15px] font-semibold tracking-tight text-white/95">
                已报名 <span className="text-white/35">({entries.length})</span>
              </h2>
            </div>
            <div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1" style={{ maxHeight: 340 }}>
              {entries.length === 0 && <p className="text-sm text-white/30">还没有人报名，快来抢沙发</p>}
              {entries.map((e, i) => (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: Math.min(i * 0.04, 0.4) }}
                  className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.025] px-3.5 py-2.5"
                >
                  <span className="w-5 shrink-0 text-center text-[11px] tabular-nums text-white/25">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[14px] font-medium text-white/85">{e.nickname}</span>
                      {e.rank ? (
                        <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.06] px-2 py-0.5 text-[10px] text-white/60">
                          {rankLabel(e.rank)}
                        </span>
                      ) : null}
                    </div>
                    <div className="truncate text-[11.5px] text-white/35">{e.game_uid || '未填写游戏 ID'}</div>
                  </div>
                  {e.note && (
                    <span className="hidden max-w-[38%] truncate text-[11.5px] text-white/30 sm:block">“{e.note}”</span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- 奖品 ---------- */}
      <section className="mx-auto max-w-5xl px-2 py-4">
        <Reveal>
          <div className="mb-6 flex items-center gap-2">
            <PartyPopper className="h-4 w-4" strokeWidth={2.2} style={{ color: theme.accent }} />
            <h2 className="text-[15px] font-semibold tracking-tight text-white/95">奖品设置</h2>
            {isEnded && <span className="chip">已开奖</span>}
          </div>
        </Reveal>
        {cup.prizes?.length ? (
          <PrizePodium prizes={cup.prizes} entries={isEnded ? entries : []} />
        ) : (
          <div className="glass px-6 py-10 text-center text-sm text-white/30">奖品待公布</div>
        )}
      </section>

      {/* ---------- 最终排名 ---------- */}
      {isEnded && ranked.length > 0 && (
        <section className="mx-auto max-w-5xl px-2 py-10">
          <Reveal>
            <div className="mb-6 flex items-center gap-2">
              <Trophy className="h-4 w-4" strokeWidth={2.2} style={{ color: theme.accent }} />
              <h2 className="text-[15px] font-semibold tracking-tight text-white/95">最终排名</h2>
            </div>
          </Reveal>
          <div className="glass overflow-hidden">
            {ranked.map((e, i) => (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className={cn(
                  'flex items-center gap-4 border-b border-white/[0.05] px-5 py-3.5 last:border-0',
                  e.rank === 1 && 'bg-white/[0.035]',
                )}
              >
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[13px] font-bold tabular-nums"
                  style={
                    (e.rank ?? 0) <= 3
                      ? { background: `linear-gradient(140deg, ${theme.accent}, ${theme.accent2})`, color: '#05060a' }
                      : { background: 'rgba(255,255,255,.05)', color: 'rgba(255,255,255,.5)' }
                  }
                >
                  {e.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] font-medium text-white/85">{e.nickname}</div>
                  <div className="truncate text-[11.5px] text-white/35">{e.game_uid}</div>
                </div>
                <span className="hidden shrink-0 text-[12px] text-white/40 sm:block">
                  {cup.prizes?.find((p) => p.rank === e.rank)?.title ?? '—'}
                </span>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* ---------- 报名 ---------- */}
      {!isEnded && (
        <section id="signup" className="mx-auto max-w-3xl scroll-mt-24 px-2 py-10">
          <Reveal>
            <SignupForm cup={cup} count={entries.length} onRegistered={() => void load()} />
          </Reveal>
        </section>
      )}

      <div className="mx-auto max-w-5xl px-2 py-8 text-center text-[12px] text-white/25">
        {isEnded ? (
          <span className="inline-flex items-center gap-1.5">
            <Timer className="h-3.5 w-3.5" /> 本届已结束，成绩已归档
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <ListChecks className="h-3.5 w-3.5" /> 报名后如需修改，群里 @ 群主即可
          </span>
        )}
        {isEnded && ranked[0] && (
          <span className="ml-3 inline-flex items-center gap-1.5">
            <Crown className="h-3.5 w-3.5" /> 恭喜 {ranked[0].nickname}
          </span>
        )}
      </div>
    </>
  );
}
