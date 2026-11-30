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

车险、寿险展业项目的交互展示分别位于 `/myresume/cases/car-insurance-service.html#prototype` 和 `/myresume/cases/life-insurance-sales.html#prototype`。首页每个项目只保留一个标题链接。详情页在对应的设计说明下直接加载站内 HTML 原型，无需点击启动即可操作；放大与收起复用同一个 iframe，保留当前输入和操作状态。“更多”中提供独立打开与重置功能；重置会清除本次演示操作。手机端保留桌面原型布局，可在原型区域横向滑动。

原型源文件放在 `myresume/prototypes/<项目 ID>/index.html`，仅追加 `../bridge.js`，并通过 `data-navigate` 指定原型已有的导航函数，用于同步模块导航、重置及 Esc 收起。原型真实截图存放在 `myresume/assets/prototypes/`。`assets/resume.json` 的 `display.website.prototypes` 配置模块入口。原型内容和网站事实数据分别维护；修改后运行站点构建即可复制到 `dist/`。

请通过 HTTP 静态服务验证完整网站。聊天附件预览器对内嵌页面的限制与实际网页不同，不再用含 Blob iframe 的单文件作为验收版本。

## 内容维护方式

### 1. 更新简历事实
优先修改：
- `assets/resume.json`

其中 `facts` 是职业经历与技能，`personalProjects` 单列 GrooveLog。`display.website.caseStories` 管理首页摘要、个人职责与详情页叙事，指标仍读取项目事实。叙事按业务问题、关键判断、产品实现与验证组织；没有量化结果的项目不填充成果。寿险展业的试点状态与个人职责来自用户补充，原型中的客户量、评分等均不作为项目成果。`display.pdf.projectOrder` 单独管理投递简历中的项目，新增网站案例不会自动扩充当前 PDF 简历。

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

这一步会同时重建 `myresume/index.html`、四个案例页和 `v2-pm/index.html`，再复制到 `dist/`。首页保留抽丝剥茧动画：同一根线随滚动逐步解开，经过四个工作阶段后连接三个职业项目和 GrooveLog；“看项目”导航可直接跳到终点。矮窗口与手机横屏使用紧凑布局，保留动画；减少动态设置关闭自动摆动、鼠标牵引与缓动，保留滚动解线。关闭 JavaScript 时顺序显示文字与项目。详情页保留项目叙事，原型无需启动即可交互。脚本和样式地址带内容哈希版本号，更新后自动读取对应资源。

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
- 保留首页抽丝剥茧的连续动画设计；内容优化不能擅自删除该设计
- 首页沿理开的线连接项目判断与证据；详情按真实项目过程展开，避免重复堆放职责、摘要与总结
- 原型直接可操作，不添加启动遮罩；同一项目只保留必要的导航与工具入口
- 网站、PDF、版本页尽量保持同一份事实口径
- 外链和相对路径以 GitHub Pages 环境可直接打开为准
- 修改与本地验证不包含提交、推送或远端发布；这些操作仅按用户明确要求执行
