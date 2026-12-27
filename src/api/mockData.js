// 模拟数据：所有数据操作均在客户端完成，后续阶段继续在此扩展用户、文章等数据

// 封面使用 public/covers 下的稳定路径，前后端共享文章数据时可以直接访问
const coverA = '/covers/cover-01.jpg'
const coverB = '/covers/cover-02.jpg'
const coverC = '/covers/cover-03.jpg'
const coverD = '/covers/cover-04.jpg'
const coverE = '/covers/cover-05.jpg'
const coverF = '/covers/cover-06.jpg'

// “我的”页面默认个人信息模板
export const defaultAboutInfoTemplate = {
  name: '未设置昵称',
  avatar: 'https://tu.tuhenmei.com/zb_users/upload/2023/06/202306131686617233591030.jpg',
  intro: '这个人很神秘，什么也没留下。',
  details: '欢迎来到我的博客！请登陆后完善您的个人信息！',
  email: '未设置邮箱',
  techStack: '暂无',
  interests: '暂无',
  github: '#',
  linkedin: '#',
  personalHomepage: '#',
}

// 用户数据：初始 Mock 账号，注册的新用户会追加并保存到 localStorage
export const mockUsers = [
  {
    id: 'u_1001',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    nickname: '管理员',
    name: '管理员',
    email: 'admin@myblog.dev',
    avatar: defaultAboutInfoTemplate.avatar,
    intro: '博客管理员，负责内容整理与站点维护。',
    details:
      '欢迎来到我的博客！这里记录前端学习、阅读与生活碎片，希望每一篇文章都能带来一点启发。',
    techStack: 'React / Ant Design / JavaScript',
    interests: '前端开发、阅读、骑行',
    github: 'https://github.com/ant-design',
    linkedin: '#',
    personalHomepage: 'http://localhost:5173',
    createdAt: '2025-01-01 09:00:00',
  },
  {
    id: 'u_1002',
    username: 'pigStar',
    password: '123456',
    role: 'user',
    nickname: 'pigStar',
    name: '小猪同学',
    email: 'pigstar@example.com',
    avatar: defaultAboutInfoTemplate.avatar,
    intro: '热爱美食与摄影的普通用户。',
    details: '喜欢在城市里寻找好吃的，也喜欢用相机记录日常，偶尔写写随笔。',
    techStack: 'React / Vue / CSS',
    interests: '美食、摄影、旅行',
    github: '#',
    linkedin: '#',
    personalHomepage: '#',
    createdAt: '2025-03-15 10:30:00',
  },
]

// 文章分类选项：发布和编辑文章时用于选择分类
export const postCategories = [
  { label: '前端技术', value: '前端' },
  { label: '生活随笔', value: '生活' },
  { label: '美食旅行', value: '美食' },
  { label: '效率日常', value: '日常' },
  { label: '运动健康', value: '运动' },
  { label: '其他', value: '其他' },
]

