import type { Cup, Game, Registration } from './types';

const DAY = 86400_000;
const at = (offsetDays: number, hour = 20) => {
  const d = new Date(Date.now() + offsetDays * DAY);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
};

export const seedGames: Game[] = [
  {
    id: 'g-delta',
    name: '三角洲行动',
    theme: 'delta',
    tagline: '战术撤离 · 搜打撤一把梭',
    created_at: at(-120),
  },
  {
    id: 'g-elden',
    name: '艾尔登法环',
    theme: 'elden',
    tagline: '交界地决斗 · 只拼操作',
    created_at: at(-118),
  },
  {
    id: 'g-tavern',
    name: '酒馆战棋',
    theme: 'tavern',
    tagline: '八人混战 · 运气也是实力',
    created_at: at(-116),
  },
  {
    id: 'g-lostark',
    name: '命运方舟',
    theme: 'lostark',
    tagline: '军团长竞速 · 团队协作',
    created_at: at(-114),
  },
];

export const seedCups: Cup[] = [
  {
    id: 'c-delta-1',
    game_id: 'g-delta',
    title: '三角洲行动 · 零号大坝 Solo 杯',
    subtitle: '第一季 · 群主悬赏，谁先摸到大红谁赢',
    description:
      '单人搜打撤积分赛，共 5 局，按累计带出价值 + 击杀积分排名。零号大坝 / 长弓溪谷轮流开，禁组队、禁语音报点。',
    status: 'signup',
    format: '单人积分赛 · 5 局累计',
    rules: [
      '仅限本群成员报名，报名填写的 QQ 号必须与群内一致',
      '单排进入，禁止与任何未报名玩家组队或互报点位',
      '每局限时 25 分钟，超时未撤离按已搜刮价值的 50% 计分',
      '每击杀 1 名干员 +200 分，撤离成功额外 +500 分',
      '禁止使用任何第三方辅助、宏、透视，发现即取消全部成绩',
      '比赛当天提前 15 分钟进群集合，迟到 10 分钟视为弃权',
    ],
    prizes: [
      { rank: 1, title: '战令豪华版 + 群内「大坝之王」专属头衔', desc: '另赠群主私房红包一份' },
      { rank: 2, title: '30 Q 币 + 亚军专属头衔' },
      { rank: 3, title: '15 Q 币 + 季军专属头衔' },
      { rank: 4, title: '参与奖 · 群红包一个', desc: '完赛即可领取' },
    ],
    custom_fields: [{ key: 'zone', label: '常用大区', required: false, placeholder: '如：微信区 / QQ 区' }],
    signup_deadline: at(4, 21),
    event_start: at(5, 20),
    max_slots: 32,
    created_at: at(-3),
  },
  {
    id: 'c-tavern-1',
    game_id: 'g-tavern',
    title: '酒馆战棋 · 双人乱斗邀请赛',
    subtitle: '第二季 · 抽签分队，八人开局',
    status: 'ongoing',
    format: '双人组队 · 三轮积分',
    description: '抽签两两配对，三轮对局按最终名次换算积分，队友积分合并计入总分。',
    rules: [
      '两人一组，抽签决定队友，不接受自主组队',
      '三轮对局，每轮按最终名次积分：第一名 10 分，第二名 8 分，以此类推',
      '中途掉线需在 3 分钟内重连，超时该轮计 0 分',
      '禁止代打，一经发现全队取消资格',
    ],
    prizes: [
      { rank: 1, title: '双人战棋礼包 ×2 + 冠军头衔' },
      { rank: 2, title: '20 Q 币 ×2' },
      { rank: 3, title: '10 Q 币 ×2' },
    ],
    custom_fields: [{ key: 'rank', label: '当前段位', required: false, placeholder: '如：6000 分' }],
    signup_deadline: at(-1, 20),
    event_start: at(0, 20),
    max_slots: 8,
    created_at: at(-10),
  },
  {
    id: 'c-elden-1',
    game_id: 'g-elden',
    title: '艾尔登法环 · 褪色者决斗杯',
    subtitle: '第一季 · 王城罗德尔斗技场',
    status: 'ended',
    format: '单败淘汰 · BO3',
    description: '斗技场单挑赛，等级 150 上限，禁用一切回复类祷告与仿身泪滴。',
    rules: [
      '角色等级统一压至 150，武器强化上限 +25 / +10',
      '禁用仿身泪滴及所有召唤物，禁用大卢恩',
      '每场 BO3，决赛 BO5',
      '禁用血瓶以外的任何回复手段',
    ],
    prizes: [
      { rank: 1, title: '黄金树主题周边 + 「艾尔登之王」头衔' },
      { rank: 2, title: '50 Q 币' },
      { rank: 3, title: '30 Q 币' },
    ],
    custom_fields: [],
    signup_deadline: at(-26, 21),
    event_start: at(-25, 20),
    created_at: at(-40),
  },
  {
    id: 'c-lostark-1',
    game_id: 'g-lostark',
    title: '命运方舟 · 军团长竞速赛',
    subtitle: '第一季 · 四队同开抢首杀',
    status: 'ended',
    format: '四人小队 · 竞速',
    description: '四人小队挑战「瓦尔坦」，按通关用时排名，装等上限 1490。',
    rules: ['四人小队，装等上限 1490', '按通关用时排名，团灭三次即淘汰', '禁止使用外部增益道具'],
    prizes: [
      { rank: 1, title: '方舟月卡 ×4 + 「首杀队」头衔' },
      { rank: 2, title: '30 Q 币 ×4' },
      { rank: 3, title: '20 Q 币 ×4' },
    ],
    custom_fields: [],
    signup_deadline: at(-56, 21),
    event_start: at(-55, 20),
    created_at: at(-70),
  },
];

