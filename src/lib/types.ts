export type CupStatus = 'draft' | 'signup' | 'ongoing' | 'ended';

export const CUP_STATUS_TEXT: Record<CupStatus, string> = {
  draft: '草稿',
  signup: '报名中',
  ongoing: '进行中',
  ended: '已结束',
};

export interface Game {
  id: string;
  name: string;
  /** 主题 key，决定整站配色；未知 key 回落到通用主题 */
  theme: string;
  accent?: string;
  accent2?: string;
  tagline?: string;
  cover?: string;
  created_at?: string;
}

export interface Prize {
  rank: number;
  title: string;
  desc?: string;
  image?: string;
}

export interface CustomField {
  key: string;
  label: string;
  required?: boolean;
  placeholder?: string;
}

export interface Cup {
  id: string;
  game_id: string;
  title: string;
  subtitle?: string;
  description?: string;
  cover?: string;
  status: CupStatus;
  format?: string;
  rules: string[];
  prizes: Prize[];
  custom_fields: CustomField[];
  signup_deadline?: string;
  event_start?: string;
  max_slots?: number;
  created_at?: string;
}

/** 前台展示用的报名条目（不含 QQ，保护隐私） */
export interface PublicEntry {
  id: string;
  cup_id: string;
  nickname: string;
  game_uid?: string;
  note?: string;
  extra?: Record<string, string>;
  rank?: number | null;
  created_at?: string;
}

export interface Registration extends PublicEntry {
  qq: string;
}

export interface RegisterInput {
  qq: string;
  nickname: string;
  game_uid?: string;
  note?: string;
  extra?: Record<string, string>;
}

export interface DataSource {
  mode: 'supabase' | 'local';
  getGames(): Promise<Game[]>;
  getCups(): Promise<Cup[]>;
  getCup(id: string): Promise<Cup | null>;
  getEntries(cupId: string): Promise<PublicEntry[]>;
  register(cupId: string, payload: RegisterInput): Promise<void>;
  countEntries(cupIds: string[]): Promise<Record<string, number>>;

  /* ---------- 后台 ---------- */
  isAdmin(): Promise<boolean>;
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  adminListRegistrations(cupId: string): Promise<Registration[]>;
  adminSaveCup(cup: Cup): Promise<Cup>;
  adminDeleteCup(id: string): Promise<void>;
  adminSaveGame(game: Game): Promise<Game>;
  adminDeleteGame(id: string): Promise<void>;
  adminSetRank(registrationId: string, rank: number | null): Promise<void>;
  adminDeleteRegistration(id: string): Promise<void>;
  /** 一键填充示例数据（游戏 + 杯赛 + 报名记录），用于空库快速起步 */
  adminSeedData(): Promise<void>;
}
