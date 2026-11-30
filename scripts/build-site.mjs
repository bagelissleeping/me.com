import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_DIR = resolve(ROOT, 'dist');
const data = JSON.parse(readFileSync(resolve(ROOT, 'assets/resume.json'), 'utf8'));
const basics = data.facts.basics;
const website = data.display.website;
const projectsById = new Map([...data.facts.projects, ...data.personalProjects].map(project => [project.id, project]));
const projects = website.projectOrder.map(id => projectsById.get(id));
const personalProjects = website.personalProjectOrder.map(id => projectsById.get(id));
const allProjects = [...projects, ...personalProjects];
const e = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const arrow = '<span class="arrow" aria-hidden="true">↗</span>';
const storyFor = project => website.caseStories[project.id];
const projectHref = project => `./cases/${project.id}.html`;

function head(title, description, depth = 0) {
  const prefix = depth ? '../' : './';
  return `<!doctype html>
<html lang="zh-CN"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${e(title)}</title><meta name="description" content="${e(description)}">
  <meta name="theme-color" content="#f4f3ef">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='9' fill='%23F4F3EF'/%3E%3Cpath d='M8 29C8 7 29 32 29 12S13 15 32 29' fill='none' stroke='%23325BD6' stroke-width='3'/%3E%3C/svg%3E">
  <link rel="stylesheet" href="${prefix}styles.css"><script src="${prefix}app.js" defer></script>
</head>`;
}

function header(depth = 0) {
  const home = depth ? '../' : './';
  const anchor = depth ? '../' : '';
  const pdf = depth ? '../../PDF/resume-v2-pm.pdf' : '../PDF/resume-v2-pm.pdf';
  return `<a class="skip-link" href="#main">跳到正文</a>
<header class="site-header"><div class="page-width header-inner">
  <a class="brand-name" href="${home}" aria-label="${e(basics.name)}，首页">${e(basics.name)}<span>AI 产品经理</span></a>
  <nav class="site-nav" aria-label="主导航"><a href="${anchor}#projects">看项目</a><a href="${anchor}#contact">联系</a><a class="resume-link" href="${pdf}" download="张慧_AI产品经理_简历.pdf">下载简历${arrow}</a></nav>
</div></header>`;
}

function footer() {
  return `<footer class="site-footer page-width"><span>${e(basics.name)}</span><span>ToB AI 产品</span></footer>`;
}

function projectMeta(project) {
  return `<p class="project-meta"><span>${e(project.shortName)}</span><span>${e(project.status)}</span></p>`;
}

function projectTitle(project) {
  return `<h2><a class="case-link" href="${projectHref(project)}" aria-label="${e(project.shortName)}：${e(storyFor(project).headline)}">${e(storyFor(project).headline)}${arrow}</a></h2>`;
}

function screenshot(project, depth = 0, eager = false) {
  const prototype = website.prototypes[project.id];
  return `<figure class="product-image"><img src="${depth ? '../' : './'}assets/prototypes/${project.id}.png" width="1440" height="900" alt="${e(prototype.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}></figure>`;
}

