import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Loader2, Send, ShieldCheck } from 'lucide-react';
import type { Cup } from '../lib/types';
import { db } from '../lib/data';
import { cn, isValidQQ } from '../lib/utils';

interface Props {
  cup: Cup;
  count: number;
  onRegistered: () => void;
}

const EXTRA_KEYS = ['qq', 'nickname', 'game_uid', 'note'];

export function SignupForm({ cup, count, onRegistered }: Props) {
  const [qq, setQq] = useState('');
  const [nickname, setNickname] = useState('');
  const [gameUid, setGameUid] = useState('');
  const [note, setNote] = useState('');
  const [extra, setExtra] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const fields = useMemo(() => (cup.custom_fields ?? []).filter((f) => f?.key), [cup.custom_fields]);

  const deadlinePassed = !!cup.signup_deadline && new Date(cup.signup_deadline).getTime() < Date.now();
  const full = !!cup.max_slots && count >= cup.max_slots;
  const closed = cup.status !== 'signup' || deadlinePassed || full;

  const closeReason = cup.status === 'ended' ? '本届杯赛已结束' : cup.status !== 'signup' ? '报名通道暂未开放' : deadlinePassed ? '报名已截止' : full ? '名额已满' : '';

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!isValidQQ(qq)) return setError('请填写正确的 QQ 号（5-12 位数字）');
    if (!nickname.trim()) return setError('请填写群昵称');
    if (!gameUid.trim()) return setError('请填写游戏内 ID / 角色名');
    for (const f of fields) {
      if (f.required && !extra[f.key]?.trim()) return setError(`请填写「${f.label}」`);
    }

    setLoading(true);
    try {
      await db.register(cup.id, {
        qq: qq.trim(),
        nickname: nickname.trim(),
        game_uid: gameUid.trim(),
        note: note.trim(),
        extra: Object.fromEntries(Object.entries(extra).filter(([k]) => !EXTRA_KEYS.includes(k))),
      });
      setDone(true);
      onRegistered();
    } catch (err) {
      setError(err instanceof Error ? err.message : '报名失败，请稍后再试');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glass-strong flex flex-col items-center px-6 py-12 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
          className="relative grid h-16 w-16 place-items-center rounded-2xl"
          style={{ background: 'linear-gradient(140deg, var(--accent), var(--accent-2))' }}
        >
          <span className="absolute inset-0 rounded-2xl animate-pulse-ring border" style={{ borderColor: 'var(--accent-soft)' }} />
          <Check className="h-7 w-7 text-ink-0" strokeWidth={3} />
        </motion.div>
        <h3 className="mt-5 text-xl font-semibold text-white">报名成功</h3>
        <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-white/45">
          已记下 <span className="text-white/80">{nickname}</span> 的报名信息，赛前群主会在群里 @ 通知，记得留意消息。
        </p>
        <button
          onClick={() => {
            setDone(false);
            setQq('');
            setNickname('');
            setGameUid('');
            setNote('');
            setExtra({});
          }}
          className="btn-ghost mt-6"
        >
          再报一个号
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className="glass-strong p-6 sm:p-7">
      <div className="flex items-center gap-2">
        <Send className="h-4 w-4" strokeWidth={2.2} style={{ color: 'var(--accent)' }} />
        <h3 className="text-[15px] font-semibold tracking-tight text-white/95">报名登记</h3>
      </div>
      <p className="mt-1.5 text-[12px] leading-relaxed text-white/35">
        QQ 号仅群主可见，用于赛前联系与核对身份。
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">QQ 号 *</label>
          <input
            className="field"
            inputMode="numeric"
            placeholder="12345678"
            value={qq}
            onChange={(e) => setQq(e.target.value.replace(/\D/g, ''))}
            maxLength={12}
          />
        </div>
        <div>
          <label className="label">群昵称 *</label>
          <input className="field" placeholder="群里大家怎么叫你" value={nickname} onChange={(e) => setNickname(e.target.value)} maxLength={20} />
        </div>
        <div>
          <label className="label">游戏内 ID / 角色名 *</label>
          <input className="field" placeholder="如 LaoWang#5210" value={gameUid} onChange={(e) => setGameUid(e.target.value)} maxLength={40} />
        </div>
        {fields.map((f) => (
          <div key={f.key}>
            <label className="label">
              {f.label}
              {f.required ? ' *' : ''}
            </label>
            <input
              className="field"
              placeholder={f.placeholder}
              value={extra[f.key] ?? ''}
              onChange={(e) => setExtra((prev) => ({ ...prev, [f.key]: e.target.value }))}
              maxLength={40}
            />
          </div>
        ))}
        <div className="sm:col-span-2">
          <label className="label">备注 / 宣言</label>
          <textarea
            className="field resize-none"
            rows={3}
            placeholder="放句狠话，或备注你的可用时间段…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={120}
          />
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 overflow-hidden text-[13px] text-rose-300"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-1.5 text-[12px] text-white/35">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} />
          同一 QQ 号只能报名一次
        </span>
        <button
          type="submit"
          disabled={closed || loading}
          className={cn('btn-primary w-full sm:w-auto', (closed || loading) && 'opacity-45')}
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {closed ? closeReason : loading ? '提交中…' : '提交报名'}
        </button>
      </div>
    </form>
  );
}
