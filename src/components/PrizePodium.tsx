import { motion } from 'framer-motion';
import { Crown, Gift } from 'lucide-react';
import type { Prize, PublicEntry } from '../lib/types';
import { cn, rankLabel } from '../lib/utils';

const MEDAL: Record<number, { ring: string; text: string; glow: string }> = {
  1: { ring: 'from-[#ffe9a8] to-[#c99a2e]', text: '#f3c860', glow: 'rgba(243,200,96,.45)' },
  2: { ring: 'from-[#f2f5fa] to-[#8b95a5]', text: '#d5dbe4', glow: 'rgba(213,219,228,.35)' },
  3: { ring: 'from-[#f0b98a] to-[#8a5a2b]', text: '#dd9d63', glow: 'rgba(221,157,99,.35)' },
};

interface Props {
  prizes: Prize[];
  /** 已结束的杯赛传入榜单，用于把获奖者名字贴到奖品上 */
  entries?: PublicEntry[];
  className?: string;
}

export function PrizePodium({ prizes, entries = [], className }: Props) {
  const sorted = [...prizes].sort((a, b) => a.rank - b.rank);
  const top3 = sorted.filter((p) => p.rank <= 3);
  const rest = sorted.filter((p) => p.rank > 3);

  const winnerOf = (rank: number) => entries.find((e) => e.rank === rank);

  return (
    <div className={className}>
      {top3.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-end">
          {[1, 2, 3]
            .filter((rank) => top3.some((p) => p.rank === rank))
            .map((rank) => {
              const prize = top3.find((p) => p.rank === rank)!;
              const medal = MEDAL[rank];
              const winner = winnerOf(rank);
              const isChampion = rank === 1;
              /* 渲染永远按名次顺序 [1,2,3]，移动端冠军自然在最上；
     桌面端用 order-* 工具类把冠军挪回中间形成颁奖台效果 */
              const orderClass =
                rank === 1 ? 'order-1 sm:order-2' : rank === 2 ? 'order-2 sm:order-1' : 'order-3';

              return (
                <motion.div
                  key={rank}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.7, delay: (rank === 1 ? 0.1 : 0) + rank * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  className={cn('relative', orderClass, isChampion ? 'sm:-mt-4' : '')}
                >
                  <div
                    className="glass-strong relative overflow-hidden p-5 text-center"
                    style={{ boxShadow: `0 24px 60px -28px ${medal.glow}, inset 0 1px 0 0 rgba(255,255,255,.08)` }}
                  >
                    <div
                      className="pointer-events-none absolute -top-16 left-1/2 h-32 w-32 -translate-x-1/2 rounded-full blur-3xl opacity-40"
                      style={{ background: medal.glow }}
                    />

                    <div
                      className={cn(
                        'mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br',
                        medal.ring,
                      )}
                      style={{ boxShadow: `0 10px 30px -10px ${medal.glow}` }}
                    >
                      <Crown className="h-5 w-5 text-ink-0" strokeWidth={2.6} />
                    </div>

                    <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: medal.text }}>
                      {rankLabel(rank)}
                    </div>
                    <div className="mt-1.5 text-[15px] font-semibold leading-snug text-white/95">{prize.title}</div>
                    {prize.desc && <div className="mt-1 text-[12px] leading-relaxed text-white/40">{prize.desc}</div>}

                    {winner && (
                      <div className="mt-3 border-t border-white/[0.08] pt-3">
                        <div className="text-[10px] uppercase tracking-[0.16em] text-white/30">获奖者</div>
                        <div className="mt-1 text-[14px] font-semibold" style={{ color: medal.text }}>
                          {winner.nickname}
                        </div>
                        {winner.game_uid && <div className="text-[11px] text-white/35">{winner.game_uid}</div>}
                      </div>
                    )}

                    {prize.image && (
                      <img src={prize.image} alt={prize.title} className="mt-3 aspect-[4/3] w-full rounded-2xl object-cover" />
                    )}
                  </div>
                </motion.div>
              );
            })}
        </div>
      )}

      {rest.length > 0 && (
        <div className="mt-4 space-y-2">
          {rest.map((prize) => {
            const winner = winnerOf(prize.rank);
            return (
              <div key={prize.rank} className="glass flex items-center gap-4 px-4 py-3">
                <span className="w-14 shrink-0 text-center text-[12px] font-semibold text-white/45">
                  {rankLabel(prize.rank)}
                </span>
                <Gift className="h-4 w-4 shrink-0 text-white/30" strokeWidth={2} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[14px] text-white/85">{prize.title}</div>
                  {prize.desc && <div className="truncate text-[12px] text-white/35">{prize.desc}</div>}
                </div>
                {winner && <span className="shrink-0 text-[13px] font-medium text-white/70">{winner.nickname}</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