function homePage() {
  const [car, compliance, life] = projects;
  const personal = personalProjects[0];
  return `${head(`${basics.name}｜ToB AI 产品经理`, website.heroSummary)}
<body class="home-page">${header()}
<main id="main" class="page-width">
  <section class="opening" id="opening"><h1>做toB AI产品，<br>先沉入业务场景。</h1><p>从保险业务走向 AI 产品，<br>我的工作落在规则梳理、产品设计与效果验证里。</p></section>
  <div id="projects" class="projects" aria-label="工作项目">
    <article class="project-feature" id="${car.id}">
      <div class="project-copy">${projectMeta(car)}${projectTitle(car)}<p class="project-summary">${e(storyFor(car).summary)}</p><p class="project-proof">质检准确率 <strong>${e(car.metrics[1].value)}</strong></p></div>
      ${screenshot(car, 0, true)}
    </article>
    <article class="project-rule" id="${compliance.id}">
      <div class="project-copy">${projectMeta(compliance)}${projectTitle(compliance)}<p class="project-summary">${e(storyFor(compliance).summary)}</p><p class="project-proof">4 轮 Prompt 调优，审查准确率 <strong>${e(compliance.metrics[2].value)}</strong></p></div>
      <div class="rule-excerpt" aria-label="审查方案的结构"><p class="excerpt-title">一条规则，形成一份审查方案</p><dl><div><dt>审查什么</dt><dd>审查目标与风险定位</dd></div><div><dt>如何判断</dt><dd>风险分级与判定依据</dd></div><div><dt>怎样处理</dt><dd>修改建议与复检报告</dd></div></dl><p class="excerpt-note">关键风险分级保留人工确认。</p></div>
    </article>
    <article class="project-system" id="${life.id}">
      <div class="project-copy">${projectMeta(life)}${projectTitle(life)}<p class="project-summary">${e(storyFor(life).summary)}</p></div>
      ${screenshot(life)}
    </article>
  </div>
  <section class="personal-story" id="personal"><p class="project-meta">工作之外</p><h2><a class="case-link" href="${projectHref(personal)}">GrooveLog，给自己做的练舞记录。${arrow}</a></h2><p>${e(storyFor(personal).summary)}</p></section>
  <section id="contact" class="contact-section"><h2>聊聊具体的产品问题。</h2><a class="contact-email" href="mailto:${e(basics.email)}">${e(basics.email)}${arrow}</a></section>
</main>${footer()}</body></html>`;
}

function chapter(chapter, id, extra = '') {
  return `<section class="case-section" id="${id}"><div class="reading-width"><h2>${e(chapter.title)}</h2><p>${e(chapter.body)}</p></div>${extra}</section>`;
}

function workflow(steps) {
  return `<ol class="workflow">${steps.map(([title, detail]) => `<li><strong>${e(title)}</strong><span>${e(detail)}</span></li>`).join('')}</ol>`;
}

function prototypeShowcase(project) {
  const prototype = website.prototypes[project.id];
  const source = `../prototypes/${project.id}/index.html`;
  const start = prototype.modules[0].id;
  return `<div class="prototype-evidence" id="prototype" data-prototype data-source="${source}">
    <div class="prototype-shell"><dialog open class="prototype-player" data-prototype-player aria-label="${e(prototype.name)}交互原型">
      <div class="prototype-toolbar">
        <div class="prototype-modules" role="group" aria-label="原型页面">${prototype.modules.map((module, index) => `<button type="button" data-prototype-route="${e(module.id)}" aria-pressed="${index === 0}">${e(module.label)}</button>`).join('')}</div>
        <div class="prototype-tools"><button type="button" class="prototype-expand" data-prototype-expand aria-haspopup="dialog">放大</button><button type="button" data-prototype-close hidden>收起</button><details class="prototype-more"><summary aria-label="更多原型操作">更多</summary><div class="prototype-menu"><a href="${source}#${start}" target="_blank" rel="noopener" data-prototype-open>独立打开</a><button type="button" data-prototype-reset>重置原型</button></div></details></div>
      </div>
      <div class="prototype-viewport"><iframe src="${source}#${start}" data-prototype-frame title="${e(prototype.name)}可交互原型" sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-modals"></iframe></div>
    </dialog></div>
    <p class="prototype-caption">脱敏原型，页面数据与反馈仅用于演示。<span class="mobile-pan-hint">可左右滑动查看完整页面。</span></p>
  </div>`;
}

