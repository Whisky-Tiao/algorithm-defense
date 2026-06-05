import { CHARACTERS } from './chapters.js';

// Dialogue data keyed by level id.
// Each entry: { speaker: 'G_CC'|'Seg_Fault'|'Senior_Dev'|'player', avatarSide: 'left'|'right', text: string }

export const DIALOGUE = {
  // ═══════════════════════════════════════════
  // CHAPTER 1: 比特黎明
  // ═══════════════════════════════════════════

  // 1-1: Tutorial — Bit 塔入门
  1: [
    { speaker: 'G_CC', avatarSide: 'left', text: '喂，醒醒！你刚被 new 出来，系统堆栈正处于混乱状态。' },
    { speaker: 'player', avatarSide: 'right', text: '我...我是在哪？感觉身体像是一堆散乱的 0 和 1。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '没错，你现在只是一个未定义的实例。我是 G_CC，代码流的长老。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '看，那些原始乱码怪正在冲击内存总线！它们是"字符虫"——损坏的 char 变量逃逸了出来。' },
    { speaker: 'player', avatarSide: 'right', text: '红色的字符在移动...它们在破坏数据？' },
    { speaker: 'G_CC', avatarSide: 'left', text: '对。快载入你的第一个 Bit 塔，把它们格式化成整齐的字节！' },
    { speaker: 'G_CC', avatarSide: 'left', text: 'Bit 是信息的最小单位，每个 Bit 只有 0 或 1。O(1) 常数时间——无论数据多大，访问速度恒定。' },
    { speaker: 'player', avatarSide: 'right', text: '明白了。一个 Bit 就是一次判断。简单而高效。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '很好。现在，去部署你的第一座防御塔吧！' },
  ],

  // 1-2: Tutorial — ++ 自增运算符
  2: [
    { speaker: 'G_CC', avatarSide: 'left', text: '你学会了 Bit 塔的基础。但有些 Bug 异常顽强——比如整数溢出 Boss。' },
    { speaker: 'player', avatarSide: 'right', text: '导师，那只 Boss 的血量...那是天文数字！算力根本不够！' },
    { speaker: 'G_CC', avatarSide: 'left', text: '冷静！那是 INT_MAX 巨怪，HP = 2,147,483,647。别硬碰硬。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '利用 C++ 的边界漏洞。给你的塔挂载 ++ 自增词条——只要让它的血量溢出，就会因为补码机制变成负数！' },
    { speaker: 'player', avatarSide: 'right', text: 'i++ 每次加一...当 int 达到 INT_MAX 时再加一，符号位翻转，正数变负数？' },
    { speaker: 'G_CC', avatarSide: 'left', text: '没错。这就是补码的魔咒。给 Bit 塔挂上 ++ 词条，试试看吧。' },
  ],

  // 1-3: Challenge — 溢出试炼
  3: [
    { speaker: 'G_CC', avatarSide: 'left', text: '这是第一章的最终试炼——字节保卫战。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '这次你需要在战前自行选择卡牌组合。仔细观察左侧的敌方情报再做决定。' },
    { speaker: 'player', avatarSide: 'right', text: '栈溢出虫从队尾涌入，速度快...我需要合理布防。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '你会做得很好。记住：每个塔都占用算力槽，合理分配资源。去吧！' },
  ],

  // ═══════════════════════════════════════════
  // CHAPTER 2: 逻辑秩序
  // ═══════════════════════════════════════════

  // 2-1: Tutorial — Variable 塔 + cout 词条
  4: [
    { speaker: 'G_CC', avatarSide: 'left', text: '欢迎来到第二章：逻辑秩序。在继续之前...有人想认识你。' },
    { speaker: 'Seg_Fault', avatarSide: 'left', text: '嘿嘿嘿...新来的？我是 Seg_Fault！' },
    { speaker: 'Seg_Fault', avatarSide: 'left', text: '看看这些可怜的"未初始化变量"——它们充满了随机的垃圾值，真是绝佳的混乱养料！' },
    { speaker: 'player', avatarSide: 'right', text: '到处都是垃圾数据，我的视野被遮住了！你是谁？段错误？' },
    { speaker: 'G_CC', avatarSide: 'left', text: '别被他迷惑。Seg_Fault 虽然捣蛋，却教会了我们必须初始化变量。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '声明变量必须初始化！用 Variable 变量塔锁定它们，配合 cout 输出流将垃圾彻底清出内存！' },
    { speaker: 'player', avatarSide: 'right', text: 'cout...标准输出流。把垃圾数据输出到控制台，清理内存。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '正是。现在去清理那些未初始化的垃圾数据吧！' },
  ],

  // 2-3: Tutorial — IfElse + Sleep
  6: [
    { speaker: 'Seg_Fault', avatarSide: 'left', text: '嘿嘿！你又来了！无尽的循环吧——陷入我的 while(true) 迷宫，直到 CPU 熔断！' },
    { speaker: 'player', avatarSide: 'right', text: '怪物在路径上无限加速，我抓不住它们！' },
    { speaker: 'G_CC', avatarSide: 'left', text: '不要被死循环带节奏。载入 If-Else 进行路径分流，条件分支是控制流的基石。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '并用 Sleep() 挂起它们的执行线程！控制权必须掌握在程序员手里！' },
    { speaker: 'Seg_Fault', avatarSide: 'left', text: '哼！if-else 和 sleep...你们程序员总是有办法...' },
  ],

  // 2-6: Challenge — 逻辑流综合调试
  9: [
    { speaker: 'G_CC', avatarSide: 'left', text: '第二章的最终试炼：逻辑流综合调试。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '混合了快速死循环怪与垃圾怪的复杂地图。分析敌情，选择最佳卡组。' },
    { speaker: 'Seg_Fault', avatarSide: 'left', text: '嘿嘿...这次我可不会放水！准备好面对真正的混乱吧！' },
    { speaker: 'player', avatarSide: 'right', text: '我已经掌握了变量初始化、条件分支和线程控制。来吧。' },
  ],

  // ═══════════════════════════════════════════
  // CHAPTER 3: 栈之守卫
  // ═══════════════════════════════════════════

  // 3-1: Tutorial — Function 塔 + Reference 词条
  10: [
    { speaker: 'G_CC', avatarSide: 'left', text: '第三章。你已是一位合格的防御程序员。但更大的挑战在前方。' },
    { speaker: 'Senior_Dev', avatarSide: 'left', text: '...（身披旧斗篷的剑客缓缓走来）...' },
    { speaker: 'Senior_Dev', avatarSide: 'left', text: '小子，你的函数调用太慢了。每次攻击都只是在"值传递"一个副本。' },
    { speaker: 'player', avatarSide: 'right', text: '我的子弹打在它们身上就像在做无效拷贝...' },
    { speaker: 'Senior_Dev', avatarSide: 'left', text: '看好了！别传值，传引用！我是 Senior_Dev，这把剑叫"引用"——它不复制数据，直接指向内存地址。' },
    { speaker: 'G_CC', avatarSide: 'left', text: 'Function 函数塔可以封装复杂攻击，配合 & 引用词条直接破甲穿透。' },
    { speaker: 'player', avatarSide: 'right', text: '传引用...所以不需要拷贝，直接操作原始数据？这才是致命伤。' },
  ],

  // 3-4: Tutorial — Assert 塔
  13: [
    { speaker: 'player', avatarSide: 'right', text: '这片暗区...我能感觉到有东西在靠近，但防御塔扫描不到它们！' },
    { speaker: 'Senior_Dev', avatarSide: 'left', text: '那是空指针幽灵——NullPointer。它们没有地址，隐匿在暗处。' },
    { speaker: 'Senior_Dev', avatarSide: 'left', text: '记住，身为程序员，绝不能假设指针是非空的。开启 Assert 断言，让它们在光亮下现出原形！' },
    { speaker: 'G_CC', avatarSide: 'left', text: 'assert(ptr != NULL) —— 如果指针为空，立刻原地爆炸。Fail fast, fail loudly.' },
    { speaker: 'player', avatarSide: 'right', text: '永不将错误传递到生产环境。我理解了。' },
  ],

  // 3-5: Challenge — 标准库大考
  14: [
    { speaker: 'Senior_Dev', avatarSide: 'left', text: '最终试炼。你必须组合引用破防与断言反隐，否则无法过关。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '你从比特走到了引用，从未定义实例成长为防御程序员。' },
    { speaker: 'G_CC', avatarSide: 'left', text: '这是最后一战。让所有防御塔和词条协同作战吧。' },
    { speaker: 'player', avatarSide: 'right', text: 'Bit 塔、Variable、Stack、Queue、Array、Function、Assert...全部就绪。' },
    { speaker: 'Senior_Dev', avatarSide: 'left', text: '好。记住：传引用破甲，断言反隐。上吧！' },
  ],
};

export function getDialogue(levelId) {
  return DIALOGUE[levelId] || [];
}
