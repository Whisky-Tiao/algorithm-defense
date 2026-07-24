import { CANVAS_WIDTH, GRID_SIZE } from '../utils/constants.js';

const C = (gx, gy) => ({ x: gx * GRID_SIZE + GRID_SIZE / 2, y: gy * GRID_SIZE + GRID_SIZE / 2 });

export const LEVELS = [
  // ════════════════════════════════════════════════════════════
  // CHAPTER 1: 比特黎明 (The Bit-Bang) — Levels 1-3
  // ════════════════════════════════════════════════════════════

  // ── 1-1: Tutorial — Bit 塔入门 ──
  {
    id: 1,
    chapter: 1,
    type: 'tutorial',
    title: '比特黎明',
    subtitle: 'Chapter 1-1 · The Bit-Bang',
    intro: '内存总线中出现了原始数据损坏。G_CC 长老将指引你部署第一座 Bit 塔。',
    maxSlots: 8,
    pressureLimit: 10,
    lives: 20,
    cardSlots: 1,
    availableTowers: ['Bit'],
    availableModifiers: [],
    lockedDeck: [{ id: 'Bit', isMod: false }],
    enemyIntel: null,
    path: [
      { x: 0, y: 260 },
      C(7, 6), C(7, 10), C(16, 10), C(16, 6),
      { x: CANVAS_WIDTH, y: 260 },
    ],
    codePathNodes: [
      { kind: 'in', label: 'input stream', ...C(2, 6) },
      { kind: 'loop', label: 'scan loop', ...C(7, 6) },
      { kind: 'process', label: 'process()', ...C(16, 10) },
      { kind: 'out', label: 'output core', ...C(22, 6) },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: '点击下方卡片栏的 Bit 塔，再点击地图放置。Bit 是最基础也最稳定的防御塔。',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 4, interval: 1.2, hp: 35, speed: 50 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '太棒了！塔会自动 360° 追踪 Bug。点击已放置的塔可以切换优先策略。',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 3, interval: 0.9, hp: 30, speed: 55 },
          { type: 'CharBug', variant: '0', count: 3, interval: 1.2, hp: 50, speed: 45 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '最后一波！部署更多 Bit 塔守住防线！',
        enemies: [
          { type: 'CharBug', variant: '?', count: 4, interval: 1.0, hp: 60, speed: 60 },
          { type: 'CharBug', variant: 'a', count: 4, interval: 0.7, hp: 35, speed: 55 },
        ],
      },
    ],
    unlockReward: {
      towers: ['Bit'],
      modifiers: [],
      title: 'Bit 比特塔',
      subtitle: '新防御塔解锁！',
    },
    chapterEnd: false,
  },

  // ── 1-2: Tutorial — ++ 自增运算符 ──
  {
    id: 2,
    chapter: 1,
    type: 'tutorial',
    title: '自增之谜',
    subtitle: 'Chapter 1-2 · The Mystery of ++',
    intro: 'G_CC 将揭示 ++ 运算符的威力——以及它可能导致 Integer Overflow 的危险。',
    maxSlots: 12,
    lives: 20,
    cardSlots: 2,
    availableTowers: ['Bit'],
    availableModifiers: ['Increment'],
    lockedDeck: [
      { id: 'Bit', isMod: false },
      { id: 'Increment', isMod: true },
    ],
    enemyIntel: null,
    path: [
      { x: 0, y: 300 },
      C(5, 7), C(5, 3), C(12, 3), C(12, 11),
      C(19, 11),
      { x: CANVAS_WIDTH, y: 460 },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: '选中 Bit 塔 → 点击 ++ 词条卡片 → 应用到塔上！伤害 +6，注入溢出计数器加速 Boss 击杀。',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 6, interval: 0.8, hp: 35, speed: 55 },
        ],
      },
      {
        delayBeforeWave: 4,
        hint: '++ 词条让 Bit 塔每次攻击伤害 +6！栈溢出虫速度快，优先消灭。',
        enemies: [
          { type: 'CharBug', variant: '0', count: 4, interval: 1.0, hp: 60, speed: 50 },
          { type: 'StackOverflowBug', variant: 'SO', count: 2, interval: 1.5, hp: 45, speed: 70 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '注意 HUD 的复杂度槽——每个塔和词条都占用算力！每个塔最多挂载 2 个词条。',
        enemies: [
          { type: 'CharBug', variant: '?', count: 5, interval: 0.7, hp: 55, speed: 60 },
          { type: 'StackOverflowBug', variant: 'SO', count: 3, interval: 1.0, hp: 50, speed: 70 },
        ],
      },
    ],
    unlockReward: {
      towers: ['QuickIndex'],
      modifiers: ['Increment'],
      title: '++ 自增运算符',
      subtitle: '新词条解锁！',
    },
    chapterEnd: false,
  },

  // ── 1-3: Challenge — 溢出试炼 ──
  {
    id: 3,
    chapter: 1,
    type: 'challenge',
    title: '溢出试炼',
    subtitle: 'Chapter 1-3 · Overflow Trial',
    intro: '重复查询输入正在冲击查询节点。先观察这段慢代码，再决定是否建立索引来避免每次都逐个检查。',
    codeSnippet: {
      title: 'Repeated query bottleneck',
      language: 'cpp',
      before: [
        'for (int q = 0; q < Q; q++) {',
        '  int ans = 0;',
        '  for (int i = 0; i < N; i++) {',
        '    if (a[i] == query[q]) ans++;',
        '  }',
        '  cout << ans << "\\n";',
        '}',
      ],
      complexityBefore: 'O(NQ)',
      goal: '把重复线性扫描重构为一次建表 + 直接查询。',
    },
    refactorPrompt: {
      title: 'REFACTOR CHECKPOINT: query loop pressure spike',
      description: '第一波后，重复查询开始堆积。选择一次代码重构来决定后续运行压力。',
    },
    refactorChoices: [
      {
        id: 'build-index',
        label: 'Precompute frequency index',
        complexityAfter: 'O(N + Q)',
        result: 'accepted',
        description: '先扫描一次输入建立频率表，后续 query 可以直接定位。',
        effects: { pressureLimitBonus: 8 },
      },
      {
        id: 'sort-each-query',
        label: 'Sort before every query',
        complexityAfter: 'O(Q * N log N)',
        result: 'tle-risk',
        description: '每次查询前都排序会引入更多重复工作，压力不会真正下降。',
        effects: { pressureLimitBonus: 0 },
      },
    ],
    settlement: {
      acceptedTitle: 'ACCEPTED — Process exited with code 0',
      failedTitle: 'TIME LIMIT EXCEEDED — runtime pressure overflow',
      localReview: {
        accepted: '你把重复扫描重构成了 frequency index。后续 repeat 输入不再反复穿过整段 query loop，Runtime 压力被压住了。',
        failed: '程序仍在为每个 query 重复扫描输入。敌潮堆积代表 O(NQ) 在输入规模变大后失控，下一次应先建立索引。',
      },
    },
    maxSlots: 16,
    lives: 15,
    cardSlots: 2,
    availableTowers: ['Bit', 'QuickIndex'],
    availableModifiers: ['Increment'],
    lockedDeck: null,
    enemyIntel: {
      types: ['CharBug'],
      hints: [
        'repeat 输入会反复查询同一批 key',
        '逐个检查能打，但输入变多时 pressure 会明显升高',
        '快速索引塔像快递柜编号：记住位置后可以直接定位 repeat 输入',
      ],
    },
    path: [
      { x: 0, y: 180 },
      C(8, 4), C(8, 9), C(3, 9), C(3, 5),
      C(15, 5), C(15, 11), C(20, 11),
      { x: CANVAS_WIDTH, y: 460 },
    ],
    codePathNodes: [
      { kind: 'in', label: 'input stream', ...C(1, 4) },
      { kind: 'loop', label: 'query loop', ...C(8, 4) },
      { kind: 'index', label: 'index table', ...C(15, 5) },
      { kind: 'out', label: 'output core', ...C(22, 11) },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: 'repeat 输入开始出现：每个 query 都在重新扫描数组。观察 Runtime 压力，第一波后会出现重构机会。',
        enemies: [
          { type: 'CharBug', variant: 'keyA', count: 5, interval: 0.8, hp: 45, speed: 55, repeatedQuery: true, queryKey: 'A' },
          { type: 'CharBug', variant: 'keyB', count: 5, interval: 0.8, hp: 45, speed: 55, repeatedQuery: true, queryKey: 'B' },
        ],
      },
      {
        delayBeforeWave: 4,
        hint: '重复查询规模变大。快速索引塔对 repeat 输入造成 2x 伤害，像通过编号直接取包裹。',
        enemies: [
          { type: 'CharBug', variant: 'keyA', count: 8, interval: 0.45, hp: 50, speed: 60, repeatedQuery: true, queryKey: 'A' },
          { type: 'CharBug', variant: 'keyC', count: 6, interval: 0.55, hp: 50, speed: 60, repeatedQuery: true, queryKey: 'C' },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '混合输入：普通输入用 Bit 稳定处理，repeat 输入交给快速索引。',
        enemies: [
          { type: 'CharBug', variant: '?', count: 5, interval: 0.65, hp: 55, speed: 60 },
          { type: 'CharBug', variant: 'keyA', count: 8, interval: 0.45, hp: 60, speed: 62, repeatedQuery: true, queryKey: 'A' },
        ],
      },
    ],
    unlockReward: null,
    chapterEnd: true,
    nextChapter: 2,
  },

  // ════════════════════════════════════════════════════════════
  // CHAPTER 2: 逻辑秩序 (The Rule of Logic) — Levels 4-9
  // ════════════════════════════════════════════════════════════

  // ── 2-1: Tutorial — Variable 塔 + cout 词条 ──
  {
    id: 4,
    chapter: 2,
    type: 'tutorial',
    title: '变量初始化',
    subtitle: 'Chapter 2-1 · Variable Init',
    intro: 'Seg_Fault 捣蛋鬼登场！未初始化的变量充满了垃圾值。用 Variable 塔和 cout 词条清理它们。',
    maxSlots: 14,
    lives: 18,
    cardSlots: 3,
    availableTowers: ['Bit', 'Variable'],
    availableModifiers: ['Increment', 'cout'],
    lockedDeck: [
      { id: 'Bit', isMod: false },
      { id: 'Variable', isMod: false },
      { id: 'cout', isMod: true },
    ],
    enemyIntel: null,
    path: [
      { x: 0, y: 220 },
      C(5, 5), C(5, 10), C(10, 10), C(10, 3),
      C(15, 3), C(15, 12), C(20, 12),
      { x: CANVAS_WIDTH, y: 500 },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: 'Variable 塔：高伤单体输出 O(1)，cost=2。cout 词条：对栈/队列虫造成 2x 伤害。',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 5, interval: 0.8, hp: 40, speed: 55 },
          { type: 'StackOverflowBug', variant: 'SO', count: 3, interval: 1.2, hp: 45, speed: 70 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '给 Variable 塔挂载 cout 词条——对栈溢出虫造成 2x 伤害！',
        enemies: [
          { type: 'StackOverflowBug', variant: 'SO', count: 6, interval: 0.7, hp: 50, speed: 70 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '混合编队。Bit(高速) + Variable(高伤) + cout(2x伤害) 协同防守！',
        enemies: [
          { type: 'CharBug', variant: '0', count: 6, interval: 0.6, hp: 55, speed: 55 },
          { type: 'StackOverflowBug', variant: 'SO', count: 4, interval: 0.8, hp: 55, speed: 75 },
          { type: 'QueueUnderflowBug', variant: 'QU', count: 2, interval: 2.5, hp: 140, speed: 30 },
        ],
      },
    ],
    unlockReward: {
      towers: ['Variable'],
      modifiers: ['cout'],
      title: 'Variable 塔 & cout 词条',
      subtitle: '新防御塔 + 新词条解锁！',
    },
    chapterEnd: false,
  },

  // ── 2-2: Regular — Stack 栈塔 ──
  {
    id: 5,
    chapter: 2,
    type: 'regular',
    title: '栈之基础',
    subtitle: 'Chapter 2-2 · Stack Basics',
    intro: '学习 Stack 栈塔——LIFO 后进先出的 AOE 利器，优先攻击队尾 Bug。',
    maxSlots: 16,
    lives: 18,
    cardSlots: 3,
    availableTowers: ['Bit', 'Variable', 'Stack'],
    availableModifiers: ['Increment', 'cout'],
    lockedDeck: null,
    enemyIntel: null,
    path: [
      { x: 0, y: 300 },
      C(6, 7), C(6, 4), C(12, 4), C(12, 11),
      C(18, 11), C(18, 6),
      { x: CANVAS_WIDTH, y: 260 },
    ],
    waves: [
      {
        delayBeforeWave: 3,
        hint: 'Stack 塔优先攻击队尾 Bug，且附带 AOE 爆炸，专克栈溢出虫！',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 5, interval: 0.8, hp: 40, speed: 55 },
          { type: 'StackOverflowBug', variant: 'SO', count: 4, interval: 0.9, hp: 45, speed: 70 },
        ],
      },
      {
        delayBeforeWave: 4,
        hint: '在拐角后方部署 Stack 塔——AOE 爆炸可以覆盖整条路。',
        enemies: [
          { type: 'StackOverflowBug', variant: 'SO', count: 7, interval: 0.7, hp: 50, speed: 70 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '低速高血的队列下溢虫出现！Bit 塔高频输出 + cout 额外伤害。',
        enemies: [
          { type: 'QueueUnderflowBug', variant: 'QU', count: 3, interval: 2.5, hp: 140, speed: 30 },
          { type: 'CharBug', variant: '0', count: 5, interval: 0.6, hp: 55, speed: 55 },
        ],
      },
    ],
    unlockReward: {
      towers: ['Stack'],
      modifiers: [],
      title: 'Stack 栈塔',
      subtitle: '新防御塔解锁！',
    },
    chapterEnd: false,
  },

  // ── 2-3: Tutorial — IfElse + Sleep ──
  {
    id: 6,
    chapter: 2,
    type: 'tutorial',
    title: '分支与挂起',
    subtitle: 'Chapter 2-3 · Branch & Sleep',
    intro: 'Seg_Fault 制造了 while(true) 死循环！用 If-Else 分支和 Sleep 挂起夺回控制权。',
    maxSlots: 16,
    lives: 18,
    cardSlots: 4,
    availableTowers: ['Bit', 'Variable', 'Stack'],
    availableModifiers: ['Increment', 'cout', 'IfElse', 'Sleep'],
    lockedDeck: [
      { id: 'Bit', isMod: false },
      { id: 'Variable', isMod: false },
      { id: 'IfElse', isMod: true },
      { id: 'Sleep', isMod: true },
    ],
    enemyIntel: null,
    path: [
      { x: 0, y: 160 },
      C(10, 4), C(10, 10), C(4, 10), C(4, 5),
      C(16, 5), C(16, 12), C(22, 12),
      { x: CANVAS_WIDTH, y: 500 },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: '选中塔 → 点击 IfElse 词条卡片 → 切换残血优先 + 1.5x 暴击！',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 6, interval: 0.7, hp: 45, speed: 60 },
        ],
      },
      {
        delayBeforeWave: 4,
        hint: '给塔挂载 Sleep 词条：每次命中减速 Bug 50%，持续 2 秒！注意：Sleep 对内存泄漏虫无效！',
        enemies: [
          { type: 'StackOverflowBug', variant: 'SO', count: 5, interval: 0.6, hp: 55, speed: 75 },
          { type: 'CharBug', variant: '?', count: 4, interval: 0.5, hp: 55, speed: 65 },
          { type: 'MemoryLeak', variant: 'ML', count: 2, interval: 3.0, hp: 80, speed: 38 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: 'IfElse + Sleep 组合：暴击收割残血 + 减速控制先头部队。cout 词条对内存泄漏虫 2x 伤害！',
        enemies: [
          { type: 'QueueUnderflowBug', variant: 'QU', count: 3, interval: 2.0, hp: 170, speed: 30 },
          { type: 'StackOverflowBug', variant: 'SO', count: 5, interval: 0.5, hp: 60, speed: 75 },
          { type: 'BufferOverflowBug', variant: 'BO', count: 3, interval: 0.8, hp: 65, speed: 55 },
          { type: 'MemoryLeak', variant: 'ML', count: 3, interval: 2.5, hp: 85, speed: 38 },
          { type: 'CharBug', variant: 'a', count: 5, interval: 0.5, hp: 55, speed: 65 },
        ],
      },
    ],
    unlockReward: {
      towers: [],
      modifiers: ['IfElse', 'Sleep'],
      title: 'If-Else 分支 & Sleep 挂起',
      subtitle: '新词条解锁！',
    },
    chapterEnd: false,
  },

  // ── 2-4: Regular — Queue 队列塔 ──
  {
    id: 7,
    chapter: 2,
    type: 'regular',
    title: '队列调度',
    subtitle: 'Chapter 2-4 · Queue Scheduler',
    intro: '学习 Queue 队列塔——FIFO 先进先出，均衡持续输出，克制高血量队列下溢虫。',
    maxSlots: 18,
    lives: 18,
    cardSlots: 4,
    availableTowers: ['Bit', 'Variable', 'Stack', 'Queue'],
    availableModifiers: ['Increment', 'cout', 'IfElse', 'Sleep'],
    lockedDeck: null,
    enemyIntel: null,
    path: [
      { x: 0, y: 120 },
      C(8, 3), C(8, 8), C(16, 8), C(16, 3),
      C(20, 3), C(20, 12),
      { x: CANVAS_WIDTH, y: 500 },
    ],
    waves: [
      {
        delayBeforeWave: 3,
        hint: 'Queue 塔：连击递增 +3/击（上限 8 层=36），切换目标不重置！连续攻击叠加伤害。',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 6, interval: 0.7, hp: 50, speed: 55 },
          { type: 'QueueUnderflowBug', variant: 'QU', count: 2, interval: 2.5, hp: 170, speed: 30 },
        ],
      },
      {
        delayBeforeWave: 4,
        hint: '队列下溢虫高血量慢速——Queue 塔连击流完美克制！Queue 对 QueueUnderflow ×1.5，叠加 cout ×2 = 3x！',
        enemies: [
          { type: 'QueueUnderflowBug', variant: 'QU', count: 4, interval: 2.0, hp: 170, speed: 30 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '混合编队：Stack(队尾) + Queue(连击) + Bit(高速) 三塔协同。Queue 连击不因切换目标重置！',
        enemies: [
          { type: 'StackOverflowBug', variant: 'SO', count: 4, interval: 0.7, hp: 60, speed: 75 },
          { type: 'QueueUnderflowBug', variant: 'QU', count: 3, interval: 2.0, hp: 180, speed: 30 },
          { type: 'CharBug', variant: '0', count: 10, interval: 0.5, hp: 60, speed: 60 },
        ],
      },
    ],
    unlockReward: {
      towers: ['Queue'],
      modifiers: [],
      title: 'Queue 队列塔',
      subtitle: '新防御塔解锁！',
    },
    chapterEnd: false,
  },

  // ── 2-5: Regular — ForLoop 循环词条 ──
  {
    id: 8,
    chapter: 2,
    type: 'regular',
    title: '循环之力',
    subtitle: 'Chapter 2-5 · Power of Loop',
    intro: '学习 ForLoop 词条：攻击频率翻倍，但复杂度升级 O(1)→O(n)→O(n²)，需要更多算力。',
    maxSlots: 20,
    lives: 15,
    cardSlots: 4,
    availableTowers: ['Bit', 'Variable', 'Stack', 'Queue'],
    availableModifiers: ['Increment', 'cout', 'IfElse', 'Sleep', 'ForLoop'],
    lockedDeck: null,
    enemyIntel: null,
    path: [
      { x: 0, y: 340 },
      C(6, 8), C(6, 3), C(13, 3), C(13, 12),
      C(18, 12), C(18, 6),
      { x: CANVAS_WIDTH, y: 280 },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: 'ForLoop 词条：攻击频率 x2！但塔的复杂度会提升（占用更多算力槽）。',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 8, interval: 0.6, hp: 45, speed: 55 },
        ],
      },
      {
        delayBeforeWave: 4,
        hint: '给高速塔（Bit）上 ForLoop 效果最好（攻速 0.4→0.2），但复杂度会提升到 O(n)，占用 3 算力槽！',
        enemies: [
          { type: 'StackOverflowBug', variant: 'SO', count: 5, interval: 0.6, hp: 55, speed: 75 },
          { type: 'CharBug', variant: '?', count: 6, interval: 0.5, hp: 60, speed: 60 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '注意！内存泄漏虫(ML)会持续回血，cout 词条可造成 2x 伤害。优先用高伤塔集火！',
        enemies: [
          { type: 'QueueUnderflowBug', variant: 'QU', count: 3, interval: 2.0, hp: 180, speed: 30 },
          { type: 'StackOverflowBug', variant: 'SO', count: 5, interval: 0.5, hp: 65, speed: 75 },
          { type: 'BufferOverflowBug', variant: 'BO', count: 3, interval: 0.8, hp: 70, speed: 55 },
          { type: 'MemoryLeak', variant: 'ML', count: 2, interval: 2.5, hp: 90, speed: 38 },
          { type: 'CharBug', variant: '0', count: 5, interval: 0.5, hp: 60, speed: 60 },
        ],
      },
    ],
    unlockReward: {
      towers: [],
      modifiers: ['ForLoop'],
      title: 'For Loop 循环词条',
      subtitle: '新词条解锁！',
    },
    chapterEnd: false,
  },

  // ── 2-6: Challenge — 逻辑流综合调试 ──
  {
    id: 9,
    chapter: 2,
    type: 'challenge',
    title: '逻辑流综合调试',
    subtitle: 'Chapter 2-6 · Logic Debug',
    intro: '第二章最终试炼！混合快速死循环怪与垃圾怪的复杂地图。自由选卡，综合运用所有已解锁的塔和词条。',
    maxSlots: 20,
    lives: 12,
    cardSlots: 5,
    availableTowers: ['Bit', 'Variable', 'Stack', 'Queue'],
    availableModifiers: ['Increment', 'cout', 'IfElse', 'Sleep', 'ForLoop', 'Reference'],
    lockedDeck: null,
    enemyIntel: {
      types: ['CharBug', 'StackOverflowBug', 'QueueUnderflowBug', 'StringSnake', 'BufferOverflowBug'],
      hints: [
        'StringSnake（蛇形字符串）：高护甲(5)、8段蛇身',
        '给 Variable/Stack 塔挂载 & 引用词条 → 破甲穿透，无视 armor 防御',
        'Stack 塔的 AOE 可同时打击多个蛇段（自带破甲）',
        'cout 词条对 StackOverflowBug / QueueUnderflowBug 有 2x 伤害',
        'StringSnake 受到 Array 塔 ×1.5 伤害、& 引用 ×1.25',
        '建议：至少选 2 种塔 + 2 种词条，形成互补阵容',
      ],
    },
    path: [
      { x: 0, y: 200 },
      C(5, 5), C(5, 11), C(10, 11), C(10, 3),
      C(15, 3), C(15, 10), C(19, 10),
      { x: CANVAS_WIDTH, y: 420 },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: '第二章最终试炼！观察左侧敌情，选择最佳卡组。每个塔最多 2 个词条，合理分配。',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 7, interval: 0.5, hp: 45, speed: 60 },
          { type: 'StackOverflowBug', variant: 'SO', count: 3, interval: 0.7, hp: 55, speed: 75 },
          { type: 'BufferOverflowBug', variant: 'BO', count: 3, interval: 0.9, hp: 60, speed: 55 },
        ],
      },
      {
        delayBeforeWave: 4,
        hint: 'StringSnake 蛇形字符串！高护甲 + 8 段蛇身。AOE 和贯穿最有效。',
        enemies: [
          { type: 'StringSnake', variant: 'overflow', count: 2, interval: 3.0, hp: 160, speed: 40 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '队列下溢虫 + 栈溢出虫混合。cout 词条在这里非常关键。',
        enemies: [
          { type: 'QueueUnderflowBug', variant: 'QU', count: 3, interval: 2.0, hp: 180, speed: 30 },
          { type: 'StackOverflowBug', variant: 'SO', count: 5, interval: 0.5, hp: 60, speed: 75 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '最终波！全部类型同时压上。Array 塔贯穿激光克制蛇形字符串, cout 双倍伤输出。',
        enemies: [
          { type: 'StringSnake', variant: 'malloc', count: 3, interval: 2.0, hp: 240, speed: 45 },
          { type: 'StackOverflowBug', variant: 'SO', count: 5, interval: 0.5, hp: 65, speed: 75 },
          { type: 'QueueUnderflowBug', variant: 'QU', count: 3, interval: 2.0, hp: 200, speed: 30 },
          { type: 'CharBug', variant: '?', count: 8, interval: 0.4, hp: 65, speed: 65 },
        ],
      },
    ],
    unlockReward: null,
    chapterEnd: true,
    nextChapter: 3,
  },

  // ════════════════════════════════════════════════════════════
  // CHAPTER 3: 栈之守卫 (Guardian of the Stack) — Levels 10-14
  // ════════════════════════════════════════════════════════════

  // ── 3-1: Tutorial — Function 塔 + Reference 词条 ──
  {
    id: 10,
    chapter: 3,
    type: 'tutorial',
    title: '函数与引用',
    subtitle: 'Chapter 3-1 · Function & Reference',
    intro: 'Senior_Dev 前辈登场！学习 Function 函数塔和 & 引用词条——传引用破甲，直击核心。',
    maxSlots: 18,
    lives: 15,
    cardSlots: 4,
    availableTowers: ['Bit', 'Variable', 'Stack', 'Queue', 'Function'],
    availableModifiers: ['Increment', 'cout', 'IfElse', 'Sleep', 'ForLoop', 'Reference'],
    lockedDeck: [
      { id: 'Bit', isMod: false },
      { id: 'Function', isMod: false },
      { id: 'Reference', isMod: true },
      { id: 'cout', isMod: true },
    ],
    enemyIntel: null,
    path: [
      { x: 0, y: 300 },
      C(6, 7), C(6, 4), C(12, 4), C(12, 11),
      C(18, 11), C(18, 5),
      { x: CANVAS_WIDTH, y: 220 },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: 'Function 塔：cost=2，高伤输出（26/击）· 对内存泄漏虫 ×1.5（RAII 析构）。配合 & 引用词条可破甲穿透！',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 5, interval: 0.8, hp: 50, speed: 55 },
          { type: 'StringSnake', variant: 'buffer', count: 1, interval: 3.0, hp: 200, speed: 40 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '选中 Function 塔 → 点击 & 引用词条 → 赋予破甲能力！无视 armor 防御。',
        enemies: [
          { type: 'StringSnake', variant: 'segfault', count: 2, interval: 2.5, hp: 250, speed: 45 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: 'Function+Reference 破甲 + cout 2x 伤害 = 对高护甲/内存泄漏怪物的完美答案。',
        enemies: [
          { type: 'StringSnake', variant: 'overflow', count: 3, interval: 2.0, hp: 280, speed: 45 },
          { type: 'QueueUnderflowBug', variant: 'QU', count: 2, interval: 2.5, hp: 200, speed: 30 },
        ],
      },
    ],
    unlockReward: {
      towers: ['Function'],
      modifiers: ['Reference'],
      title: 'Function 塔 & Reference 词条',
      subtitle: '新防御塔 + 新词条解锁！',
    },
    chapterEnd: false,
  },

  // ── 3-2: Regular — Array 数组塔 ──
  {
    id: 11,
    chapter: 3,
    type: 'regular',
    title: '数组贯穿',
    subtitle: 'Chapter 3-2 · Array Pierce',
    intro: '学习 Array 数组塔——O(n) 复杂度，贯穿激光穿透整行 Bug。',
    maxSlots: 20,
    lives: 15,
    cardSlots: 5,
    availableTowers: ['Bit', 'Variable', 'Stack', 'Queue', 'Function'],
    availableModifiers: ['Increment', 'cout', 'IfElse', 'Sleep', 'ForLoop', 'Reference'],
    lockedDeck: null,
    enemyIntel: null,
    path: [
      { x: 0, y: 100 },
      C(13, 2), C(13, 7), C(6, 7), C(6, 4),
      C(18, 4), C(18, 10), C(9, 10), C(9, 13),
      { x: CANVAS_WIDTH, y: 540 },
    ],
    waves: [
      {
        delayBeforeWave: 3,
        hint: 'Array 塔（cost=3, 伤害 38）发射贯穿激光！在拐角部署，激光可贯穿整行 Bug。',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 6, interval: 0.7, hp: 45, speed: 55 },
          { type: 'StackOverflowBug', variant: 'SO', count: 3, interval: 1.0, hp: 55, speed: 75 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: 'StringSnake 有 armor=5！Array 贯穿激光 ×1.5 伤害 + 一次打击所有段！',
        enemies: [
          { type: 'StringSnake', variant: 'overflow', count: 3, interval: 2.5, hp: 220, speed: 40 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '给 Array 上 ForLoop → O(n²) 攻速翻倍！注意：BufferOverflowBug 受 Array ×1.5 但 Stack 塔仅 ×0.5。',
        enemies: [
          { type: 'StringSnake', variant: 'buffer', count: 3, interval: 2.0, hp: 280, speed: 45 },
          { type: 'StackOverflowBug', variant: 'SO', count: 5, interval: 0.6, hp: 65, speed: 75 },
          { type: 'BufferOverflowBug', variant: 'BO', count: 3, interval: 0.8, hp: 70, speed: 55 },
          { type: 'CharBug', variant: '?', count: 8, interval: 0.5, hp: 60, speed: 65 },
        ],
      },
    ],
    unlockReward: {
      towers: ['Array'],
      modifiers: [],
      title: 'Array 数组塔',
      subtitle: '新防御塔解锁！',
    },
    chapterEnd: false,
  },

  // ── 3-3: Regular — Modulo 取模词条 ──
  {
    id: 12,
    chapter: 3,
    type: 'regular',
    title: '取模周期',
    subtitle: 'Chapter 3-3 · Modulo Rhythm',
    intro: '学习 % 取模词条——每 5 次攻击触发一次定身，周期性控制 Bug 行动。',
    maxSlots: 20,
    lives: 15,
    cardSlots: 5,
    availableTowers: ['Bit', 'Variable', 'Stack', 'Queue', 'Function', 'Array'],
    availableModifiers: ['Increment', 'cout', 'IfElse', 'Sleep', 'ForLoop', 'Reference', 'Modulo'],
    lockedDeck: null,
    enemyIntel: {
      types: ['CharBug', 'StackOverflowBug', 'QueueUnderflowBug', 'StringSnake', 'RaceCondition'],
      hints: [
        'RaceCondition（竞态条件虫）首次出现：速度随机波动 ±30%，短暂不可锁定',
        'Sleep 词条可禁用竞态条件虫的闪烁能力（线程同步）',
        'Modulo 词条对竞态条件虫定身时间 ×3（确定性调度）',
        'Queue 塔和 Stack 塔对竞态条件虫造成 ×1.5 伤害（有序数据结构消除竞态）',
        '在拐角内侧部署高速塔 + Modulo 词条，最大化定身覆盖率',
      ],
    },
    path: [
      { x: 0, y: 340 },
      C(5, 8), C(5, 4), C(11, 4), C(11, 12),
      C(17, 12), C(17, 6), C(12, 6), C(12, 10),
      { x: CANVAS_WIDTH, y: 420 },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: 'Modulo 词条：每 5 次攻击定身 Bug 2 秒。给高速塔（Bit）挂载效果最佳！',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 6, interval: 0.7, hp: 50, speed: 60 },
          { type: 'StackOverflowBug', variant: 'SO', count: 4, interval: 0.8, hp: 60, speed: 75 },
        ],
      },
      {
        delayBeforeWave: 4,
        hint: 'RaceCondition 竞态条件虫！速度随机波动且偶尔不可锁定。Sleep 可禁用闪烁，Modulo 定身 3 倍时长！',
        enemies: [
          { type: 'RaceCondition', variant: 'RC', count: 4, interval: 1.5, hp: 65, speed: 60 },
          { type: 'StackOverflowBug', variant: 'SO', count: 4, interval: 0.6, hp: 60, speed: 75 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '混合编队。Modulo 定身 + Sleep 减速 = 完美的控制链！Queue/Stack 对竞态虫 ×1.5 伤害。',
        enemies: [
          { type: 'StringSnake', variant: 'malloc', count: 2, interval: 2.5, hp: 290, speed: 45 },
          { type: 'RaceCondition', variant: 'RC', count: 3, interval: 1.5, hp: 70, speed: 60 },
          { type: 'QueueUnderflowBug', variant: 'QU', count: 2, interval: 2.0, hp: 200, speed: 30 },
          { type: 'StackOverflowBug', variant: 'SO', count: 5, interval: 0.6, hp: 65, speed: 75 },
        ],
      },
    ],
    unlockReward: {
      towers: [],
      modifiers: ['Modulo'],
      title: 'Modulo 取模词条',
      subtitle: '新词条解锁！',
    },
    chapterEnd: false,
  },

  // ── 3-4: Tutorial — Assert 断言塔 ──
  {
    id: 13,
    chapter: 3,
    type: 'tutorial',
    title: '断言探照',
    subtitle: 'Chapter 3-4 · Assert Probe',
    intro: 'Senior_Dev 前辈教你部署 Assert 断言塔——揭示隐匿在暗处的 NullPointer 空指针怪！',
    maxSlots: 22,
    lives: 15,
    cardSlots: 6,
    availableTowers: ['Bit', 'Variable', 'Stack', 'Queue', 'Function', 'Array', 'Assert'],
    availableModifiers: ['Increment', 'cout', 'IfElse', 'Sleep', 'ForLoop', 'Reference', 'Modulo'],
    lockedDeck: [
      { id: 'Bit', isMod: false },
      { id: 'Function', isMod: false },
      { id: 'Assert', isMod: false },
      { id: 'Reference', isMod: true },
      { id: 'cout', isMod: true },
      { id: 'Modulo', isMod: true },
    ],
    enemyIntel: {
      types: ['CharBug', 'NullPointer', 'StringSnake', 'QueueUnderflowBug', 'DanglingPointer'],
      hints: [
        'NullPointer（隐匿）→ 必须 Assert 塔揭示，Assert 造成 ×2 伤害',
        'DanglingPointer（悬空指针）首次出现：同样隐匿！需 Assert 揭示',
        'DanglingPointer：Bit/Variable/Queue 仅造成 ×0.5 伤害（基础类型无法检测悬空）',
        'DanglingPointer：Array 造成 ×1.5 伤害，Assert 造成 ×2 伤害',
        '& Reference 词条完全绕过 DanglingPointer 的伤害减免（引用永不悬空）',
        '建议：Assert 揭示 + Function/Array 输出 + Reference 破甲 + Modulo 控制',
      ],
    },
    path: [
      { x: 0, y: 340 },
      C(5, 8), C(5, 4), C(11, 4), C(11, 12),
      C(17, 12), C(17, 6), C(12, 6), C(12, 10),
      { x: CANVAS_WIDTH, y: 420 },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: '灰色幽灵 = NullPointer 空指针怪。注意：还有 DanglingPointer（悬空指针）同样隐匿！必须部署 Assert 塔揭示。',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 4, interval: 0.8, hp: 50, speed: 55 },
          { type: 'NullPointer', variant: 'NPE', count: 2, interval: 2.5, hp: 65, speed: 55 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: 'DanglingPointer 首次出现！Assert ×2 + Array ×1.5，但 Bit/Variable/Queue 仅有 ×0.5！引用词条完全绕过减免。',
        enemies: [
          { type: 'DanglingPointer', variant: 'DP', count: 3, interval: 2.0, hp: 75, speed: 60 },
          { type: 'StringSnake', variant: 'segfault', count: 2, interval: 3.0, hp: 250, speed: 40 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '给 Array 或 Function 塔上 Reference 词条 → 对 DanglingPointer 造成全额伤害 + 破甲。',
        enemies: [
          { type: 'NullPointer', variant: 'NPE', count: 3, interval: 1.5, hp: 85, speed: 60 },
          { type: 'DanglingPointer', variant: 'DP', count: 3, interval: 1.5, hp: 80, speed: 60 },
          { type: 'QueueUnderflowBug', variant: 'QU', count: 2, interval: 2.0, hp: 210, speed: 30 },
          { type: 'StackOverflowBug', variant: 'SO', count: 4, interval: 1.0, hp: 65, speed: 75 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: '混合编队！Assert 守十字路口揭示隐匿，Function/Array+Reference 破甲输出，Modulo 定身控制。',
        enemies: [
          { type: 'NullPointer', variant: 'NPE', count: 4, interval: 1.2, hp: 95, speed: 65 },
          { type: 'DanglingPointer', variant: 'DP', count: 4, interval: 1.2, hp: 90, speed: 65 },
          { type: 'StringSnake', variant: 'overflow', count: 3, interval: 2.0, hp: 320, speed: 45 },
          { type: 'CharBug', variant: '?', count: 8, interval: 0.5, hp: 70, speed: 70 },
        ],
      },
    ],
    unlockReward: {
      towers: ['Assert'],
      modifiers: [],
      title: 'Assert 断言塔',
      subtitle: '新防御塔解锁！',
    },
    chapterEnd: false,
  },

  // ── 3-5: Challenge — 标准库大考 ──
  {
    id: 14,
    chapter: 3,
    type: 'challenge',
    title: '标准库大考',
    subtitle: 'Chapter 3-5 · Library Finals',
    intro: '最终试炼！全部敌人类型登场，包括 INT_MAX Boss。必须组合引用破防与断言反隐才能过关。',
    maxSlots: 26,
    lives: 10,
    cardSlots: 7,
    availableTowers: ['Bit', 'Variable', 'Stack', 'Queue', 'Function', 'Array', 'Assert'],
    availableModifiers: ['Increment', 'cout', 'IfElse', 'Sleep', 'ForLoop', 'Reference', 'Modulo'],
    lockedDeck: null,
    enemyIntel: {
      types: ['CharBug', 'StackOverflowBug', 'QueueUnderflowBug', 'StringSnake', 'NullPointer', 'DanglingPointer', 'RaceCondition', 'IntOverflowBoss'],
      hints: [
        'NullPointer / DanglingPointer 隐匿 —— 必须部署 Assert 塔揭示 (Assert ×2 伤害)',
        'DanglingPointer: Bit/Variable/Queue 仅 ×0.5，& Reference 绕过减免，Array ×1.5',
        'RaceCondition: 速度波动 + 不可锁定闪烁，Sleep 禁用闪烁，Modulo 定身 ×3',
        'StringSnake 高护甲(5) — Function+Reference 破甲，Array 贯穿 ×1.5',
        'IntOverflowBoss HP=2,147,483,647 — 用 ++ 词条(+6伤害) + 持续攻击触发 Integer Overflow',
        '建议：Assert(揭示) + Function/Array(输出) + ++ + Reference + cout + Sleep',
        '全局词条上限 6！合理分配每个塔的词条。',
      ],
    },
    path: [
      { x: 0, y: 180 },
      C(8, 4), C(8, 9), C(3, 9), C(3, 5),
      C(15, 5), C(15, 12), C(10, 12), C(10, 7),
      C(20, 7), C(20, 3),
      { x: CANVAS_WIDTH, y: 140 },
    ],
    waves: [
      {
        delayBeforeWave: 2,
        hint: '最终试炼！全部类型的 Bug 都会出现。根据敌情仔细选择卡组（全局词条上限 6）。',
        enemies: [
          { type: 'CharBug', variant: 'a', count: 8, interval: 0.5, hp: 55, speed: 60 },
          { type: 'StackOverflowBug', variant: 'SO', count: 5, interval: 0.7, hp: 65, speed: 75 },
          { type: 'RaceCondition', variant: 'RC', count: 2, interval: 2.0, hp: 65, speed: 60 },
        ],
      },
      {
        delayBeforeWave: 4,
        hint: '部署 Assert 塔在十字路口。NullPointer + DanglingPointer 即将抵达！二者皆隐匿，DanglingPointer 对基础塔有抗性。',
        enemies: [
          { type: 'NullPointer', variant: 'NPE', count: 3, interval: 1.5, hp: 95, speed: 65 },
          { type: 'DanglingPointer', variant: 'DP', count: 3, interval: 1.5, hp: 85, speed: 60 },
          { type: 'QueueUnderflowBug', variant: 'QU', count: 2, interval: 2.5, hp: 220, speed: 30 },
        ],
      },
      {
        delayBeforeWave: 5,
        hint: 'StringSnake + 栈溢出虫 + 竞态条件虫混合！Function+Reference 破甲 + Array 贯穿 ×1.5 + Sleep 禁用竞态闪烁。',
        enemies: [
          { type: 'StringSnake', variant: 'segfault', count: 3, interval: 2.0, hp: 340, speed: 45 },
          { type: 'StackOverflowBug', variant: 'SO', count: 6, interval: 0.5, hp: 70, speed: 75 },
          { type: 'RaceCondition', variant: 'RC', count: 3, interval: 1.5, hp: 75, speed: 60 },
          { type: 'CharBug', variant: '0', count: 8, interval: 0.4, hp: 65, speed: 65 },
        ],
      },
      {
        delayBeforeWave: 3,
        hint: '空指针大军！Assert 揭示 + Array ×1.5 + Reference 绕过 DanglingPointer 抗性 = 唯一致胜组合。',
        enemies: [
          { type: 'NullPointer', variant: 'NPE', count: 5, interval: 1.0, hp: 105, speed: 65 },
          { type: 'DanglingPointer', variant: 'DP', count: 4, interval: 1.0, hp: 95, speed: 65 },
          { type: 'QueueUnderflowBug', variant: 'QU', count: 4, interval: 1.5, hp: 230, speed: 32 },
          { type: 'MemoryLeak', variant: 'ML', count: 3, interval: 2.0, hp: 100, speed: 38 },
        ],
      },
      {
        delayBeforeWave: 8,
        hint: '⚠ BOSS 降临！！给 Array/Function 塔上 ++ 词条(+6伤害) + & 引用(破甲)，高频攻击触发 Integer Overflow！',
        enemies: [
          { type: 'IntOverflowBoss', variant: 'BOSS', count: 1, interval: 0, hp: 2147483647, speed: 15 },
        ],
      },
    ],
    bossMechanic: 'overflow',
    unlockReward: null,
    finalLevel: true,
    chapterEnd: true,
  },
];
