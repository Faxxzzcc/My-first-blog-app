# 我的博客 - React + Ant Design 课程设计

一个使用 React 19 + Ant Design 6 + React Router 7 搭建的个人博客应用，文章通过轻量 Node API 在服务器共享存储，用户登录态与界面偏好保存在浏览器本地。

## 技术栈

- React 19（函数组件 + Hooks）
- JavaScript（ES6+）
- Ant Design 6.x
- React Router 7
- Recharts 3（归档数据可视化）
- Vite（构建工具）
- 文章服务：Node.js HTTP API + JSON 文件存储（`server/index.mjs`）
- Mock 数据：`src/api/mockData.js`（初始种子数据来源）
- 本地存储：localStorage / sessionStorage（用户状态、界面偏好与文章离线缓存）

## 当前进度（阶段一至阶段六已完成）

### 阶段一：基础组件与页面结构

- [x] 使用 Vite 初始化 React 项目并接入 Ant Design
- [x] 创建基础布局组件：Header、Footer
- [x] 创建公共组件：PostCard（文章卡片）、ArchiveItem（归档项）
- [x] 创建页面骨架：Home、Auth、PostDetail、WritePost、Archive、About、NotFound
- [x] 配置路由系统，实现页面导航（含移动端抽屉菜单）
- [x] 首页展示 Mock 文章列表，点击可进入文章详情
- [x] 全站按钮增加鼠标跟随的渐变光斑交互（useButtonGradient）
- [x] 归档页按“年 / 月”分组展示文章
- [x] 响应式页面布局

### 阶段二：用户认证与状态持久化

- [x] Mock 用户数据：`mockUsers`（管理员、普通用户）
- [x] Ant Design Form 登录表单：用户名、密码、记住我
- [x] Ant Design Form 注册表单：用户名、昵称、邮箱、密码、确认密码
- [x] 表单前端校验：必填、长度、邮箱格式、密码强度、两次密码一致性、用户名唯一
- [x] Context API 管理用户状态（`src/context/AuthContext.jsx`）
- [x] 登录 / 注册 / 退出 / 更新资料方法
- [x] localStorage 持久化用户列表与“记住我”登录态，sessionStorage 保存会话级登录态
- [x] Header 展示当前用户，支持用户菜单、退出登录与暗色模式切换
- [x] “关于我”页面优先展示当前登录用户资料

### 阶段三：文章列表、搜索与分页（已完成）

- [x] 首页文章列表使用 Ant Design `Card` 展示文章标题、封面、作者、时间、摘要和标签
- [x] 支持按标题、作者、摘要、正文、分类和标签实时搜索文章
- [x] 使用 Ant Design `Pagination` 分页展示文章，每页 4 篇；搜索时自动回到第一页并实时过滤
- [x] 点击整张文章卡片进入文章详情页，展示完整正文与图片

### 文章权限与修改记录（已完成）

- [x] 管理员可以编辑、撤回全部文章
- [x] 普通用户只能编辑、撤回自己发布的文章
- [x] 文章详情页根据登录身份显示“编辑文章”和“撤回文章”操作
- [x] 编辑页支持修改标题、标签、摘要和正文，并对非作者 / 非管理员进行权限拦截
- [x] 修改保存后在文章末尾追加“xx 于 YYYY-MM-DD HH:mm:ss 修改”的记录
- [x] 文章数据通过 `PostsContext` 读写 `/api/posts` 共享存储，编辑和撤回结果在所有浏览器刷新后一致；接口不可用时自动回退 localStorage

### 阶段四：用户信息与文章归档

- [x] “我的”页面展示当前登录用户的头像、昵称、邮箱、简介、技术栈、兴趣爱好与社交链接
- [x] 支持编辑个人资料，保存后同步更新页面展示与本地持久化数据
- [x] 支持上传本地图片作为头像（JPG / PNG / WebP / GIF，不超过 2MB，自动裁剪压缩为 256×256），也可恢复默认头像
- [x] 归档页按“年 / 月”使用 Timeline 时间线展示文章
- [x] 归档统计卡片：文章总数、归档月份、标签数量、内容总字数
- [x] 使用 Recharts 绘制月度发文柱状图
- [x] 用户信息页需要登录后访问