// 文章数据
export const mockPosts = [
  {
    id: '1766735622630',
    title: '武汉美食打卡全攻略：在烟火气里吃透江湖味',
    author: 'pigStar',
    authorId: 'u_1002',
    date: '2025-12-26 15:53:42',
    cover: coverC,
    category: '美食',
    tags: ['武汉', '美食', '攻略'],
    summary:
      '武汉的美食，从来都藏在市井烟火里。热干面的芝麻酱香飘满老巷，糊汤粉的鲜气裹着油条钻进鼻腔，小龙虾的麻辣在夏夜的排档里沸腾。这份超全武汉美食攻略，带你从清晨吃到深夜。',
    content:
      '武汉的美食，从来都藏在市井烟火里。\n\n清晨六点，巷口的热干面摊已经排起长队，芝麻酱的香气混着面香飘出很远。一碗热干面配一杯蛋酒，是武汉人最经典的“过早”组合。\n\n中午可以去找一家老字号，点一份糊汤粉配油条。汤头浓稠鲜香，油条泡进去吸满汤汁，一口下去格外满足。\n\n到了夏夜，大排档里的小龙虾在锅里翻滚，麻辣的香气顺着江风散开。约上三五好友，剥虾、聊天、碰杯，这就是武汉的江湖气。',
  },
  {
    id: '1760900000001',
    title: '用 React Hooks 重构一个博客系统',
    author: '林间',
    date: '2025-11-18 09:12:00',
    cover: coverB,
    category: '前端',
    tags: ['React', '前端', '实践'],
    summary:
      '把旧版的类组件博客逐步改写为函数组件，记录 useState、useEffect 与自定义 Hooks 在真实项目里的使用心得。',
    content:
      '最近把之前用类组件写的博客系统重新用函数组件实现了一遍。\n\n最大的感受是逻辑组织方式变了：状态不再散落在 this.state 里，而是按照职责拆分到多个 useState 中，配合 useEffect 处理副作用。\n\n组件变小之后，复用也更容易了。比如文章列表的加载逻辑可以抽成自定义 Hook，首页和归档页都能直接使用。\n\n重构过程中也踩了一些坑，比如把整个对象放进依赖数组导致重复渲染，这些经验会在后面的文章里展开。',
  },
  {
    id: '1760900000002',
    title: '深秋的银杏与旧书店',
    author: '林间',
    date: '2025-10-27 20:05:11',
    cover: coverA,
    category: '生活',
    tags: ['生活', '随笔', '秋天'],
    summary:
      '周末沿着老街慢慢走，银杏落了一地，旧书店门口的猫晒着太阳。生活总要留一点时间给没有目的的事。',
    content:
      '周末没有安排，就沿着老街慢慢走。\n\n路两旁的银杏黄透了，风一吹，叶子落了一地，踩上去沙沙作响。街角那家旧书店还开着，木门一推就响。\n\n店里的猫趴在窗边晒太阳，老板在整理一摞旧杂志。我随手翻了一本十几年前的画报，纸页已经泛黄。\n\n买了一杯热茶，坐在门口的长椅上发了会儿呆。这样没有目的的下午，好像也很久没有过了。',
  },
  {
    id: '1760900000003',
    title: '从零理解 JavaScript 闭包',
    author: '阿澄',
    date: '2025-09-09 08:30:00',
    cover: coverD,
    category: '前端',
    tags: ['JavaScript', '基础'],
    summary:
      '闭包不是神秘的黑魔法。从词法作用域出发，用一个计数器例子把闭包讲清楚，再看它在 React 中的实际用途。',
    content:
      '闭包的本质是函数与自己定义时的词法作用域之间的绑定关系。\n\n先看一个最简单的计数器。外层函数定义变量 count，内层函数每次执行让 count 加一并返回。内层函数被返回后，依然可以访问 count，这就是闭包。\n\n理解闭包的关键是分清作用域在哪里创建，而不是在哪里调用。\n\n在 React 中，事件处理函数、useEffect 都依赖闭包来记住当次渲染的状态值，理解这一点对排查“状态不更新”的问题很有帮助。',
  },
  {
    id: '1760900000004',
    title: '我的桌面改造计划',
    author: '林间',
    date: '2025-07-14 21:40:00',
    cover: coverE,
    category: '日常',
    tags: ['日常', '效率'],
    summary:
      '换了一张更宽的桌子，添了显示器支架和键盘托，重新整理了走线。桌面清爽之后，专注的时间明显变长了。',
    content:
      '一直觉得书桌太挤，终于下定决心改造一下。\n\n第一步是换桌子，从一米二换成了一米六，显示器、笔记本和台灯终于都能摆开。\n\n第二步是整理走线，用理线槽把电源线、网线和数据线分开固定，桌面一下就干净了。\n\n最后添了一盏暖光台灯和一个小收纳盒，常用的文具放在伸手可及的地方。桌面清爽之后，坐下来工作的专注时间明显变长了。',
  },
  {
    id: '1760900000005',
    title: '夏日骑行：沿江而下的风',
    author: '阿澄',
    date: '2025-06-02 07:15:00',
    cover: coverF,
    category: '运动',
    tags: ['运动', '夏天', '骑行'],
    summary:
      '清晨六点出发，沿着江边骑了三十公里。风从耳边掠过，城市还没完全醒来，这是夏天最好的开场方式。',
    content:
      '夏天骑车一定要趁早。\n\n清晨六点从家出发，沿着江边的绿道一路向下。太阳还没完全升起来，江面上有一层薄薄的雾。\n\n骑到十公里左右有一个观景平台，停下来喝了口水，看货船慢慢驶过。\n\n全程三十公里，回到家刚好八点。出了点汗，洗个澡吃早饭，一整天都很有精神。',
  },
]

// 根据 id 查找文章
export const findPostById = (id) => mockPosts.find((post) => post.id === id)
