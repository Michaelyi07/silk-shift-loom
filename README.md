# 织机攻防

左右换道，Z 对准已经失去护盾的经线切断弹源。消灭七个弹源，第三次击穿即失败。Enter 开始，P 暂停和继续，结算后 R 重试。窗口失焦会暂停。

## 分发与运行

只把 starter 交给解题者，内含 TASK.md 和输入实验台。成品与评分材料由评测方另存。brief.md 保留客户原文，problem.md 是本题的原始玩法要求，playtest.md 是逐项验收与评分表，review.md 为制作和试玩记录，sources.md 说明授权及依赖。SHA256SUMS 是交付版文件的原始哈希。

在全新目录解压，使用 Node.js 22（实测 22.23.1、npm 10.9.8，Windows x64），分别进入 starter 或 reference，执行

```sh
node serve.mjs
```

在桌面 Chromium 打开终端显示的本机地址。成品默认端口 4111，起始项目用 4112。若占用，改用 node serve.mjs 4200。Ctrl+C 关闭。两个目录自带 Phaser 3.90.0 Canvas，无需安装依赖即可离线启动，规则测试同样离线。

## 复核成品

在 reference 中单跑规则用 node --test。仅在需要浏览器自动回放时执行 npm ci 安装测试依赖。首次用 npx playwright install chromium 准备测试浏览器，然后运行

```sh
node replay.mjs
```

有兼容的浏览器时也可通过当前测试进程的 CHROME_BIN 指向可执行文件。本次使用已有的 Chromium Headless Shell 161.0.8219.4 和 Playwright 1.64.0。无须手动为测试开服务。回放在独立端口通过键盘事件输入，?step 只切换为可控时钟，同一 tick 更新规则。另测正常时钟下的键盘、暂停和恢复，不以逐帧回放推算真人难度。自动测试不读取 evidence。每次写入新的 runs 子目录，断言差异会产生非零退出码。只读状态经 inspectRun() 返回副本。

evidence/run.log 记录安装或启动及测试过程，checks.json 对照实际值和目标值，win.json、loss.json 给出逐局输入与事件。PNG 为实机浏览器截图。与本地工具有关的冒烟检查由制作方在包外执行，复核实际游戏用上面的命令即可。
