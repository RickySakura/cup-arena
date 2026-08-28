# 群杯赛 Arena

给 QQ 群用的杯赛发布 / 报名 / 战绩展示网站，配合一个开箱即用的后台，群主一个人就能玩转。

- **前台**：展示当前杯赛的规则、奖品、倒计时，群友填 QQ 号 + 群昵称 + 游戏内 ID 即可报名；历史杯赛的冠军与奖品全部归档可查。
- **后台**（`/admin`）：口令进入，表单化发布杯赛、查看报名名单、下拉选名次、一键发布成绩。
- **视觉**：深色玻璃拟态 + Apple 式缓动动效，每个游戏一套主题色，切到哪个杯赛整站配色跟着变。
- **部署**：纯静态，推送到 GitHub 后自动发布到 GitHub Pages。

---

## 一、本地跑起来

```bash
npm install
npm run dev
```

打开 http://localhost:5173 即可。**没有配置 Supabase 时也能完整浏览**，内置了一套演示数据（4 个游戏、4 届杯赛、含历史成绩），数据存在浏览器本地，随便点不心疼。

演示后台口令：`888888`（只有本地演示模式有效）

---

## 二、接上 Supabase（让群友能真实报名）

不配也能用，配了才会真正把报名数据存到云端。三步：

### 1. 建项目并拿到密钥

1. 打开 [supabase.com](https://supabase.com) 新建项目（免费额度完全够用）
2. 进入 **Project Settings → API**
3. 复制 `Project URL` 和 `anon public` 这两个值

### 2. 建表

打开 **SQL Editor → New query**，把 [`supabase/schema.sql`](./supabase/schema.sql) 的内容整段粘进去执行。

脚本会建好三张表（游戏 / 杯赛 / 报名）和一个脱敏视图，并把权限配成：
- 匿名访客：能看杯赛、能提交报名，**看不到别人的 QQ 号**
- 登录管理员：能看全部信息并增删改

### 3. 创建管理员账号

进入 **Authentication → Users → Add user**，填一个邮箱和密码，勾选 **Auto Confirm User**。
这个密码就是后台的登录口令，邮箱要填到下面的环境变量里。

### 4. 填环境变量

复制 `.env.example` 为 `.env`：

```bash
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_ADMIN_EMAIL=你刚才填的邮箱
```

重启 `npm run dev`，页面底部数据源会显示「Supabase 云数据库」，说明接上了。

> `anon key` 本来就是设计给前端用的，配合脚本里的行级安全策略，泄露也不会被人改数据。

---

## 三、发布到 GitHub Pages

1. 把代码推到 GitHub 仓库（默认分支 `main`）
2. 仓库 **Settings → Pages → Source** 选 **GitHub Actions**
3. 仓库 **Settings → Secrets and variables → Actions** 添加三个变量（内容同上面的 `.env`）：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_ADMIN_EMAIL`
4. 推送一次，`.github/workflows/deploy.yml` 会自动构建并发布，完成后 Pages 页面会给网址

网址形如 `https://<用户名>.github.io/<仓库名>/`，把这个链接发到群里就行。后续只要 `git push`，网站自动更新。

不配那三个 Secret 也能发布，只是会跑在演示数据模式下。

---

## 四、后台怎么用

访问 `https://你的网址/#/admin`，输口令进入，三个页签：

### 杯赛管理
左侧选杯赛 / 点「新建杯赛」，右侧填：

| 区域 | 说明 |
| --- | --- |
| 名称、副标题、简介 | 副标题是勾人报名的那句话 |
| 关联游戏 | 决定这张卡片的主题配色和图标 |
| 状态 | 草稿 / 报名中 / 进行中 / 已结束，**只有「报名中」才开放报名** |
| 报名截止、开赛时间 | 前台会自动显示倒计时 |
| 名额上限 | 留空不限，满了自动显示「名额已满」 |
| 规则 | 一行一条，前台自动编号 |
| 奖品设置 | 名次 + 奖品名 + 说明 + 图片，1/2/3 名会渲染成金银铜领奖台 |
| 额外报名字段 | QQ、群昵称、游戏内 ID、备注是固定的，这里加比如「常用大区」「当前段位」 |

改完点「保存并发布」，前台立刻更新。

### 报名与名次
选一场杯赛 → 看到所有人的 QQ、群昵称、游戏 ID、备注 → 在「名次」下拉里直接选第几名（改动即时保存）→ 打完点「结束并发布成绩」，前台就会展示领奖台和最终排名，并自动归档到「历史战绩」。

> 成绩在结束前是**不公开**的，只有你在后台看得到。

### 游戏项目
新增游戏，选主题（三角洲 / 艾尔登法环 / 酒馆战棋 / 命运方舟 / 通用），也可以用取色器自定义主色辅色，整站配色立刻跟着变。新增的游戏在发布杯赛时就能选。

---

## 五、目录结构

```
src/
├─ pages/
│  ├─ Home.tsx       首页：Hero 倒计时、杯赛卡片、游戏项目、最近战报
│  ├─ CupDetail.tsx  杯赛详情：规则、已报名名单、奖品领奖台、报名表单、最终排名
│  ├─ History.tsx    历史战绩：冠军堂、每届领奖台与完整榜单
│  └─ Admin.tsx      后台：杯赛管理 / 报名与名次 / 游戏项目
├─ components/       Aurora 背景、Reveal 动效、CupCard、PrizePodium、SignupForm、Countdown
├─ lib/
│  ├─ data.ts        数据层：Supabase 与本地演示双实现，未配置时自动降级
│  ├─ themes.ts      游戏主题（配色 + 图标）
│  ├─ types.ts       数据模型
│  └─ seed.ts        演示数据
└─ supabase/schema.sql  数据库建表与权限脚本
```

## 六、常用命令

```bash
npm run dev        # 本地开发
npm run build      # 生产构建（含类型检查）
npm run typecheck  # 只跑类型检查
npm run preview    # 预览构建产物
```
