import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarClock, Crown, Layers, Sparkles, Trophy, Users, ArrowRight } from 'lucide-react';
import { db } from '../lib/data';
import type { Cup, Game } from '../lib/types';
import { CUP_STATUS_TEXT } from '../lib/types';
import { getTheme, themeIcon } from '../lib/themes';
import { useSiteTheme } from '../lib/useTheme';
import { Aurora } from '../components/Aurora';
import { Reveal } from '../components/Reveal';
import { CupCard } from '../components/CupCard';
import { Countdown } from '../components/Countdown';
import { formatDateTime } from '../lib/utils';

const STATUS_WEIGHT: Record<string, number> = { signup: 0, ongoing: 1, draft: 2, ended: 3 };

function sortCups(cups: Cup[]) {
  return [...cups].sort((a, b) => {
    const w = (STATUS_WEIGHT[a.status] ?? 9) - (STATUS_WEIGHT[b.status] ?? 9);
    if (w !== 0) return w;
    return (b.created_at ?? '').localeCompare(a.created_at ?? '');
  });
}

export default function Home() {
  const [games, setGames] = useState<Game[]>([]);
  const [cups, setCups] = useState<Cup[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [g, c] = await Promise.all([db.getGames(), db.getCups()]);
      const sorted = sortCups(c);
      setGames(g);
      setCups(sorted);
      setCounts(await db.countEntries(sorted.map((x) => x.id)));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const featured = useMemo(
    () => cups.find((c) => c.status === 'signup') ?? cups.find((c) => c.status === 'ongoing') ?? cups[0],
    [cups],
  );
  const featuredGame = games.find((g) => g.id === featured?.game_id);
  useSiteTheme(featuredGame);

  const ended = cups.filter((c) => c.status === 'ended');
  const featuredTheme = getTheme(featuredGame);
  const FeaturedIcon = themeIcon(featuredGame?.theme);
  const totalEntries = Object.values(counts).reduce((a, b) => a + b, 0);

  return (
    <>
      <Aurora />

      {/* ---------------- Hero ---------------- */}
      <section className="relative mx-auto max-w-6xl px-2 pb-10 pt-14 sm:pt-20">
        {loading ? (
          <div className="glass h-[380px] animate-pulse" />
        ) : !featured ? (
          <div className="glass px-8 py-20 text-center">
            <Trophy className="mx-auto h-10 w-10 text-white/20" />
            <h1 className="mt-5 text-2xl font-semibold text-white/90">还没有杯赛</h1>
            <p className="mt-2 text-sm text-white/40">去后台发布第一场杯赛，群友就能在这里看到并报名了。</p>
            <Link to="/admin" className="btn-primary mt-6">
              进入后台
            </Link>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
            <div className="glass-strong relative overflow-hidden px-6 py-10 sm:px-12 sm:py-14">
              {featured.cover && (
                <div className="pointer-events-none absolute inset-0" aria-hidden>
                  {/* 桌面端：右侧虚化渐隐 */}
                  <div className="absolute inset-y-0 right-0 hidden w-1/2 sm:block">
                    <img
                      src={featured.cover}
                      alt=""
                      loading="lazy"
                      className="absolute right-0 top-1/2 w-auto max-w-none -translate-y-1/2 object-cover opacity-70"
                      style={{
                        height: '140%',
                        filter: 'blur(56px) saturate(1.35) brightness(0.82)',
                        maskImage: 'linear-gradient(to left, black 28%, transparent 95%)',
                        WebkitMaskImage: 'linear-gradient(to left, black 28%, transparent 95%)',
                      }}
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(105deg, transparent 35%, ${featuredTheme.accent}22 90%)`,
                        mixBlendMode: 'screen',
                      }}
                    />
                  </div>
                  {/* 移动端：顶部窄带 */}
                  <div className="absolute inset-x-0 top-0 h-28 sm:hidden">
                    <img
                      src={featured.cover}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover opacity-55"
                      style={{
                        filter: 'blur(36px) saturate(1.2)',
                        maskImage: 'linear-gradient(to bottom, black 25%, transparent 92%)',
                        WebkitMaskImage: 'linear-gradient(to bottom, black 25%, transparent 92%)',
                      }}
                    />
                  </div>
                </div>
              )}
              <FeaturedIcon
                className="pointer-events-none absolute -right-8 -top-10 h-64 w-64 rotate-12 text-white/[0.045] animate-float"
                strokeWidth={1}
              />
              <div
                className="pointer-events-none absolute -left-20 -bottom-24 h-72 w-72 rounded-full blur-[100px] opacity-40"
                style={{ background: featuredTheme.accent }}
              />

              <div className="relative">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="chip border-transparent"
                    style={{ background: `${featuredTheme.accent}1f`, color: featuredTheme.accent }}
                  >
                    <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} />
                    {CUP_STATUS_TEXT[featured.status]}
                  </span>
                  <span className="chip">{featuredGame?.name ?? '综合赛事'}</span>
                  {featured.format && <span className="chip">{featured.format}</span>}
                </div>

                <h1 className="mt-6 max-w-3xl text-[34px] font-semibold leading-[1.1] tracking-tight text-white sm:text-6xl">
                  {featured.title}
                </h1>
                {featured.subtitle && (
                  <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-white/50 sm:text-lg">{featured.subtitle}</p>
                )}

                <div className="mt-9 flex flex-wrap items-end gap-x-12 gap-y-6">
                  <Countdown
                    target={featured.status === 'signup' ? featured.signup_deadline : featured.event_start}
                    label={featured.status === 'signup' ? '报名截止倒计时' : '开赛倒计时'}
                    onExpireText="即将开始"
                    className="text-white"
                  />
                  <div className="flex flex-wrap gap-3">
                    <Link to={`/cup/${featured.id}`} className="btn-primary">
                      <Trophy className="h-4 w-4" strokeWidth={2.4} />
                      查看规则并报名
                    </Link>
                    <Link to="/history" className="btn-ghost">
                      历史战绩
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div className="mt-10 grid grid-cols-2 gap-4 border-t border-white/[0.07] pt-6 sm:grid-cols-4">
                  {[
                    { icon: Users, label: '已报名', value: `${counts[featured.id] ?? 0}${featured.max_slots ? ` / ${featured.max_slots}` : ''}` },
                    { icon: CalendarClock, label: '开赛时间', value: formatDateTime(featured.event_start) },
                    { icon: Layers, label: '进行届数', value: `${cups.length} 届` },
                    { icon: Crown, label: '累计参赛', value: `${totalEntries} 人次` },
                  ].map((s) => (
                    <div key={s.label}>
                      <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-white/30">
                        <s.icon className="h-3.5 w-3.5" strokeWidth={2} />
                        {s.label}
                      </div>
                      <div className="mt-1 text-[15px] font-semibold text-white/85">{s.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </section>

      {/* ---------------- 全部杯赛 ---------------- */}
      <section className="mx-auto max-w-6xl px-2 py-14">
        <Reveal>
          <div className="mb-7 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white/95 sm:text-3xl">全部杯赛</h2>
              <p className="mt-1.5 text-sm text-white/40">规则、奖品、报名时间，点进去一目了然</p>
            </div>
          </div>
        </Reveal>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="glass h-72 animate-pulse" />
            ))}
          </div>
        ) : cups.length === 0 ? (
          <div className="glass px-6 py-14 text-center text-sm text-white/35">暂无杯赛</div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {cups.map((cup, i) => (
              <CupCard key={cup.id} cup={cup} game={games.find((g) => g.id === cup.game_id)} count={counts[cup.id] ?? 0} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* ---------------- 支持的游戏 ---------------- */}
      {games.length > 0 && (
        <section className="mx-auto max-w-6xl px-2 py-14">
          <Reveal>
            <h2 className="text-2xl font-semibold tracking-tight text-white/95 sm:text-3xl">支持的项目</h2>
            <p className="mt-1.5 text-sm text-white/40">每个游戏有自己的主题色，切到哪个杯赛整站配色就跟着变</p>
          </Reveal>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {games.map((game, i) => {
              const theme = getTheme(game);
              const Icon = themeIcon(game.theme);
              const count = cups.filter((c) => c.game_id === game.id).length;
              return (
                <Reveal key={game.id} delay={i * 0.06}>
                  <div
                    className="glass group flex h-full items-center gap-4 p-5 transition-transform duration-500 hover:-translate-y-1.5"
                    style={{ borderColor: `${theme.accent}22` }}
                  >
                    <span
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl"
                      style={{ background: `linear-gradient(140deg, ${theme.accent}, ${theme.accent2})` }}
                    >
                      <Icon className="h-5 w-5 text-ink-0" strokeWidth={2.4} />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[15px] font-semibold text-white/90">{game.name}</div>
                      <div className="truncate text-[12px] text-white/35">{game.tagline || `${count} 届杯赛`}</div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}

      {/* ---------------- 最近战绩 ---------------- */}
      {ended.length > 0 && (
        <section className="mx-auto max-w-6xl px-2 py-14">
          <Reveal>
            <div className="mb-7 flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-white/95 sm:text-3xl">最近战报</h2>
                <p className="mt-1.5 text-sm text-white/40">谁拿了冠军，拿走了什么</p>
              </div>
              <Link to="/history" className="btn-soft">
                全部战绩
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-3">
            {ended.slice(0, 3).map((cup, i) => {
              const game = games.find((g) => g.id === cup.game_id);
              const theme = getTheme(game);
              return (
                <Reveal key={cup.id} delay={i * 0.07}>
                  <Link to={`/cup/${cup.id}`} className="glass block h-full p-5 transition-transform duration-500 hover:-translate-y-1.5">
                    <div className="flex items-center gap-2 text-[11px]" style={{ color: theme.accent }}>
                      <Crown className="h-3.5 w-3.5" strokeWidth={2.4} />
                      {game?.name}
                    </div>
                    <div className="mt-2.5 line-clamp-2 text-[15px] font-semibold leading-snug text-white/90">{cup.title}</div>
                    <div className="mt-1 text-[12px] text-white/30">{formatDateTime(cup.event_start, false)}</div>
                    <div className="mt-4 border-t border-white/[0.07] pt-3 text-[13px] text-white/45">
                      冠军奖品 · {cup.prizes?.find((p) => p.rank === 1)?.title ?? '—'}
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
