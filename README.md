# 入画汴京

《清明上河图》数字交互展览 · Vue 3 纯前端实训版 2.1

## 打开作品

**从 GitHub 获取源码**　选择 `web-v2` 分支。推荐 Node.js 22.12 或更高版本。

```sh
git clone --branch web-v2 --single-branch https://github.com/Karasumikura/into-bianjing.git into-bianjing-v2
cd into-bianjing-v2
npm ci
npm run dev
```

**使用已构建的课堂演示包**　完整解压后，在 Windows 上双击「启动App.cmd」。演示包已附 dist，演示时无需安装依赖。启动窗口会显示本机网址，默认使用 http://127.0.0.1:4178/ 。按 Ctrl+C 关闭服务。其他系统可在项目目录运行 node scripts/serve.mjs，再打开终端显示的网址。

在首页的虹桥图上移动鼠标或滑动手指，可以看到涟漪。点「展开画卷」进入长卷漫游。拖动画面、滚动鼠标或双指缩放，点光标查看讲解。点「全卷」可看画卷首尾，再点画面中的位置放大。也可从首页右下角「查看全卷」直接进入。

登录使用本机昵称。可点「使用演示账号『汴京访客』进入」，也可注册新昵称。笔记按昵称分别显示，收藏、偏好、答题成绩和探索记录在当前浏览器内共享。模拟账号不设密码。更换浏览器、域名或端口会切换到另一份本地数据。语音讲解使用系统提供的中文语音。

## 操作示例

1. 打开主题探索，点高级筛选，输入「虹桥」，主题选「建筑」，篇章选「虹桥」。刷新结果页后，筛选条件仍然保留。
2. 点「虹桥结构」并收藏，进入我的藏阁。游客第一次写笔记需要选择本机昵称，登录后会回到表单。
3. 点击保存后的标题可进入笔记详情。在分类管理中新建「建筑」和子类「桥梁」，编辑笔记时选择归属。删除子类会将其中的记录移回上级。删除顶层分类时直属笔记转入未分类。
4. 设置中的深色模式控制页面外观，画卷光影单独保存。进入汴京寻宝的探索统计，可按主题查看四张图。每日阅读在本机按故事编号去重，保留最近 30 天，历史数据没有日期时不补记。

## 开发与测试

开发环境可选 Node.js 20.19+ 或 22.12+。在项目根目录执行下列命令。

```sh
npm ci
npm run dev
```

修改源码后运行 npm run build 更新 dist。启动脚本始终优先使用 dist。需要自动化测试时先停止占用 5173 端口的开发服务器。测试默认使用 Windows 标准安装位置的 Chrome，其他环境先执行 npx playwright install chromium。

```sh
npm run build
npm test
node scripts/check-offline.mjs
```

## 代码导读

| 文件 | 内容 |
| --- | --- |
| src/main.js、src/App.vue | Vue 挂载、导航、环境音、设置 |
| src/router.js | 18 条路由记录，17 个视图组件，含动态参数、登录守卫和 404 |
| src/store.js | Pinia 管理探索、收藏、昵称、偏好、笔记与持久化 |
| src/data.js | 5 章、15 则故事、4 类主题、5 道问答 |
| src/views/Home.vue、Scroll.vue | 卷面拖动、章节定位、缩放、自动导览和语音 |
| src/views/Explore.vue、Search.vue、Story.vue | 条件查询、网址同步、故事详情 |
| src/views/Collection.vue、Quests.vue、Stats.vue | 藏阁、答题集印、按主题统计 |
| src/views/Notes.vue、NoteDetail.vue、Editor.vue | 列表、详情、预览、分页、删除确认与表单校验 |
| src/views/Login.vue、Profile.vue、Settings.vue | 本机昵称、个人中心和偏好 |
| src/components | Folio 统一内页标题，StoryCards 共用故事目录，DetailArt 按热点坐标选取卷面局部 |
| src/views/Categories.vue、src/library.js | 三级分类树、下级筛选、按本地日期计数 |
| src/components/ReadingCharts.vue | 最近 7 天或 30 天的每日阅读、分段收藏统计 |
| src/styles | 设计变量、内页排版和表单样式 |
| public/sw.js | 生产版离线缓存 |

## 画作与素材

北宋张择端《清明上河图》，绢本设色，故宫博物院藏。公开图像来自 [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Alongtheriver_QingMing.jpg)。原图为 38,414 × 1,800 像素。网页全卷预览使用 6,000 × 281 像素的缩略图。漫游时使用 16 张高度为 1,200 像素的 WebP 切片。字体取自本机。

网页所需图片均在 public/art 下。Git 仓库已包含所有运行所需的切片。需要重新切片时，将前文所列的原始 JPG 文件放到 `assets-source/scroll.jpg`，运行 `node scripts/prepare-art.mjs`。

画作尺寸与虹桥段的讲解参考[故宫博物院藏品说明](https://www.dpm.org.cn/collection/paint/228226.html)、[余辉谈《清明上河图》](https://www.thepaper.cn/newsDetail_forward_23508581)和[余辉对桥下船只的解读](https://www.thepaper.cn/newsDetail_forward_11198561)。

## 引文与展示

首页虹桥题诗取自明代李东阳《题清明上河图》，主题区引金代张著跋。五段导览选录卷后题跋与《东京梦华录》。网页使用简体字和现代标点。带引号的文字列出出处，其余局部说明为画面简注。

- [故宫博物院院刊《张择端〈清明上河图〉卷跋文考释》附录](https://img.dpm.org.cn/Uploads/File/2018/06/04/u5b150c65d4a66.pdf#page=17)
- [故宫博物院《〈清明上河图〉张著跋文考略》](https://www.dpm.org.cn/explode/others/208702.html)
- [孟元老《东京梦华录》卷一](https://zh.wikisource.org/zh-hans/東京夢華錄/卷一)

首页题字优先使用本机的华文行楷，其他设备会依次选用楷体或宋体。题签、云纹、水纹与四角纹样位于 src/components/GoldMount.vue 和 src/styles/ornament.css。关闭沉浸动效可以停用水纹动画和涟漪。外部资料链接需要网络，画卷、题跋摘录和本机笔记可离线查看。
