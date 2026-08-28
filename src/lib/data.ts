import type {
  Cup,
  CupStatus,
  CustomField,
  DataSource,
  Game,
  Prize,
  PublicEntry,
  Registration,
} from './types';
import { ADMIN_EMAIL, getClient, isSupabaseConfigured } from './supabase';
import { seedCups, seedGames, seedRegistrations } from './seed';
import { uid } from './utils';

/* ------------------------------------------------------------------ */
/* 本地演示数据源：未配置 Supabase 时使用，数据存在浏览器 localStorage   */
/* ------------------------------------------------------------------ */

const LS = {
  games: 'cuparena.games',
  cups: 'cuparena.cups',
  regs: 'cuparena.registrations',
  admin: 'cuparena.admin',
};

const DEMO_PASSWORD = (import.meta.env.VITE_ADMIN_PASSWORD ?? '888888').toString();

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

function localSource(): DataSource {
  return {
    mode: 'local',

    async getGames() {
      return read<Game[]>(LS.games, clone(seedGames));
    },
    async getCups() {
      return read<Cup[]>(LS.cups, clone(seedCups));
    },
    async getCup(id) {
      const cups = read<Cup[]>(LS.cups, clone(seedCups));
      return cups.find((c) => c.id === id) ?? null;
    },
    async getEntries(cupId) {
      const regs = read<Registration[]>(LS.regs, clone(seedRegistrations));
      return regs
        .filter((r) => r.cup_id === cupId)
        .sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''))
        .map(stripQQ);
    },
    async register(cupId, payload) {
      const regs = read<Registration[]>(LS.regs, clone(seedRegistrations));
      if (regs.some((r) => r.cup_id === cupId && r.qq === payload.qq.trim())) {
        throw new Error('这个 QQ 号已经报过名啦');
      }
      regs.push({
        id: uid(),
        cup_id: cupId,
        qq: payload.qq.trim(),
        nickname: payload.nickname.trim(),
        game_uid: payload.game_uid?.trim(),
        note: payload.note?.trim(),
        extra: payload.extra ?? {},
        rank: null,
        created_at: new Date().toISOString(),
      });
      write(LS.regs, regs);
    },
    async countEntries(cupIds) {
      const regs = read<Registration[]>(LS.regs, clone(seedRegistrations));
      const map: Record<string, number> = {};
      for (const id of cupIds) map[id] = regs.filter((r) => r.cup_id === id).length;
      return map;
    },

    async isAdmin() {
      return localStorage.getItem(LS.admin) === '1';
    },
    async signIn(email, password) {
      // 本地演示模式：支持预设的多账号，格式 email#password
      const accounts: Record<string, string> = {
        [ADMIN_EMAIL]: DEMO_PASSWORD,
        'admin2@cup.local': '888888',
        'admin3@cup.local': '666666',
      };
      if (!accounts[email] || accounts[email] !== password) {
        throw new Error('邮箱或密码不对');
      }
      localStorage.setItem(LS.admin, JSON.stringify({ email, at: Date.now() }));
    },
    async signOut() {
      localStorage.removeItem(LS.admin);
    },
    async adminListRegistrations(cupId) {
      const regs = read<Registration[]>(LS.regs, clone(seedRegistrations));
      return regs
        .filter((r) => r.cup_id === cupId)
        .sort((a, b) => (a.created_at ?? '').localeCompare(b.created_at ?? ''));
    },
    async adminSaveCup(cup) {
      const cups = read<Cup[]>(LS.cups, clone(seedCups));
      const idx = cups.findIndex((c) => c.id === cup.id);
      const next = { ...cup, created_at: cup.created_at ?? new Date().toISOString() };
      if (idx >= 0) cups[idx] = next;
      else cups.unshift(next);
      write(LS.cups, cups);
      return next;
    },
    async adminDeleteCup(id) {
      write(LS.cups, read<Cup[]>(LS.cups, clone(seedCups)).filter((c) => c.id !== id));
      write(
        LS.regs,
        read<Registration[]>(LS.regs, clone(seedRegistrations)).filter((r) => r.cup_id !== id),
      );
    },
    async adminSaveGame(game) {
      const games = read<Game[]>(LS.games, clone(seedGames));
      const idx = games.findIndex((g) => g.id === game.id);
      if (idx >= 0) games[idx] = game;
      else games.push(game);
      write(LS.games, games);
      return game;
    },
    async adminDeleteGame(id) {
      write(LS.games, read<Game[]>(LS.games, clone(seedGames)).filter((g) => g.id !== id));
    },
    async adminSetRank(registrationId, rank) {
      const regs = read<Registration[]>(LS.regs, clone(seedRegistrations));
      const target = regs.find((r) => r.id === registrationId);
      if (target) target.rank = rank;
      write(LS.regs, regs);
    },
    async adminDeleteRegistration(id) {
      write(
        LS.regs,
        read<Registration[]>(LS.regs, clone(seedRegistrations)).filter((r) => r.id !== id),
      );
    },
    async adminSeedData() {
      write(LS.games, clone(seedGames));
      write(LS.cups, clone(seedCups));
      write(LS.regs, clone(seedRegistrations));
    },
  };
}

