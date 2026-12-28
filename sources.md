# 来源与授权 ｜ 织机攻防

|内容与路径|来源、制作方法和使用范围|
|---|---|
|problem.md、starter/TASK.md、playtest.md、review.md、README.md|承制方使用 OpenAI Codex 根据委托编写。brief.md 为委托方提供的任务说明及验收文字，保留原有权属。|
|两工程的 index.html、serve.mjs、game.mjs、rules.mjs、art.mjs、level.json|承制方使用 Codex 原创。规则、角色和关卡数值自行设计，图形由 Canvas 路径、渐变和几何图元实时生成。无导入贴图、音视频、字体文件、成品模型或第三方游戏代码。字体由浏览器从系统回退选取。|
|reference 的 rules.test.mjs、replay.mjs 与 evidence|同一作者编写测试和输入序列，浏览器及 Node 实跑生成记录与截图。截图为本游戏运行画面，未使用客户生产数据。|
|package.json、package-lock.json|依赖配置由作者编写，锁文件由 npm 生成。依赖按各自许可使用。|
|Phaser 3.90.0|[npm 发布包](https://registry.npmjs.org/phaser/-/phaser-3.90.0.tgz) 中 dist/phaser.min.js，Phaser Studio，MIT。实测运行库 SHA-256 为 e92ddef111ba42e92d316979c732311757093688ea1810591cb7aa2858eba7a7。两份 vendor 均含相同原版运行库及许可。|
|EventEmitter3 5.0.4|[npm 包](https://www.npmjs.com/package/eventemitter3/v/5.0.4)，Arnout Kazemier，MIT，Phaser 依赖。保留 EventEmitter3.txt。|
|Playwright、playwright-core 1.64.0|[Microsoft Playwright](https://github.com/microsoft/playwright)，Apache-2.0，许可及声明见 licenses。仅回放验证，运行库由 npm 解析，未打包 node_modules。|
|验证环境（不随包提供）|[Node.js](https://nodejs.org/) 22.23.1（MIT 及随附声明）、[npm](https://github.com/npm/cli) 10.9.8（Artistic-2.0）、[Chromium](https://www.chromium.org/) Headless Shell 161.0.8219.4（BSD 风格及组件各自许可）。|

本次委托中可由作者授权的原创代码、美术、关卡、成品和评测材料，允许委托方用于 AI 模型训练与评测、内部分析、复制、改写加工及衍生造题。第三方部分依据原许可使用和再分发，保留版权及许可声明。没有使用付费素材、个人资料、有效凭证或外部业务接口。