### 阶段五：文章发布、编辑与分类管理

- [x] 写文章页使用 TextArea 编辑器，支持标题、分类、摘要、正文
- [x] 支持发布新文章并写入本地文章列表
- [x] 支持编辑、撤回（删除）文章
- [x] 支持选择文章分类与输入多个标签，标签支持自定义输入并自动去重、去空格
- [x] 支持在正文中插入图片：上传本地 JPG / PNG / WebP / GIF 图片（单张不超过 3MB、最多 6 张），自动压缩后插入到正文光标位置，并可预览和移除
- [x] 摘要可以留空，发布或编辑保存时自动摘取正文第一句话作为摘要
- [x] 仅登录用户可以发布、编辑文章

### 阶段六：路由守卫与权限控制

- [x] 新增 `ProtectedRoute` 组件
- [x] 未登录访问 `/write`、`/posts/:id/edit`、`/about` 时重定向到登录页
- [x] 登录成功后自动回跳原访问页面
- [x] 管理员可编辑、撤回全部文章，普通用户仅可操作本人文章

### 文章内图片

- 写文章页与编辑文章页共用 `PostEditorForm` 和 `PostImageUploader`
- 支持 JPG、PNG、WebP、GIF，单张不超过 3MB，每篇文章最多 6 张
- 上传后图片会压缩为最大边 1280px 的 JPEG，并作为 Data URL 保存在文章的 `images` 字段中
- 正文通过 `[[image:图片ID]]` 占位符记录图片位置，图片会插入到当前光标位置
- 详情页按正文顺序渲染文字与图片，点击图片可放大预览
- 编辑页可预览和移除图片；移除图片时会同时清理正文占位符，保存时自动丢弃未被正文引用的图片数据
- 摘要自动摘取、归档字数统计都会自动忽略图片占位符

### 文章共享与跨浏览器

- `PostsContext` 首次加载请求 `/api/posts`，发布、编辑、撤回分别调用 `POST` / `PUT` / `DELETE` 接口，所有浏览器共享同一份文章数据
- 接口不可用时自动退回 localStorage 本地模式；接口恢复后下次加载会重新同步
- 旧版本地文章会在首次连接共享接口时自动补传到服务器（每个浏览器只迁移一次）
- 用户账号和登录态仍保存在各自浏览器，文章查看不依赖登录；发布 / 编辑 / 撤回仍保留前端作者与管理员权限检查
- 文章图片以 Data URL 存在 `images` 字段中，随文章一起写入共享 API
- 目前 API 仅负责文章数据存取，没有独立服务端鉴权；权限校验在 React 页面中完成

### 首页轮播图