export const seedRegistrations: Registration[] = [
  // 三角洲 · 报名中
  { id: 'r1', cup_id: 'c-delta-1', qq: '10001', nickname: '老王', game_uid: 'LaoWang#5210', note: '半年没摸枪了，来送', created_at: at(-2) },
  { id: 'r2', cup_id: 'c-delta-1', qq: '10002', nickname: '阿伟', game_uid: 'AWei#7788', note: '带出价值稳前三', created_at: at(-2) },
  { id: 'r3', cup_id: 'c-delta-1', qq: '10003', nickname: '豆腐脑', game_uid: 'DouFu#3321', note: '', created_at: at(-1) },
  { id: 'r4', cup_id: 'c-delta-1', qq: '10004', nickname: '咸鱼翻身', game_uid: 'XianYu#9012', note: '只打长弓溪谷', created_at: at(-1) },
  { id: 'r5', cup_id: 'c-delta-1', qq: '10005', nickname: '夜枭', game_uid: 'YeXiao#4455', note: '求组队（不是）', created_at: at(-0.4) },

  // 酒馆战棋 · 进行中
  { id: 'r6', cup_id: 'c-tavern-1', qq: '20001', nickname: '棋圣', game_uid: 'QiSheng#CN1', note: '运气也是实力', created_at: at(-8) },
  { id: 'r7', cup_id: 'c-tavern-1', qq: '20002', nickname: '小鱼干', game_uid: 'Fish#CN2', note: '', created_at: at(-8) },
  { id: 'r8', cup_id: 'c-tavern-1', qq: '20003', nickname: '三连败', game_uid: 'Lose3#CN3', note: '求放过', created_at: at(-7) },
  { id: 'r9', cup_id: 'c-tavern-1', qq: '20004', nickname: '奶茶三分糖', game_uid: 'Naicha#CN4', note: '', created_at: at(-7) },
  { id: 'r10', cup_id: 'c-tavern-1', qq: '20005', nickname: '摸鱼中', game_uid: 'MoYu#CN5', note: '', created_at: at(-6) },
  { id: 'r11', cup_id: 'c-tavern-1', qq: '20006', nickname: '大眼睛', game_uid: 'BigEye#CN6', note: '', created_at: at(-6) },

  // 艾尔登法环 · 已结束
  { id: 'r12', cup_id: 'c-elden-1', qq: '30001', nickname: '褪色者老王', game_uid: 'Tarnished#001', note: '只玩大剑', rank: 1, created_at: at(-38) },
  { id: 'r13', cup_id: 'c-elden-1', qq: '30002', nickname: '血刀', game_uid: 'BloodBlade#002', note: '', rank: 2, created_at: at(-38) },
  { id: 'r14', cup_id: 'c-elden-1', qq: '30003', nickname: '月光大剑', game_uid: 'Moonveil#003', note: '', rank: 3, created_at: at(-37) },
  { id: 'r15', cup_id: 'c-elden-1', qq: '30004', nickname: '龟壳流', game_uid: 'Turtle#004', note: '苟到决赛', rank: 4, created_at: at(-37) },
  { id: 'r16', cup_id: 'c-elden-1', qq: '30005', nickname: '小红帽', game_uid: 'RedHood#005', note: '', rank: null, created_at: at(-36) },

  // 命运方舟 · 已结束
  { id: 'r17', cup_id: 'c-lostark-1', qq: '40001', nickname: '首杀队·队长', game_uid: 'ArkLead#01', note: '', rank: 1, created_at: at(-68) },
  { id: 'r18', cup_id: 'c-lostark-1', qq: '40002', nickname: '圣骑不奶', game_uid: 'ArkPaladin#02', note: '', rank: 2, created_at: at(-68) },
  { id: 'r19', cup_id: 'c-lostark-1', qq: '40003', nickname: '枪术大师', game_uid: 'ArkGunner#03', note: '', rank: 3, created_at: at(-67) },
  { id: 'r20', cup_id: 'c-lostark-1', qq: '40004', nickname: '摸鱼奶妈', game_uid: 'ArkHealer#04', note: '', rank: null, created_at: at(-67) },
];