/* ------------------------------------------------------------------ */
/* Supabase 数据源                                                      */
/* ------------------------------------------------------------------ */

function parseArray<T>(value: unknown): T[] {
  if (Array.isArray(value)) return value as T[];
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

function toGame(r: Row): Game {
  return {
    id: r.id,
    name: r.name,
    theme: r.theme ?? 'arena',
    accent: r.accent ?? undefined,
    accent2: r.accent2 ?? undefined,
    tagline: r.tagline ?? undefined,
    cover: r.cover ?? undefined,
    created_at: r.created_at ?? undefined,
  };
}

function toCup(r: Row): Cup {
  return {
    id: r.id,
    game_id: r.game_id ?? '',
    title: r.title,
    subtitle: r.subtitle ?? undefined,
    description: r.description ?? undefined,
    cover: r.cover ?? undefined,
    status: (r.status as CupStatus) ?? 'draft',
    format: r.format ?? undefined,
    rules: parseArray<string>(r.rules),
    prizes: parseArray<Prize>(r.prizes),
    custom_fields: parseArray<CustomField>(r.custom_fields),
    signup_deadline: r.signup_deadline ?? undefined,
    event_start: r.event_start ?? undefined,
    max_slots: r.max_slots ?? undefined,
    created_at: r.created_at ?? undefined,
  };
}

function toEntry(r: Row): PublicEntry {
  return {
    id: r.id,
    cup_id: r.cup_id,
    nickname: r.nickname,
    game_uid: r.game_uid ?? undefined,
    note: r.note ?? undefined,
    extra: (r.extra as Record<string, string>) ?? {},
    rank: r.rank ?? null,
    created_at: r.created_at ?? undefined,
  };
}

function toRegistration(r: Row): Registration {
  return { ...toEntry(r), qq: r.qq ?? '' };
}

function cupPayload(cup: Cup): Row {
  return {
    id: cup.id,
    game_id: cup.game_id || null,
    title: cup.title,
    subtitle: cup.subtitle ?? null,
    description: cup.description ?? null,
    cover: cup.cover ?? null,
    status: cup.status,
    format: cup.format ?? null,
    rules: cup.rules ?? [],
    prizes: cup.prizes ?? [],
    custom_fields: cup.custom_fields ?? [],
    signup_deadline: cup.signup_deadline ?? null,
    event_start: cup.event_start ?? null,
    max_slots: cup.max_slots ?? null,
  };
}

function unwrap<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

function supabaseSource(): DataSource {
  return {
    mode: 'supabase',

    async getGames() {
      const client = await getClient();
      const rows = unwrap<Row[]>(await client.from('games').select('*').order('created_at'));
      return rows.map(toGame);
    },
    async getCups() {
      const client = await getClient();
      const rows = unwrap<Row[]>(await client.from('cups').select('*').order('created_at', { ascending: false }));
      return rows.map(toCup);
    },
    async getCup(id) {
      const client = await getClient();
      const row = unwrap<Row | null>(await client.from('cups').select('*').eq('id', id).maybeSingle());
      return row ? toCup(row) : null;
    },
    async getEntries(cupId) {
      const client = await getClient();
      const rows = unwrap<Row[]>(
        await client.from('public_entries').select('*').eq('cup_id', cupId).order('created_at'),
      );
      return rows.map(toEntry);
    },
    async register(cupId, payload) {
      const client = await getClient();
      const { error } = await client.from('registrations').insert({
        cup_id: cupId,
        qq: payload.qq.trim(),
        nickname: payload.nickname.trim(),
        game_uid: payload.game_uid?.trim() || null,
        note: payload.note?.trim() || null,
        extra: payload.extra ?? {},
      });
      if (error) {
        if (error.code === '23505' || /duplicate/i.test(error.message)) {
          throw new Error('这个 QQ 号已经报过名啦');
        }
        throw new Error(error.message);
      }
    },
    async countEntries(cupIds) {
      const map: Record<string, number> = {};
      for (const id of cupIds) map[id] = 0;
      if (!cupIds.length) return map;
      const client = await getClient();
      const rows = unwrap<Row[]>(await client.from('public_entries').select('cup_id').in('cup_id', cupIds));
      for (const r of rows) map[r.cup_id] = (map[r.cup_id] ?? 0) + 1;
      return map;
    },

    async isAdmin() {
      if (!isSupabaseConfigured) return false;
      const client = await getClient();
      const { data } = await client.auth.getSession();
      return !!data.session;
    },
    async signIn(email, password) {
      const client = await getClient();
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw new Error('邮箱或密码不对');
    },
    async signOut() {
      await (await getClient()).auth.signOut();
    },
    async adminListRegistrations(cupId) {
      const client = await getClient();
      const rows = unwrap<Row[]>(
        await client.from('registrations').select('*').eq('cup_id', cupId).order('created_at'),
      );
      return rows.map(toRegistration);
    },
    async adminSaveCup(cup) {
      const client = await getClient();
      const payload = cupPayload(cup);
      if (!cup.created_at) payload.created_at = new Date().toISOString();
      const rows = unwrap<Row[]>(await client.from('cups').upsert(payload).select());
      return toCup(rows[0]);
    },
    async adminDeleteCup(id) {
      const client = await getClient();
      unwrap(await client.from('cups').delete().eq('id', id));
    },
    async adminSaveGame(game) {
      const client = await getClient();
      const rows = unwrap<Row[]>(
        await client
          .from('games')
          .upsert({
            id: game.id,
            name: game.name,
            theme: game.theme,
            accent: game.accent || null,
            accent2: game.accent2 || null,
            tagline: game.tagline || null,
            cover: game.cover || null,
          })
          .select(),
      );
      return toGame(rows[0]);
    },
    async adminDeleteGame(id) {
      const client = await getClient();
      unwrap(await client.from('games').delete().eq('id', id));
    },
    async adminSetRank(registrationId, rank) {
      const client = await getClient();
      unwrap(await client.from('registrations').update({ rank }).eq('id', registrationId));
    },
    async adminDeleteRegistration(id) {
      const client = await getClient();
      unwrap(await client.from('registrations').delete().eq('id', id));
    },
    async adminSeedData() {
      const client = await getClient();
      const now = new Date().toISOString();

      // 演示数据用的是固定短 id，这里换成真正的 uuid 并建立新旧映射
      const gameIdMap: Record<string, string> = {};
      unwrap(
        await client.from('games').insert(
          seedGames.map((g) => {
            const id = uid();
            gameIdMap[g.id] = id;
            return {
              id,
              name: g.name,
              theme: g.theme,
              tagline: g.tagline ?? null,
              created_at: g.created_at ?? now,
            };
          }),
        ),
      );

      const cupIdMap: Record<string, string> = {};
      unwrap(
        await client.from('cups').insert(
          seedCups.map((c) => {
            const id = uid();
            cupIdMap[c.id] = id;
            return {
              ...cupPayload({ ...c, id, game_id: c.game_id ? gameIdMap[c.game_id] ?? '' : '' }),
              created_at: c.created_at ?? now,
            };
          }),
        ),
      );

      unwrap(
        await client.from('registrations').insert(
          seedRegistrations.map((r) => ({
            cup_id: cupIdMap[r.cup_id],
            qq: r.qq,
            nickname: r.nickname,
            game_uid: r.game_uid ?? null,
            note: r.note ?? null,
            extra: r.extra ?? {},
            rank: r.rank ?? null,
            created_at: r.created_at ?? now,
          })),
        ),
      );
    },
  };
}

function stripQQ(r: Registration): PublicEntry {
  const { qq: _qq, ...rest } = r;
  return rest;
}

export const db: DataSource = isSupabaseConfigured ? supabaseSource() : localSource();

export const demoPassword = DEMO_PASSWORD;
export { ADMIN_EMAIL } from './supabase';