- 轮播使用 Ant Design `Carousel`（`effect="fade"`），自带左右切换箭头和指示点
- 轮播图片放在 `src/assets/carousel/` 目录中，支持 `png`、`jpg`、`jpeg`、`webp`、`gif`、`svg`
- 页面通过 Vite `import.meta.glob` 自动扫描该目录，按文件名排序轮播，无需修改代码
- 新增或删除图片后，刷新首页即可看到变化
- 首页采用左右两栏布局：左侧为 Footer 导航卡片、个人介绍、音乐盒和视频卡片；右侧上方为轮播，下方为文章区域
- 首页向下滚动、介绍卡片滚过后，左侧音乐盒与视频卡片会固定在视口，不再随页面滚动
- 首页轮播位于右侧上方，图片按容器裁切显示，标题居中显示
- 首页位于页面顶部时隐藏顶部导航栏，向下滚动超过 40px 后显示
- 点击整张文章卡片即可进入文章详情，悬停时卡片边框高亮
- Header 提供亮色 / 暗色主题切换，主题偏好保存在 localStorage
- Footer 改为 2×2 导航布局（首页 / 归档、写文章 / 关于我），移除版权文字并增加顶部间距；Footer 仅在首页左侧栏显示，归档、写文章、关于我等其他页面不再渲染全局 Footer
- 文章卡片展示文章图片与标题（优先使用文章内首张图片，Mock 文章使用 `public/covers/` 中的预设封面；无图片时显示占位图标），并保留作者、日期、摘要和标签
- 个人介绍卡片展示“欢迎来到Faxx的博客”；音乐盒自动读取 `src/assets/music/` 中的音频文件（支持 mp3、wav、ogg、m4a、aac、flac、opus），可播放 / 暂停、切换下一首；展示完整歌曲名与演唱者，卡片下方显示同名 `.lrc` / `.txt` 歌词（文件名格式 `演唱者 - 歌名.ext`，无歌词时显示“暂无歌词”）；目录中已放入“WHITE ALBUM”“恋色空”“深愛”等示例音频及歌词
- 歌词文件支持时间轴格式（如 `[00:31.25]歌词`），播放时自动高亮当前歌词并滚动到可视区域
- 音乐由全局 `MusicProvider` 管理；播放中跳转到任意其他页面时，首页音乐盒会变成左下角悬浮窗继续播放，可暂停、切歌或关闭；关闭后音乐暂停，其他页面不再显示悬浮窗
- 视频卡片使用 `src/assets/video/video.mp4` 与 `src/assets/video/audio.mp3`，卡片按视频比例 1080×1320 自适应，鼠标移入时直接播放画面与配乐（无控制条和提示），移出时暂停并回到开头
- 若浏览器限制了首次无交互自动播放，卡片会先播放静音画面，点击卡片或页面后悬停即可带配乐播放

### 全站背景与飘雪

- 背景图位于 `public/site-background.jpg`，由 `App.jsx` 中的 `.site-background` 固定定位层铺满视口（背景与遮罩样式定义在 `src/index.css`）；固定层使用 `100lvh` 等稳定视口尺寸并开启独立合成层，滚动页面或移动端地址栏收起时背景图片保持不动
- 亮色与暗色主题分别叠加不同透明度的渐变遮罩，并为透明区域文字增加对应主题的文字光晕，保证背景上的内容可读
- 首页左侧区域（导航卡片、个人介绍、音乐盒、视频卡片）和首页文章区域（标题栏、文章卡片、文字信息，文章图片保留）全部使用透明背景
- 其余页面的 Ant Design `Card`（归档统计与年份卡片、登录、写文章、编辑和文章详情等）继续使用半透明毛玻璃背景
- `Snowfall` 组件使用 Canvas 在全站绘制飘雪，雪花位于内容上方、顶部导航和悬浮音乐播放器下方，且不拦截鼠标操作
- 雪花数量随视口尺寸自适应，支持高 DPI；系统开启“减少动态效果”时只绘制静态雪花

### 演示账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | `admin` | `admin123` |
| 普通用户 | `pigStar` | `123456` |

登录页提供“一键填入”按钮，方便演示。使用 `admin` 可管理、编辑和撤回所有文章；使用 `pigStar` 可编辑、撤回其本人的《武汉美食打卡全攻略》一文，无法操作其他作者的文章。

## 阶段七成果

- [x] README 与课程设计报告
- [x] 项目部署与线上验证
- [x] 源仓库 clone 地址：https://github.com/Faxxzzcc/My-first-blog-app.git
- [ ] 任务书、答辩记录表（按学校模板填写）
- 报告文件：`我的博客-React课程设计报告.docx`（同名 PDF 可直接打印）

## 运行方式

```bash
npm install
npm run api   # 终端 1：共享文章 API（http://127.0.0.1:4000）
npm run dev   # 终端 2：前端（http://localhost:5173）
```

默认访问地址：http://localhost:5173。Vite 会将 `/api` 代理到 4000 端口的文章 API。

## 线上部署

