// Chapter metadata and character definitions
export const CHAPTERS = {
  1: {
    id: 1,
    name: '比特黎明',
    nameEn: 'The Bit-Bang',
    levels: [1, 2, 3],
    description: '系统堆栈混乱，原始乱码冲击总线。在 G_CC 导师的指引下，学习 Bit 比特塔与 ++ 自增运算符。',
  },
  2: {
    id: 2,
    name: '逻辑秩序',
    nameEn: 'The Rule of Logic',
    levels: [4, 5, 6, 7, 8, 9],
    description: 'Seg_Fault 捣蛋鬼制造混乱：未初始化变量与死循环。学习 Variable 变量塔、条件分支与线程挂起。',
  },
  3: {
    id: 3,
    name: '栈之守卫',
    nameEn: 'Guardian of the Stack',
    levels: [10, 11, 12, 13, 14],
    description: 'Senior_Dev 前辈登场：传引用破甲与空指针防御。学习 Function 函数塔与 Assert 断言探照。',
  },
};

export const CHARACTERS = {
  G_CC: {
    id: 'G_CC',
    name: 'G_CC',
    title: '代码流导师',
    avatarClass: 'gcc',
    avatarEmoji: '🧓',
    color: '#73DACA',
    description: '戴着方形眼镜、身体由代码流组成的像素老人。',
  },
  Seg_Fault: {
    id: 'Seg_Fault',
    name: 'Seg_Fault',
    title: '段错误捣蛋鬼',
    avatarClass: 'segf',
    avatarEmoji: '👾',
    color: '#BB9AF7',
    description: '闪烁着紫色电光、外形扭曲的像素干扰者。',
  },
  Senior_Dev: {
    id: 'Senior_Dev',
    name: 'Senior_Dev',
    title: '前辈剑客',
    avatarClass: 'sdev',
    avatarEmoji: '⚔️',
    color: '#FF9E64',
    description: '披着破旧斗篷、背着"引用之剑"的像素剑客。',
  },
  player: {
    id: 'player',
    name: 'player',
    title: '你',
    avatarClass: 'player',
    avatarEmoji: '🖥️',
    color: '#7AA2F7',
    description: '刚被 new 出来的程序员实例。',
  },
};

export function getChapterForLevel(levelId) {
  for (const ch of Object.values(CHAPTERS)) {
    if (ch.levels.includes(levelId)) return ch;
  }
  return null;
}
