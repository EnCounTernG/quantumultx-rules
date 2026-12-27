# Quantumult X 广告规则来源目录

核对日期：2026-12-27。以下链接指向上游当前分支，会随作者更新。已读取文件和使用说明，不代表已在每个 App 的当前版本上实测。

本仓库默认使用范围较小的 [ads.list](ads.list) 和 [adblock.conf](adblock.conf)。具体覆盖与来源见 [adblock.sources.md](adblock.sources.md)；本目录中的外部资源均未自动启用。

## 广覆盖分流选项：AWAvenue 秋风广告规则

- 仓库：[TG-Twilight/AWAvenue-Ads-Rule](https://github.com/TG-Twilight/AWAvenue-Ads-Rule)
- 作者的 QX 导入说明：[Quantumult X 使用教程](https://doc.awads.cc/QuantumultX.html)

本次已成功读取以下两个原生 QX 分流文件：

| 版本 | 本次条数 | 订阅地址 |
| --- | ---: | --- |
| 仅广告 Only.Ads | 684 | [AWAvenue-Ads-Rule-QuantumultX-Only.Ads.list](https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/AWAvenue-Ads-Rule-QuantumultX-Only.Ads.list) |
| 完整版 | 1,013 | [AWAvenue-Ads-Rule-QuantumultX.list](https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/AWAvenue-Ads-Rule-QuantumultX.list) |

对于扩大去广告覆盖、减少无关功能干预的目标，优先考虑 Only.Ads。此前未成功读取该变体只是访问问题，目前已经取得正文并核实其标题与条数。

在 QX「分流 → 资源规则」添加选定链接，策略设为 `reject`，资源解析器关闭，使用规则分流模式。它可替代本仓库 24 条小范围 `ads.list`；为便于排查，先使用一个基础列表。它是分流资源，不应导入重写或节点订阅，也不需要 HTTP Capture 常开。

完整版同时包含广告、隐私和“不受欢迎”规则，后者可能涉及更新、推送、P2P/PCDN 等连接，按需选择。更多数量对比、覆盖深度和限制见 [coverage.md](coverage.md)。

## 按 App 查阅的 QX 重写来源

| 来源 | 已核对的 QX 文件 | 内容与取舍 |
| --- | --- | --- |
| [ddgksf2013/Rewrite](https://github.com/ddgksf2013/Rewrite) | [微博](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/WeiboAds.conf) | 包括广告、推荐内容及界面精简；本仓库只取独立广告接口事实，不接入上游整份配置或脚本。 |
| 同上 | [贴吧](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/TieBaAds.conf) | 参考贴吧广告接口；本仓库仅处理独立 `getFeedAd` 请求。 |
| 同上 | [闲鱼](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/GoofishAds.conf) | 参考闲鱼广告接口；本仓库未整包引入商品或页面修改。 |
| 同上 | [菜鸟](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/CainiaoAds.conf) | 参考菜鸟及小程序广告接口；本仓库限定两个已知网关。 |
| [app2smile/rules](https://github.com/app2smile/rules) | [bilibili-qx.conf](https://raw.githubusercontent.com/app2smile/rules/master/module/bilibili-qx.conf) | 上游处理开屏、推荐、动态和播放页广告，依赖 JSON/Protobuf 响应脚本；本仓库只纳入开屏端点。 |

这些仓库包含多个功能模块，部分配置也会调整广告之外的页面内容。QX 格式可读取，不代表整份功能符合每个人的需求。扩展时应逐 App 查看主机名、规则和被引用脚本，不自动整包导入；同一接口只保留一套处理。其他客户端的 `.sgmodule`、`.plugin` 文件不能仅凭后缀相似就当作原生 QX 重写资源使用。

## 大型合集：用于查找接口和域名

[fmz200/wool_scripts](https://github.com/fmz200/wool_scripts) 提供 [QX 重写合集](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/rewrite.snippet) 与 [QX 分流合集](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/filter/filter.list)。本仓库用它们核对知乎、小红书、12306 及国内外广告服务条目。上游涉及应用多，也含遥测、更新等不同性质的规则；本仓库没有整包订阅或复制，扩展时仍需按用途筛选。

## 海外软件的覆盖边界

域名分流可处理部分 Google、Amazon、PubMatic、InMobi 等独立广告服务；广告与正常内容共用域名或响应时，单靠域名规则通常无法可靠区分。本仓库不承诺清除 YouTube、X、Reddit、Spotify、Twitch 的全部广告，也不包含会员权益修改。

网络规则阻止广告请求，不会自动点击“跳过”。缓存广告、接口变化和空响应兼容性都可能影响效果；新增资源后如某个 App 评论、消息或页面加载异常，先停用新增资源，再根据 QX 活动记录确定具体命中。

格式依据：[QX 官方远程重写资源示例](https://github.com/crossutility/Quantumult-X/blob/master/sample-import-rewrite.snippet)、[QX 官方配置示例](https://github.com/crossutility/Quantumult-X/blob/master/sample.conf)。