- 线上地址：http://8.148.31.114:3000/
- 前端：执行 `npm run build` 生成 `dist/`，上传到服务器 `/var/www/html`；Nginx 托管静态文件并配置 SPA 路由回退到 `index.html`
- 文章 API：`server/index.mjs` 部署到服务器 `/opt/my-blog-api/`，使用 Node 22 运行
  - 运行目录 `/opt/my-blog-api`，数据文件 `/var/lib/my-blog/posts.json`（由环境变量 `POSTS_FILE` 指定）
  - 首次启动没有数据文件时，会从 `server/seed-posts.json` 创建
  - systemd 服务 `my-blog-api.service`，监听 `127.0.0.1:4000`
- Nginx 将 `/api/` 反向代理到 `http://127.0.0.1:4000`，并设置 `client_max_body_size 50m` 以支持文章图片上传
- 80 端口需在阿里云安全组中放行后访问；当前 3000 端口可直接访问
- 本地构建与上传：
  ```bash
  npm run build
  tar -czf blog-dist.tar.gz -C dist .
  scp blog-dist.tar.gz root@8.148.31.114:/tmp/
  ssh root@8.148.31.114 "tar -xzf /tmp/blog-dist.tar.gz -C /var/www/html && systemctl reload nginx"
  ```

## 项目结构

```
my-blog-app/
├── public/                  # 静态资源
│   ├── covers/              # Mock 文章封面
│   └── site-background.jpg  # 全站固定背景图
├── src/
│   ├── assets/carousel/     # 首页轮播图片（自动扫描）
│   ├── assets/music/        # 音乐盒音频（自动扫描）
│   ├── api/
│   │   └── mockData.js      # Mock 数据（用户、文章）
│   ├── components/
│   │   ├── ArchiveItem/     # 归档项组件
│   │   ├── FloatingMusicPlayer/ # 跨页悬浮音乐播放器
│   │   ├── Footer/          # 页脚导航（首页嵌入左侧栏）
│   │   ├── Header/          # 页眉与导航
│   │   ├── MusicBox/        # 首页音乐盒
│   │   ├── PostCard/        # 文章卡片
│   │   ├── PostEditorForm/  # 文章发布 / 编辑共用表单
│   │   ├── PostImageUploader/ # 文章图片上传与预览
│   │   ├── ProtectedRoute/  # 登录守卫与来源页回跳
│   │   └── Snowfall/        # 全站 Canvas 飘雪效果
│   ├── context/
│   │   ├── AuthContext.jsx  # 用户登录状态与持久化
│   │   ├── MusicContext.jsx # 全局音乐播放、歌词同步与跨页状态
│   │   └── PostsContext.jsx # 文章数据、发布 / 编辑 / 撤回与持久化
│   ├── utils/
│   │   ├── postEditor.js    # 标签规范化与摘要自动摘取
│   │   ├── postImages.js    # 文章图片校验、压缩、占位符处理
│   │   └── postPermissions.js # 文章权限判断与修改人名称工具
│   ├── pages/
│   │   ├── About/           # 关于我
│   │   ├── Archive/         # 文章归档
│   │   ├── Auth/            # 登录 / 注册
│   │   ├── EditPost/        # 编辑文章
│   │   ├── Home/            # 首页
│   │   ├── NotFound/        # 404
│   │   ├── PostDetail/      # 文章详情
│   │   └── WritePost/       # 写文章
│   ├── App.jsx              # 路由配置与整体布局
│   ├── App.css              # 布局样式
│   ├── index.css            # 全局样式
│   └── main.jsx             # 项目入口
├── server/
│   ├── index.mjs            # 文章共享 HTTP API
│   └── seed-posts.json      # 初始文章种子数据
├── index.html
├── package.json
├── .gitignore
└── vite.config.js
```

## 路由说明

| 路径 | 页面 | 说明 |
| --- | --- | --- |
| `/` | Home | 首页，展示最新文章 |
| `/auth` | Auth | 登录 / 注册 |
| `/posts/:id` | PostDetail | 文章详情 |
| `/posts/:id/edit` | EditPost | 编辑文章（需登录，作者或管理员） |
| `/write` | WritePost | 写文章（需登录） |
| `/archive` | Archive | 文章归档与统计图表 |
| `/about` | About | 关于我 / 个人资料（需登录） |
| `*` | NotFound | 404 页面 |
#   M y - f i r s t - b l o g - a p p  
 