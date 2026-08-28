import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarRange, ChevronDown, Crown, Medal, Trophy, Users } from 'lucide-react';
import { db } from '../lib/data';
import type { Cup, Game, PublicEntry } from '../lib/types';
import { getTheme, themeIcon } from '../lib/themes';
import { Aurora } from '../components/Aurora';
import { Reveal } from '../components/Reveal';
import { PrizePodium } from '../components/PrizePodium';
import { cn, formatDateTime, rankLabel } from '../lib/utils';

interface CupResult {
  cup: Cup;
  entries: PublicEntry[];
}

export default function History() {
  const [games, setGames] = useState<Game[]>([]);
  const [results, setResults] = useState<CupResult[]>([]);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [g, cups] = await Promise.all([db.getGames(), db.getCups()]);
      setGames(g);
      const ended = cups.filter((c) => c.status === 'ended').sort((a, b) => (b.event_start ?? '').localeCompare(a.event_start ?? ''));
      const lists = await Promise.all(ended.map((c) => db.getEntries(c.id)));
      setResults(ended.map((cup, i) => ({ cup, entries: lists[i] })));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const champions = useMemo(() => {
    const map = new Map<string, { nickname: string; count: number; cups: string[] }>();
    for (const { cup, entries } of results) {
      const winner = entries.find((e) => e.rank === 1);
      if (!winner) continue;
      const cur = map.get(winner.nickname) ?? { nickname: winner.nickname, count: 0, cups: [] };
      cur.count += 1;
      cur.cups.push(cup.title);
      map.set(winner.nickname, cur);
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [results]);

  const totalEntries = results.reduce((sum, r) => sum + r.entries.length, 0);

  return (
    <>
      <Aurora />

      <section className="mx-auto max-w-5xl px-2 pb-6 pt-14 sm:pt-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}>
          <span className="chip">
            <Trophy className="h-3.5 w-3.5" strokeWidth={2.2} />
            历史战绩
          </span>
          <h1 className="mt-5 text-[32px] font-semibold leading-tight tracking-tight text-white sm:text-5xl">
            群里的<span className="text-gradient">荣誉殿堂</span>
          </h1>
          <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-white/45 sm:text-base">
            每一届杯赛的项目、奖品与最终排名都留在这里，随时回看当年谁把奖品抱走了。
          </p>

          <div className="mt-9 grid grid-cols-3 gap-4">
            {[
              { icon: CalendarRange, label: '已举办', value: `${results.length} 届` },
              { icon: Users, label: '累计参赛', value: `${totalEntries} 人次` },
              { icon: Crown, label: '冠军人次', value: `${champions.reduce((s, c) => s + c.count, 0)} 次` },
            ].map((s) => (
              <div key={s.label} className="glass px-4 py-4 sm:px-5">
                <s.icon className="h-4 w-4 text-white/35" strokeWidth={2} />
                <div className="mt-2.5 text-xl font-semibold text-white/95 sm:text-2xl">{s.value}</div>
                <div className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-white/30">{s.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {champions.length > 0 && (
        <section className="mx-auto max-w-5xl px-2 py-8">
          <Reveal>
            <h2 className="mb-5 text-lg font-semibold tracking-tight text-white/90">冠军堂</h2>
          </Reveal>
          <div className="flex flex-wrap gap-2.5">
            {champions.map((c, i) => (
              <Reveal key={c.nickname} delay={i * 0.04}>
                <div className="glass flex items-center gap-2.5 px-4 py-2.5">
                  <Crown className="h-4 w-4" strokeWidth={2.3} style={{ color: c.count > 1 ? '#f3c860' : 'rgba(255,255,255,.4)' }} />
                  <span className="text-[14px] font-medium text-white/85">{c.nickname}</span>
                  <span className="rounded-full bg-white/[0.07] px-2 py-0.5 text-[11px] text-white/50">
                    {c.count} 冠
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-5xl px-2 py-8">
        {loading ? (
          <div className="space-y-5">
            {[0, 1].map((i) => (
              <div key={i} className="glass h-64 animate-pulse" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="glass px-6 py-16 text-center">
            <Medal className="mx-auto h-9 w-9 text-white/15" />
            <p className="mt-4 text-sm text-white/40">还没有已结束的杯赛，打完一场就能在这里归档成绩了</p>
            <Link to="/admin" className="btn-ghost mt-5">
              去后台录入成绩
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {results.map(({ cup, entries }, i) => {
              const game = games.find((g) => g.id === cup.game_id);
              const theme = getTheme(game);
              const Icon = themeIcon(game?.theme);
              const ranked = entries.filter((e) => e.rank).sort((a, b) => (a.rank ?? 99) - (b.rank ?? 99));
              const expanded = open[cup.id];

              return (
                <Reveal key={cup.id} delay={Math.min(i * 0.05, 0.3)}>
                  <div className="glass overflow-hidden">
                    <div className="relative flex flex-wrap items-center gap-4 px-5 py-5 sm:px-7">
                      <div
                        className="absolute inset-0 opacity-[0.07]"
                        style={{ background: `radial-gradient(120% 140% at 0% 0%, ${theme.accent}, transparent 55%)` }}
                      />
                      <span
                        className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl"
                        style={{ background: `linear-gradient(140deg, ${theme.accent}, ${theme.accent2})` }}
                      >
                        <Icon className="h-5 w-5 text-ink-0" strokeWidth={2.4} />
                      </span>
                      <div className="relative min-w-0 flex-1">
                        <Link to={`/cup/${cup.id}`} className="block truncate text-[16px] font-semibold tracking-tight text-white/95 hover:underline">
                          {cup.title}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-white/35">
                          <span>{game?.name ?? '综合赛事'}</span>
                          <span>·</span>
                          <span>{formatDateTime(cup.event_start, false)}</span>
                          <span>·</span>
                          <span>{entries.length} 人参赛</span>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-6 sm:px-7">
                      <PrizePodium prizes={cup.prizes ?? []} entries={entries} />
                    </div>

                    {ranked.length > 0 && (
                      <div className="border-t border-white/[0.06]">
                        <button
                          onClick={() => setOpen((prev) => ({ ...prev, [cup.id]: !prev[cup.id] }))}
                          className="flex w-full items-center justify-center gap-1.5 px-5 py-3.5 text-[12.5px] text-white/45 transition hover:text-white/80"
                        >
                          {expanded ? '收起完整榜单' : `查看完整榜单（${ranked.length} 人）`}
                          <ChevronDown className={cn('h-4 w-4 transition-transform duration-300', expanded && 'rotate-180')} />
                        </button>
                        <motion.div
                          initial={false}
                          animate={{ height: expanded ? 'auto' : 0, opacity: expanded ? 1 : 0 }}
                          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-5 sm:px-7">
                            {ranked.map((e) => (
                              <div key={e.id} className="flex items-center gap-3 border-t border-white/[0.05] py-2.5 first:border-0">
                                <span className="w-10 shrink-0 text-center text-[12px] tabular-nums text-white/40">
                                  {rankLabel(e.rank)}
                                </span>
                                <span className="min-w-0 flex-1 truncate text-[13.5px] text-white/80">{e.nickname}</span>
                                <span className="hidden truncate text-[11.5px] text-white/30 sm:block">{e.game_uid}</span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
