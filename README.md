# $IMABOT 官网

这是当前已部署版本的网页文件包。

## 包内文件

- `site/index.html` 是官网首页，包含工牌、三份工单和交班表。
- `site/press/index.html` 是热敏回执页面。
- `site/officer.webp` 是 Officer Carbon 的猫图。
- `site/plate/` 保存工单素材、字体和交互脚本。
- `docs/IMABOT-Project-Narrative.md` 保存项目叙事和英文简介。

## 本地预览

解压后，在包含 `site/` 的目录运行以下命令。

```sh
python3 -m http.server 8000 --directory site
```

用浏览器打开 http://localhost:8000 。从首页打开第一份工单，完成三份盖章，再到 My Shift 交班。回执和盖章记录保存在当前浏览器。

## 部署

使用静态网站托管，将 `site/` 指定为发布目录，目录入口为 `index.html`。保留 `plate/` 和 `press/` 目录层级。部署成功后访问站点，走一遍盖章、交班和保存 PNG 的流程。

页面中的 Rinat Seif 参考档案仍从原站加载相应媒体，需要联网查看。
