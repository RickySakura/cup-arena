import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Cloud,
  Database,
  Gift,
  KeyRound,
  ListPlus,
  Loader2,
  LogOut,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { db, demoPassword, ADMIN_EMAIL } from '../lib/data';
import type { Cup, CupStatus, CustomField, Game, Prize, Registration } from '../lib/types';
import { CUP_STATUS_TEXT } from '../lib/types';
import { THEMES, getTheme, themeIcon } from '../lib/themes';
import { Aurora } from '../components/Aurora';
import { Select } from '../components/Select';
import { cn, fromLocalInputValue, toLocalInputValue, uid } from '../lib/utils';

/* ------------------------------ 小组件 ------------------------------ */

function Box({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-[11.5px] leading-relaxed text-white/25">{hint}</p>}
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={cn(
        'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300',
        value ? '' : 'bg-white/[0.12]',
      )}
      style={value ? { background: 'linear-gradient(140deg, var(--accent), var(--accent-2))' } : undefined}
    >
      <span
        className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all duration-300', value ? 'left-[22px]' : 'left-0.5')}
      />
    </button>
  );
}

/* ------------------------------ 登录 ------------------------------ */

function Login({ onOk }: { onOk: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!email.trim()) return setError('请输入邮箱');
    if (!password) return setError('请输入密码');
    setLoading(true);
    try {
      await db.signIn(email.trim(), password);
      onOk();
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-2 py-16">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="glass-strong p-8">
        <div
          className="grid h-12 w-12 place-items-center rounded-2xl"
          style={{ background: 'linear-gradient(140deg, var(--accent), var(--accent-2))' }}
        >
          <KeyRound className="h-5 w-5 text-ink-0" strokeWidth={2.4} />
        </div>
        <h1 className="mt-5 text-xl font-semibold tracking-tight text-white">后台管理</h1>
        <p className="mt-1.5 text-[13px] leading-relaxed text-white/40">
          输入管理员邮箱和密码进入，之后就可以发布杯赛、查看报名、录入名次。
        </p>

        <form onSubmit={submit} className="mt-6 grid gap-3">
          <div>
            <label className="label">管理员邮箱</label>
            <input
              type="email"
              className="field"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
            />
          </div>
          <div>
            <label className="label">密码</label>
            <input
              type="password"
              className="field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

          {error && <p className="text-[13px] text-rose-300">{error}</p>}
          <button type="submit" disabled={loading || !email.trim() || !password} className={cn('btn-primary mt-1', (!email.trim() || !password || loading) && 'opacity-45')}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            进入后台
          </button>
        </form>

        {db.mode === 'local' && (
          <div className="mt-6 rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] px-4 py-3">
            <p className="text-[12px] leading-relaxed text-amber-200/80">
              当前是<strong className="font-semibold">本地演示模式</strong>，数据只存在这台浏览器里。
              演示账号：
              <br />· <code className="mx-0.5 rounded bg-black/40 px-1.5 py-0.5 text-amber-100">{ADMIN_EMAIL}</code> / <code className="mx-0.5 rounded bg-black/40 px-1.5 py-0.5 text-amber-100">{demoPassword}</code>
              <br />· admin2@cup.local / 888888
              <br />· admin3@cup.local / 666666
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}

/* ------------------------------ 杯赛编辑 ------------------------------ */

function emptyCup(gameId: string): Cup {
  return {
    id: uid(),
    game_id: gameId,
    title: '',
    subtitle: '',
    description: '',
    cover: '',
    status: 'signup',
    format: '',
    rules: [],
    prizes: [
      { rank: 1, title: '', desc: '' },
      { rank: 2, title: '', desc: '' },
      { rank: 3, title: '', desc: '' },
    ],
    custom_fields: [],
    max_slots: undefined,
  };
}

function CupEditor({
  draft,
  games,
  onChange,
  onSave,
  onDelete,
  onCancel,
  saving,
}: {
  draft: Cup;
  games: Game[];
  onChange: (c: Cup) => void;
  onSave: () => void;
  onDelete: () => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const set = <K extends keyof Cup>(key: K, value: Cup[K]) => onChange({ ...draft, [key]: value });

  const setPrize = (index: number, patch: Partial<Prize>) =>
    set('prizes', draft.prizes.map((p, i) => (i === index ? { ...p, ...patch } : p)));

  const setField = (index: number, patch: Partial<CustomField>) =>
    set('custom_fields', draft.custom_fields.map((f, i) => (i === index ? { ...f, ...patch } : f)));

  return (
    <div className="glass p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Box label="杯赛名称 *">
            <input className="field" placeholder="如：三角洲行动 · 零号大坝 Solo 杯" value={draft.title} onChange={(e) => set('title', e.target.value)} />
          </Box>
        </div>
        <div className="sm:col-span-2">
          <Box label="一句话副标题" hint="显示在名称下方，用来勾人报名">
            <input className="field" placeholder="如：第一季 · 群主悬赏，谁先摸到大红谁赢" value={draft.subtitle ?? ''} onChange={(e) => set('subtitle', e.target.value)} />
          </Box>
        </div>
        <div className="sm:col-span-2">
          <Box label="赛事简介">
            <textarea className="field resize-none" rows={3} placeholder="简单说清楚这是个什么比赛" value={draft.description ?? ''} onChange={(e) => set('description', e.target.value)} />
          </Box>
        </div>

        <Box label="关联游戏">
          <Select
            options={[{ value: '', label: '未指定' }, ...games.map((g) => ({ value: g.id, label: g.name }))]}
            value={draft.game_id}
            onChange={(v) => set('game_id', v)}
          />
        </Box>
        <Box label="赛制">
          <input className="field" placeholder="如：单人积分赛 · 5 局累计" value={draft.format ?? ''} onChange={(e) => set('format', e.target.value)} />
        </Box>

        <Box label="状态">
          <Select
            options={(Object.keys(CUP_STATUS_TEXT) as CupStatus[]).map((s) => ({ value: s, label: CUP_STATUS_TEXT[s] }))}
            value={draft.status}
            onChange={(v) => set('status', v as CupStatus)}
          />
        </Box>
        <Box label="名额上限" hint="留空表示不限">
          <input
            className="field"
            type="number"
            min={1}
            placeholder="如 32"
            value={draft.max_slots ?? ''}
            onChange={(e) => set('max_slots', e.target.value ? Number(e.target.value) : undefined)}
          />
        </Box>

        <Box label="报名截止时间">
          <input className="field" type="datetime-local" value={toLocalInputValue(draft.signup_deadline)} onChange={(e) => set('signup_deadline', fromLocalInputValue(e.target.value) ?? undefined)} />
        </Box>
        <Box label="开赛时间">
          <input className="field" type="datetime-local" value={toLocalInputValue(draft.event_start)} onChange={(e) => set('event_start', fromLocalInputValue(e.target.value) ?? undefined)} />
        </Box>

        <div className="sm:col-span-2">
          <Box label="封面图地址" hint="留空则自动使用游戏主题色渐变，图片建议 16:9">
            <input className="field" placeholder="https://..." value={draft.cover ?? ''} onChange={(e) => set('cover', e.target.value)} />
          </Box>
        </div>

        <div className="sm:col-span-2">
          <Box label="比赛规则" hint="一行一条，前台会自动编号展示">
            <textarea
              className="field resize-none font-mono text-[12.5px]"
              rows={6}
              placeholder={'仅限本群成员报名\n禁止使用第三方辅助\n迟到 10 分钟视为弃权'}
              value={draft.rules.join('\n')}
              onChange={(e) => set('rules', e.target.value.split('\n'))}
            />
          </Box>
        </div>
      </div>

      {/* 奖品 */}
      <div className="mt-7">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gift className="h-4 w-4" strokeWidth={2.2} style={{ color: 'var(--accent)' }} />
            <h3 className="text-[14px] font-semibold text-white/90">奖品设置</h3>
          </div>
          <button
            type="button"
            className="btn-soft px-3.5 py-2 text-[12.5px]"
            onClick={() => set('prizes', [...draft.prizes, { rank: draft.prizes.length + 1, title: '' }])}
          >
            <Plus className="h-3.5 w-3.5" />
            加一档
          </button>
        </div>
        <div className="mt-3 space-y-2.5">
          {draft.prizes.map((prize, i) => (
            <div key={i} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <div className="flex items-start gap-2.5">
                <div className="w-16 shrink-0">
                  <input
                    className="field px-3 py-2.5 text-center"
                    type="number"
                    min={1}
                    value={prize.rank}
                    onChange={(e) => setPrize(i, { rank: Number(e.target.value) || 1 })}
                  />
                  <div className="mt-1 text-center text-[10px] text-white/30">名次</div>
                </div>
                <div className="min-w-0 flex-1">
                  <input className="field px-3.5 py-2.5" placeholder="奖品名称，如：30 Q 币 + 亚军头衔" value={prize.title} onChange={(e) => setPrize(i, { title: e.target.value })} />
                  <input className="field mt-2 px-3.5 py-2.5" placeholder="补充说明（选填）" value={prize.desc ?? ''} onChange={(e) => setPrize(i, { desc: e.target.value })} />
                  <input className="field mt-2 px-3.5 py-2.5 text-[12.5px]" placeholder="奖品图片地址（选填）" value={prize.image ?? ''} onChange={(e) => setPrize(i, { image: e.target.value })} />
                </div>
                <button type="button" onClick={() => set('prizes', draft.prizes.filter((_, idx) => idx !== i))} className="mt-1 rounded-xl p-2 text-white/30 transition hover:bg-white/5 hover:text-rose-300">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          {draft.prizes.length === 0 && <p className="text-[13px] text-white/30">还没设置奖品</p>}
        </div>
      </div>

      {/* 自定义报名字段 */}
      <div className="mt-7">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListPlus className="h-4 w-4" strokeWidth={2.2} style={{ color: 'var(--accent)' }} />
            <h3 className="text-[14px] font-semibold text-white/90">额外报名字段</h3>
          </div>
          <button
            type="button"
            className="btn-soft px-3.5 py-2 text-[12.5px]"
            onClick={() =>
              set('custom_fields', [
                ...draft.custom_fields,
                { key: 'f' + Math.random().toString(36).slice(2, 8), label: '', required: false, placeholder: '' },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" />
            加字段
          </button>
        </div>
        <p className="mt-1.5 text-[11.5px] text-white/25">QQ 号、群昵称、游戏内 ID、备注是固定字段，这里只加额外的（如大区、段位）</p>
        <div className="mt-3 space-y-2.5">
          {draft.custom_fields.map((field, i) => (
            <div key={field.key} className="flex items-center gap-2.5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <input className="field flex-1 px-3.5 py-2.5" placeholder="字段名称，如：常用大区" value={field.label} onChange={(e) => setField(i, { label: e.target.value })} />
              <input className="field flex-1 px-3.5 py-2.5" placeholder="占位提示（选填）" value={field.placeholder ?? ''} onChange={(e) => setField(i, { placeholder: e.target.value })} />
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-[12px] text-white/40">必填</span>
                <Toggle value={!!field.required} onChange={(v) => setField(i, { required: v })} />
              </div>
              <button type="button" onClick={() => set('custom_fields', draft.custom_fields.filter((_, idx) => idx !== i))} className="rounded-xl p-2 text-white/30 transition hover:bg-white/5 hover:text-rose-300">
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
          {draft.custom_fields.length === 0 && <p className="text-[13px] text-white/30">暂无额外字段</p>}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3 border-t border-white/[0.07] pt-6">
        <button onClick={onSave} disabled={saving} className={cn('btn-primary', saving && 'opacity-60')}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          保存并发布
        </button>
        <button onClick={onCancel} className="btn-ghost">
          取消
        </button>
        <button onClick={onDelete} className="btn ml-auto border border-rose-400/25 bg-rose-400/10 text-rose-300 hover:bg-rose-400/15">
          <Trash2 className="h-4 w-4" />
          删除这场杯赛
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ 报名与名次 ------------------------------ */

function EntriesPanel({ cups }: { cups: Cup[] }) {
  const [cupId, setCupId] = useState(cups[0]?.id ?? '');
  const [regs, setRegs] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const cup = cups.find((c) => c.id === cupId);

  const load = useCallback(async () => {
    if (!cupId) return;
    setLoading(true);
    try {
      setRegs(await db.adminListRegistrations(cupId));
    } finally {
      setLoading(false);
    }
  }, [cupId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!cupId && cups[0]) setCupId(cups[0].id);
  }, [cups, cupId]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 1800);
  };

  async function setRank(id: string, rank: number | null) {
    setUpdatingId(id);
    try {
      await db.adminSetRank(id, rank);
      setRegs((prev) => prev.map((r) => (r.id === id ? { ...r, rank } : r)));
    } catch (err) {
      flash(err instanceof Error ? err.message : '保存失败');
    } finally {
      setUpdatingId('');
    }
  }

  async function remove(id: string) {
    if (!window.confirm('确定删除这条报名？')) return;
    await db.adminDeleteRegistration(id);
    setRegs((prev) => prev.filter((r) => r.id !== id));
    flash('已删除');
  }

  async function finish() {
    if (!cup) return;
    if (!window.confirm('结束后会公开最终排名与获奖者，确定？')) return;
    setSaving(true);
    try {
      await db.adminSaveCup({ ...cup, status: 'ended' });
      flash('已发布成绩');
    } finally {
      setSaving(false);
    }
  }

  async function reopen() {
    if (!cup) return;
    await db.adminSaveCup({ ...cup, status: 'signup' });
    flash('已重新开放报名');
  }

  const rankedCount = regs.filter((r) => r.rank).length;

  return (
    <div className="glass p-6">
      <div className="flex flex-wrap items-center gap-3">
        <Select
          className="max-w-sm flex-1"
          options={cups.map((c) => ({ value: c.id, label: `${c.title || '（未命名杯赛）'} · ${CUP_STATUS_TEXT[c.status]}` }))}
          value={cupId}
          onChange={(v) => setCupId(v)}
        />
        {cup && (
          <button onClick={cup.status === 'ended' ? reopen : finish} disabled={saving} className="btn-ghost">
            <Trophy className="h-4 w-4" />
            {cup.status === 'ended' ? '重新开放报名' : '结束并发布成绩'}
          </button>
        )}
      </div>

      {cup && (
        <p className="mt-3 text-[12.5px] text-white/35">
          共 <span className="text-white/70">{regs.length}</span> 人报名，已录入名次{' '}
          <span className="text-white/70">{rankedCount}</span> 个
          {cup.status === 'ended' ? ' · 成绩已公开' : ' · 成绩暂未公开，结束后才会展示排名'}
        </p>
      )}

      <div className="mt-5 overflow-x-auto">
        {loading ? (
          <div className="h-32 animate-pulse rounded-2xl bg-white/[0.03]" />
        ) : regs.length === 0 ? (
          <p className="py-10 text-center text-[13px] text-white/30">这场杯赛还没有人报名</p>
        ) : (
          <table className="w-full min-w-[640px] text-left text-[13px]">
            <thead>
              <tr className="text-[11px] uppercase tracking-[0.12em] text-white/30">
                <th className="pb-3 font-medium">#</th>
                <th className="pb-3 font-medium">群昵称</th>
                <th className="pb-3 font-medium">游戏内 ID</th>
                <th className="pb-3 font-medium">QQ</th>
                <th className="pb-3 font-medium">备注 / 附加</th>
                <th className="pb-3 font-medium">名次</th>
                <th className="pb-3" />
              </tr>
            </thead>
            <tbody>
              {regs.map((r, i) => {
                const extras = Object.entries(r.extra ?? {}).filter(([, v]) => v);
                return (
                  <tr key={r.id} className="border-t border-white/[0.06]">
                    <td className="py-3 pr-3 text-white/25 tabular-nums">{i + 1}</td>
                    <td className="py-3 pr-3 font-medium text-white/85">{r.nickname}</td>
                    <td className="py-3 pr-3 text-white/50">{r.game_uid || '—'}</td>
                    <td className="py-3 pr-3 text-white/60 tabular-nums">{r.qq}</td>
                    <td className="max-w-[220px] py-3 pr-3 text-white/40">
                      {r.note || '—'}
                      {extras.length > 0 && (
                        <span className="block text-[11.5px] text-white/25">
                          {extras.map(([k, v]) => `${k}: ${v}`).join(' · ')}
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <Select
                        className="w-28"
                        disabled={updatingId === r.id}
                        options={[{ value: '', label: '未录入' }, ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ value: String(n), label: `第 ${n} 名` }))]}
                        value={r.rank ? String(r.rank) : ''}
                        onChange={(v) => void setRank(r.id, v ? Number(v) : null)}
                      />
                    </td>
                    <td className="py-3 text-right">
                      <button onClick={() => void remove(r.id)} className="rounded-xl p-2 text-white/25 transition hover:bg-white/5 hover:text-rose-300">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-2xl border border-white/10 bg-ink-2/90 px-5 py-3 text-[13px] text-white/85 backdrop-blur-xl"
          >
            <Check className="mr-2 inline h-4 w-4" style={{ color: 'var(--accent)' }} />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------ 游戏管理 ------------------------------ */

function GamesPanel({ games, onReload }: { games: Game[]; onReload: () => void }) {
  const [draft, setDraft] = useState<Game | null>(null);
  const [saving, setSaving] = useState(false);

  function create() {
    setDraft({ id: uid(), name: '', theme: 'arena', tagline: '', accent: '', accent2: '', cover: '' });
  }

  async function save() {
    if (!draft) return;
    if (!draft.name.trim()) return;
    setSaving(true);
    try {
      await db.adminSaveGame(draft);
      setDraft(null);
      onReload();
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm('删除这个游戏？已发布的杯赛不会被删除，只是失去主题配色。')) return;
    await db.adminDeleteGame(id);
    onReload();
  }

  return (
    <div className="space-y-5">
      <div className="glass p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-semibold text-white/90">游戏项目（决定主题配色）</h3>
          <button onClick={create} className="btn-soft px-3.5 py-2 text-[12.5px]">
            <Plus className="h-3.5 w-3.5" />
            新增游戏
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => {
            const theme = getTheme(g);
            const Icon = themeIcon(g.theme);
            return (
              <div key={g.id} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                  style={{ background: `linear-gradient(140deg, ${theme.accent}, ${theme.accent2})` }}
                >
                  <Icon className="h-4 w-4 text-ink-0" strokeWidth={2.4} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-medium text-white/85">{g.name}</div>
                  <div className="truncate text-[11.5px] text-white/30">{g.tagline || theme.label}</div>
                </div>
                <button onClick={() => setDraft(g)} className="rounded-xl p-2 text-white/30 transition hover:bg-white/5 hover:text-white/80">
                  <Sparkles className="h-4 w-4" />
                </button>
                <button onClick={() => void remove(g.id)} className="rounded-xl p-2 text-white/30 transition hover:bg-white/5 hover:text-rose-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
          {games.length === 0 && <p className="text-[13px] text-white/30">还没有游戏项目</p>}
        </div>
      </div>

      <AnimatePresence>
        {draft && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="glass p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Box label="游戏名称 *">
                <input className="field" placeholder="如：三角洲行动" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              </Box>
              <Box label="一句话标语">
                <input className="field" placeholder="如：战术撤离 · 搜打撤一把梭" value={draft.tagline ?? ''} onChange={(e) => setDraft({ ...draft, tagline: e.target.value })} />
              </Box>
              <Box label="主题风格" hint="决定整站的配色与图标，可再用下方自定义颜色覆盖">
                <Select
                  options={THEMES.map((t) => ({ value: t.key, label: t.label }))}
                  value={draft.theme}
                  onChange={(v) => setDraft({ ...draft, theme: v, accent: '', accent2: '' })}
                />
              </Box>
              <Box label="封面图地址">
                <input className="field" placeholder="https://...（选填）" value={draft.cover ?? ''} onChange={(e) => setDraft({ ...draft, cover: e.target.value })} />
              </Box>
              <Box label="主色自定义" hint="留空则使用主题默认色">
                <div className="flex gap-2">
                  <input type="color" className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-white/10 bg-transparent p-1" value={getTheme(draft).accent} onChange={(e) => setDraft({ ...draft, accent: e.target.value })} />
                  <input className="field" placeholder={getTheme(draft).accent} value={draft.accent ?? ''} onChange={(e) => setDraft({ ...draft, accent: e.target.value })} />
                </div>
              </Box>
              <Box label="辅色自定义">
                <div className="flex gap-2">
                  <input type="color" className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-white/10 bg-transparent p-1" value={getTheme(draft).accent2} onChange={(e) => setDraft({ ...draft, accent2: e.target.value })} />
                  <input className="field" placeholder={getTheme(draft).accent2} value={draft.accent2 ?? ''} onChange={(e) => setDraft({ ...draft, accent2: e.target.value })} />
                </div>
              </Box>
            </div>

            <div className="mt-6 flex gap-3">
              <button onClick={() => void save()} disabled={saving} className={cn('btn-primary', saving && 'opacity-60')}>
                <Save className="h-4 w-4" />
                保存
              </button>
              <button onClick={() => setDraft(null)} className="btn-ghost">
                取消
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------ 主控制台 ------------------------------ */

type Tab = 'cups' | 'entries' | 'games';

export default function Admin() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>('cups');
  const [cups, setCups] = useState<Cup[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [draft, setDraft] = useState<Cup | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [tabPillColor, setTabPillColor] = useState(() => {
    if (typeof document === 'undefined') return '#4dd0e1';
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    return (raw.startsWith('#') && (raw.length === 7 || raw.length === 9)) ? raw : '#4dd0e1';
  });
  const tabRaf = useRef(0);

  useEffect(() => {
    tabRaf.current = requestAnimationFrame(() => {
      tabRaf.current = requestAnimationFrame(() => {
        if (typeof document === 'undefined') return;
        const raw = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
        setTabPillColor((raw.startsWith('#') && (raw.length === 7 || raw.length === 9)) ? raw : '#4dd0e1');
      });
    });
    return () => cancelAnimationFrame(tabRaf.current);
  }, [tab]);

  const TABS: Array<{ key: Tab; label: string }> = useMemo(
    () => [
      { key: 'cups', label: '杯赛管理' },
      { key: 'entries', label: '报名与名次' },
      { key: 'games', label: '游戏项目' },
    ],
    [],
  );

  /* tab 滑块：测量激活项位置后用 transform 驱动，避免 layoutId 引起的布局抖动 */
  const tabsRef = useRef<HTMLDivElement>(null);
  const tabBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [tabPill, setTabPill] = useState<{ x: number; width: number } | null>(null);

  const measureTab = useCallback(() => {
    const idx = TABS.findIndex((t) => t.key === tab);
    const el = idx >= 0 ? tabBtnRefs.current[idx] : null;
    if (!el || !tabsRef.current) return;
    setTabPill({ x: el.offsetLeft, width: el.offsetWidth });
  }, [tab, TABS]);

  useLayoutEffect(() => {
    measureTab();
  }, [measureTab]);

  useEffect(() => {
    window.addEventListener('resize', measureTab);
    return () => window.removeEventListener('resize', measureTab);
  }, [measureTab]);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [c, g] = await Promise.all([db.getCups(), db.getGames()]);
      setCups(c);
      setGames(g);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void db.isAdmin().then(setAuthed);
  }, []);

  useEffect(() => {
    if (authed) void reload();
  }, [authed, reload]);

  async function save() {
    if (!draft) return;
    if (!draft.title.trim()) {
      window.alert('先给杯赛起个名字');
      return;
    }
    setSaving(true);
    try {
      await db.adminSaveCup(draft);
      setDraft(null);
      await reload();
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm('删除后该杯赛的所有报名记录也会一并删除，确定？')) return;
    await db.adminDeleteCup(id);
    setDraft(null);
    await reload();
  }

  async function seed() {
    if (!window.confirm('将写入 4 个游戏项目、4 届示例杯赛和 20 条报名记录，确定？')) return;
    setSeeding(true);
    try {
      await db.adminSeedData();
      await reload();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : '填充失败，请重试');
    } finally {
      setSeeding(false);
    }
  }

  if (authed === null) {
    return (
      <div className="mx-auto max-w-3xl px-2 pt-24">
        <div className="glass h-64 animate-pulse" />
      </div>
    );
  }

  if (!authed) return <Login onOk={() => setAuthed(true)} />;

  return (
    <>
      <Aurora />

      <section className="mx-auto max-w-6xl px-2 pb-6 pt-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">后台管理</h1>
            <p className="mt-1.5 text-[13px] text-white/40">发布杯赛、查看报名、录入名次，改完点保存即刻生效</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="chip">
              {db.mode === 'supabase' ? <Cloud className="h-3.5 w-3.5" /> : <Database className="h-3.5 w-3.5" />}
              {db.mode === 'supabase' ? '云端数据库' : '本地演示数据'}
            </span>
            <Link to="/" className="btn-soft px-4 py-2.5 text-[12.5px]">
              看前台
            </Link>
            <button
              className="btn-soft px-4 py-2.5 text-[12.5px]"
              onClick={async () => {
                await db.signOut();
                setAuthed(false);
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
              退出
            </button>
          </div>
        </div>

        <div ref={tabsRef} className="relative mt-7 flex gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] p-1 backdrop-blur-xl sm:w-fit">
          {tabPill && (
            <motion.span
              aria-hidden
              className="pointer-events-none absolute left-0 top-0 rounded-full"
              style={{ height: tabPill.width ? 'calc(100% - 8px)' : 0, marginTop: 4, zIndex: 0 }}
              initial={false}
              animate={{
                x: tabPill.x,
                width: tabPill.width,
                backgroundColor: tabPillColor,
                boxShadow: `0 8px 28px -10px ${tabPillColor}66`,
              }}
              transition={{
                x: { type: 'spring', stiffness: 420, damping: 34 },
                width: { type: 'spring', stiffness: 420, damping: 34 },
                backgroundColor: { duration: 0.45, ease: 'easeInOut' },
              }}
            />
          )}
          {TABS.map((t, i) => (
            <button
              key={t.key}
              ref={(el) => {
                tabBtnRefs.current[i] = el;
              }}
              onClick={() => setTab(t.key)}
              className={cn(
                'relative z-10 flex-1 rounded-full px-5 py-2.5 text-[13px] font-medium transition-colors duration-300 sm:flex-none',
                tab === t.key ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]' : 'text-white/50 hover:text-white/85',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {db.mode === 'local' && (
        <section className="mx-auto max-w-6xl px-2">
          <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] px-5 py-3.5 text-[12.5px] leading-relaxed text-amber-200/75">
            当前是本地演示模式，数据只保存在这台浏览器。配置 <code className="mx-1 rounded bg-black/40 px-1.5 py-0.5">.env</code> 里的
            Supabase 地址与密钥并重启后，数据就会存到云端、群友也能真实报名（详见 README）。
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-2 py-6">
        {!loading && cups.length === 0 && (
          <div className="glass mb-5 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-[15px] font-semibold text-white/90">数据库还是空的</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-white/40">
                一键写入 4 个游戏项目 + 4 届示例杯赛（含历史成绩与获奖者），先看到完整效果，之后随便改、随便删。
              </p>
            </div>
            <button onClick={() => void seed()} disabled={seeding} className={cn('btn-primary shrink-0', seeding && 'opacity-60')}>
              {seeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              一键填充示例数据
            </button>
          </div>
        )}

        {loading ? (
          <div className="glass h-72 animate-pulse" />
        ) : tab === 'cups' ? (
          <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
            <div className="space-y-2.5">
              <button
                onClick={() => setDraft(emptyCup(games[0]?.id ?? ''))}
                className="btn-primary w-full"
              >
                <Plus className="h-4 w-4" />
                新建杯赛
              </button>
              <div className="space-y-2">
                {cups.map((c) => {
                  const game = games.find((g) => g.id === c.game_id);
                  const theme = getTheme(game);
                  return (
                    <button
                      key={c.id}
                      onClick={() => setDraft(JSON.parse(JSON.stringify(c)) as Cup)}
                      className={cn(
                        'w-full rounded-2xl border px-4 py-3 text-left transition-all duration-300',
                        draft?.id === c.id
                          ? 'border-white/20 bg-white/[0.07]'
                          : 'border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.05]',
                      )}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: theme.accent }} />
                        <span className="truncate text-[13px] font-medium text-white/85">{c.title || '（未命名）'}</span>
                      </div>
                      <div className="mt-1 text-[11px] text-white/30">
                        {CUP_STATUS_TEXT[c.status]} · {game?.name ?? '未指定游戏'}
                      </div>
                    </button>
                  );
                })}
                {cups.length === 0 && <p className="px-2 py-4 text-[12.5px] text-white/30">还没有杯赛，点上面新建</p>}
              </div>
            </div>

            <div>
              {draft ? (
                <CupEditor
                  draft={draft}
                  games={games}
                  onChange={setDraft}
                  onSave={() => void save()}
                  onDelete={() => void remove(draft.id)}
                  onCancel={() => setDraft(null)}
                  saving={saving}
                />
              ) : (
                <div className="glass flex flex-col items-center px-6 py-20 text-center">
                  <Trophy className="h-9 w-9 text-white/15" />
                  <p className="mt-4 text-[13.5px] text-white/40">左侧选一场杯赛编辑，或者新建一场</p>
                </div>
              )}
            </div>
          </div>
        ) : tab === 'entries' ? (
          <EntriesPanel cups={cups} />
        ) : (
          <GamesPanel games={games} onReload={() => void reload()} />
        )}
      </section>
    </>
  );
}
