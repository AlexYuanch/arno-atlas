# Arno Atlas

一份可以旋转展品的佛罗伦萨建筑与雕塑图鉴。四件三维展品和十二个观察热点串起圣母百花大教堂广场、洗礼堂与博物馆藏品。网页和汇报使用英语。

[打开在线展览](https://alexyuanch.github.io/arno-atlas/) · [项目报告](docs/project-report.md) · [英文汇报幻灯片](docs/Arno-Atlas.pptx) · [素材署名](docs/credits.md)

![Santa Maria del Fiore 的授权模型渲染](public/images/cathedral-cover.webp)

## 体验

从首页进入大教堂，点击穹顶上的标记，再拖动模型，观察白色穹肋的走向。可以复制地址栏链接，直接分享这件展品的这个细节。将焦点移到画布后，方向键可以旋转，`+` 和 `-` 可以缩放。

**Ask the guide** 会从展品资料中查找对应的观察说明和历史背景，并提供博物馆来源。**Field notebook** 将观察记录保存在当前浏览器，支持返回原热点、导出 Markdown 和删除单条笔记。浏览器无法加载三维图形时，页面会显示同一展品的静态渲染，文字热点仍可使用。

## 本地运行

需要 Node.js 22.12 或更新的 22.x，或 Node.js 24 及以上版本。Python 3.9 及以上版本可运行可选讲解代理和后端测试。

```sh
npm ci
npm run dev
```

打开终端显示的本地地址。生产构建和测试命令如下。

```sh
npm test
python3 -m unittest discover -s tests -p 'test_*.py'
npm run build
npm run preview
```

## 可选的实时讲解

在线展览使用本地馆藏讲解。开发环境可以启用 DeepSeek 实时问答。在第一个终端通过环境变量或密钥管理器设置 `DEEPSEEK_API_KEY`，然后运行代理。默认模型是 `deepseek-flash`，可用 `DEEPSEEK_MODEL` 修改。[DeepSeek API 说明](https://api-docs.deepseek.com/)

```sh
python3 backend/guide.py
```

在第二个终端启用前端选项，然后在展品页勾选 **Use the live DeepSeek guide**。

```sh
VITE_LIVE_GUIDE=1 npm run dev
```

代理只监听本机的 8001 端口。启用实时模式后，服务会向 DeepSeek 发送问题及当前展品的文字资料。密钥保留在代理进程中。服务不可用时，页面会标明已切回馆藏讲解。

## 摄像头和语音

点击 **Enable camera gestures** 后，浏览器才会请求摄像头权限，下载 MediaPipe 识别组件并在设备上处理画面。单手捏合可旋转，张开手掌可平移，双手捏合后拉开或合拢可缩放。点击停止、离开展品或将页面切到后台都会关闭摄像头。支持语音识别的浏览器还可以听写英语问题，浏览器供应商可能在线处理语音。发送问题前可以检查听写文字。

## 素材许可

每件展品的来源、作者和许可记录在网页 Credits 页面和素材清单中。布鲁内莱斯基面模及其渲染图采用 **CC BY-NC-SA 4.0**，其余三件模型及其渲染图采用 **CC BY 4.0**。[查看完整署名与改动说明](docs/credits.md)
