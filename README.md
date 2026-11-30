# ZH简历

这是一个用于个人展示、简历投递和 GitHub Pages 发布的静态站点仓库。

## 目录说明

- `index.html`：公开入口，跳转到 `myresume/`
- `myresume/`：个人网站首页、车险／合规／寿险展业／GrooveLog 详情页及共用样式、交互
- `myresume/prototypes/`：脱敏 HTML 原型及与详情页同步导航的脚本
- `v2-pm/`：简历页面版本，用于打印和投递
- `assets/resume.json`：简历事实源
- `PDF/`：导出的简历 PDF
- `scripts/build-resume.mjs`：根据 `assets/resume.json` 生成 `v2-pm/`
- `scripts/export-pdf.mjs`：导出 PDF
- `scripts/build-site.mjs`：从统一数据源生成静态首页、详情页及简历页，将指定发布文件整理到 `dist/`

## 本地预览

建议先生成发布目录，再用静态服务打开：

```bash
node scripts/build-site.mjs
python -m http.server 8000 --directory dist
```

打开 `http://localhost:8000/myresume/`。无需安装新的前端依赖。

车险、寿险展业项目的交互展示分别位于 `/myresume/cases/car-insurance-service.html#prototype` 和 `/myresume/cases/life-insurance-sales.html#prototype`。首页保留原有详情页链接，并增加“体验原型”入口。原型点击后从站内 HTML 路径加载，可以在详情页内操作、放大或独立打开；放大与返回复用同一个 iframe，保留当前输入和操作状态。“重新开始”会重载原型，清除本次演示操作。手机端保留桌面原型布局，可横向滑动。

原型源文件放在 `myresume/prototypes/<项目 ID>/index.html`，仅追加 `../bridge.js`，并通过 `data-navigate` 指定原型已有的导航函数，用于同步模块导航、重新开始及 Esc 返回。封面来自原型的真实截图，存放在 `myresume/assets/prototypes/`。`assets/resume.json` 的 `display.website.prototypes` 配置模块入口及导览说明。原型内容和网站事实数据分别维护；修改后运行站点构建即可复制到 `dist/`。

请通过 HTTP 静态服务验证完整网站。聊天附件预览器对内嵌页面的限制与实际网页不同，不再用含 Blob iframe 的单文件作为验收版本。

## 内容维护方式

### 1. 更新简历事实
优先修改：
- `assets/resume.json`

其中 `facts` 是职业经历与技能，`personalProjects` 单列 GrooveLog；首页与详情共用项目的 `layers`、职责及成果。`display.website` 管理标题、简介和项目顺序。寿险展业的试点状态与个人职责来自用户补充，原型中的客户量、评分等均不作为项目成果。`display.pdf.projectOrder` 单独管理投递简历中的项目，新增网站案例不会自动扩充当前 PDF 简历。

### 2. 生成简历页面

```bash
node scripts/build-resume.mjs v2-pm
```

### 3. 导出 PDF

```bash
node scripts/export-pdf.mjs v2-pm
```

### 4. 生成可发布网站

```bash
node scripts/build-site.mjs
```

这一步会同时重建 `myresume/index.html`、四个案例页和 `v2-pm/index.html`，再复制到 `dist/`。首页在同一个线团上用正常滚动呈现四种产品工作方法，最终连向三个职业项目和 GrooveLog。导航“看项目”可直接跳到终点。视口高度不超过 700px、减少动态效果或关闭 JavaScript 时，方法和项目改为静态顺序展示，避免项目被裁切；脚本还处理返回进度、详情客服分流示意和邮箱复制。

不要手动维护生成 HTML 中的职业事实。改数据后重新构建，避免首页与详情失步。发布目录不复制项目规范、开发文档、源码脚本或开发用截图，也不删除已有 `dist/` 内容；当前构建按明确的文件清单覆盖对应发布文件，并包含两个交互原型及其封面。

`PDF/resume-v2-pm.pdf` 使用父项目最新原版风格简历 PDF；PDF 是独立资源，不由站点构建重新导出。修改简历事实后先核对并更新这一文件，再发布网站。

## GitHub Pages 发布

仓库已准备好 GitHub Pages 的静态部署流程：

- 工作流文件：`.github/workflows/deploy.yml`
- 发布目标：`dist/`
- 触发方式：推送到 `main` 分支或手动执行 workflow

发布后，以下路径应可直接访问：

- 网站首页：`/`
- 个人网站：`/myresume/`
- 车险客服：`/myresume/cases/car-insurance-service.html`
- 合规审查：`/myresume/cases/compliance-agent.html`
- 寿险展业：`/myresume/cases/life-insurance-sales.html`
- GrooveLog：`/myresume/cases/groovelog.html`
- 简历版本：`/v2-pm/`
- PDF 简历：`/PDF/resume-v2-pm.pdf`

## 维护原则

- 简历事实以 `assets/resume.json` 为准
- 首页以连续解线叙事展示业务问题、AI／人工边界、流程和评测迭代；同一根线在终点连接完整案例，经历与技能由简历入口查看
- 网站、PDF、版本页尽量保持同一份事实口径
- 外链和相对路径以 GitHub Pages 环境可直接打开为准
- 修改与本地验证不包含提交、推送或远端发布；这些操作仅按用户明确要求执行