function caseBody(project) {
  const chapters = storyFor(project).chapters;
  if (project.id === 'car-insurance-service') {
    const routes = `<dl class="service-routes"><div><dt>知识库已有答案</dt><dd>AI 直接回复</dd></div><div><dt>存在相似问题</dt><dd>AI 推荐，人工确认</dd></div><div><dt>复杂问题</dt><dd>转由人工处理</dd></div></dl>`;
    const results = `<div class="case-results"><p><strong>${e(project.metrics[1].value)}</strong><span>质检准确率</span></p><p><strong>${e(project.metrics[0].value)}</strong><span>AI 命中准确率<br>已覆盖微信、小程序、企微与电话等渠道</span></p></div>`;
    return chapter(chapters[0], 'service-decision', routes) + chapter(chapters[1], 'service-solution', prototypeShowcase(project)) + chapter(chapters[2], 'service-evaluation', results);
  }
  if (project.id === 'compliance-agent') {
    const scheme = `<dl class="review-scheme"><div><dt>审查目标</dt><dd>明确材料中需要检查的内容与风险。</dd></div><div><dt>判定规则</dt><dd>记录风险分级规则及判定依据。</dd></div><div><dt>处置建议</dt><dd>输出修改建议，支持后续复检。</dd></div></dl>`;
    const flow = workflow([['规则录入', '生成结构化审查方案'], ['人工确认', '确认关键风险分级'], ['检索与审查', '匹配规则、判断风险'], ['复检报告', '检查修改与输出结果']]);
    const results = `<div class="case-results"><p><strong>${e(project.metrics[2].value)}</strong><span>审查准确率</span></p><p><strong>30 分钟内</strong><span>单份材料审查时间<br>此前需要 1-2 小时</span></p></div><p class="result-context reading-width">方案在 3 家以上保险行业客户的 POC 演示中获得业务认可，目前进入客户试点与合作推广阶段。</p>`;
    return chapter(chapters[0], 'compliance-decision', scheme) + chapter(chapters[1], 'compliance-solution', flow) + chapter(chapters[2], 'compliance-evaluation', results);
  }
  if (project.id === 'life-insurance-sales') {
    return chapter(chapters[0], 'life-insurance-sales-decision', prototypeShowcase(project)) + chapter(chapters[1], 'life-insurance-sales-solution');
  }
  const flow = workflow([['记下一节课', '关联舞室、老师与课程信息'], ['匹配课卡', '记录使用与剩余次数'], ['进入舞蹈档案', '按日历、月份与年度回看']]);
  return chapter(chapters[0], 'groovelog-decision') + chapter(chapters[1], 'groovelog-solution', flow) + chapter(chapters[2], 'groovelog-evaluation', `<a class="external-project" href="${e(project.externalHref)}" target="_blank" rel="noopener">GrooveLog 互动介绍站${arrow}</a>`);
}

function casePage(project) {
  const story = storyFor(project);
  const next = allProjects[allProjects.indexOf(project) + 1];
  return `${head(`${project.name}｜${basics.name}`, story.opening, 1)}
<body class="case-page">${header(1)}
<main class="page-width" id="main">
  <header class="case-opening">${projectMeta(project)}<h1>${e(story.headline)}</h1><p class="case-context">${e(story.opening)}</p><div class="case-scope"><span>${e(story.role)}</span>${project.period.display ? `<span>${e(project.period.display)}</span>` : ''}</div></header>
  ${caseBody(project)}
  ${next ? `<nav class="next-case" aria-label="下一个项目"><span>下一篇</span><a class="case-link" href="./${next.id}.html">${e(next.shortName)}${arrow}</a></nav>` : ''}
</main>${footer()}</body></html>`;
}

function write(path, contents) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${contents.replace(/[\t ]+$/gm, '')}\n`, 'utf8');
}
function copy(relativePath) {
  const source = resolve(ROOT, relativePath);
  if (!existsSync(source)) throw new Error(`找不到发布文件: ${relativePath}`);
  const target = resolve(OUTPUT_DIR, relativePath);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
}
function main() {
  write(resolve(ROOT, 'myresume/index.html'), homePage());
  allProjects.forEach(project => write(resolve(ROOT, 'myresume/cases', `${project.id}.html`), casePage(project)));
  execFileSync(process.execPath, [resolve(ROOT, 'scripts/build-resume.mjs'), 'v2-pm'], { stdio: 'inherit' });
  const publishFiles = ['index.html', 'assets/resume.json', 'PDF/resume-v2-pm.pdf', 'myresume/index.html', 'myresume/app.js', 'myresume/styles.css', 'myresume/prototypes/bridge.js', ...Object.keys(website.prototypes).flatMap(id => [`myresume/prototypes/${id}/index.html`, `myresume/assets/prototypes/${id}.png`]), 'v2-pm/index.html', 'v2-pm/styles.css', 'v2-pm/script.js', 'v2-pm/smart-print.js', ...allProjects.map(project => `myresume/cases/${project.id}.html`)];
  publishFiles.forEach(copy);
  write(resolve(OUTPUT_DIR, '.nojekyll'), '');
  console.log(`站点已生成到 ${OUTPUT_DIR}（${publishFiles.length} 个发布文件）`);
}
main();
