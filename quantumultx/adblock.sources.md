# QX 去广告配置说明

整理日期：2026-12-27。版本：1.0.0。

本版将前期检索中的广告接口事实整理成小范围原生 QX 规则。包含两类资源，分开导入；它们不是完整代理配置，不会添加节点、DNS 或全局抓包开关。

## 文件与导入位置

| 文件 | QX 导入位置 | 内容 |
| --- | --- | --- |
| `adblock.conf` | 重写 → 重写资源 | 11 条精确到应用和广告路径的规则，附带这些规则使用的明确主机名 |
| `ads.list` | 分流 → 分流资源 | 24 条广告服务、广告图片和广告视频域名规则 |

使用文件的 GitHub Raw 地址添加资源，资源解析器保持关闭。`ads.list` 内已指定 `reject` 策略。

`adblock.conf` 是原生远程重写资源，没有 `[rewrite_remote]` 或 `[filter_remote]` 配置段；不要将它导入分流资源。`ads.list` 不应放进重写资源。

域名基础列表不依赖 HTTP Capture 或 MitM。专用 HTTPS 路径规则的生效还取决于 QX 对对应连接的正常处理能力。不要为本配置扩大到全域名抓包，或关闭应用和系统的证书校验；若某个应用与代理处理不兼容，停用该应用对应的处理并恢复正常连接。

## 本版覆盖范围

| 应用 / 类型 | 收录内容 | 未声称覆盖的内容 |
| --- | --- | --- |
| 微博 | 独立广告预加载、开屏请求和广告策略域名 | 普通信息流、评论、发现页、页面精简 |
| 百度贴吧 | 独立 `getFeedAd` 请求 | 帖子、评论、所有 Protobuf 信息流广告 |
| 闲鱼 | 独立开屏与广告曝光请求 | 商品详情、搜索结果、个人主页精简 |
| 菜鸟 / 支付宝小程序 | 两个已知淘宝网关上的专用广告接口 | 所有菜鸟子域名、社区内容或订单功能 |
| 知乎 | 独立开屏、横幅、回答/文章底部商业接口 | 评论、普通推荐、搜索词、完整信息流净化 |
| 小红书 | 专用广告资源接口及已知广告素材域名 | 去水印、普通笔记、搜索热榜、完整信息流净化 |
| 哔哩哔哩 | 开屏广告接口 | 推荐/动态完整净化、播放内容、会员权益 |
| 12306 | 专用广告域名 | 售票和订单接口 |
| 海外广告服务 | Google、Amazon、PubMatic、InMobi 的部分独立广告服务 | YouTube 插播、X/Reddit 信息流、Spotify 权益或 Twitch 插播的全面处理 |

这些规则不会自动点击“跳过”，其作用是阻止匹配的广告请求或让独立广告接口返回空内容。广告预先缓存、接口变更、广告与正常内容共用同一响应，都会影响效果；部分界面可能仍显示广告占位。

## 选择原则

- 广告接口的主机名和路径均有上游规则记录，再限制到本版列出的主机名。
- 不导入上游会员修改、NSFW 提示修改、去水印、页面大幅精简等功能。
- 不屏蔽安全浏览、软件许可、系统更新、推送服务等与本次去广告目标无关的连接。
- 不加载外部 JavaScript，避免上游脚本更新后悄然扩大本配置的修改范围。
- 不拦截 RevenueCat 的通用订阅接口。

精确路径只降低误匹配概率，并不保证 App 不会因空响应而表现异常。若某个 App 的启动、评论、搜索或订单页面异常，先停用该资源，再逐项确认。请不要同时开启多套会处理同一接口的重写合集。

## 来源与致谢

这些是接口和广告域名的核对来源。此交付没有整包复制原项目、没有自动订阅它们，也不声称获得原作者背书。

| 来源 | 用于核对 |
| --- | --- |
| [Quantumult X 官方重写示例](https://github.com/crossutility/Quantumult-X/blob/master/rewrite.md) | 原生 URL 重写语法 |
| [Quantumult X 官方远程重写资源示例](https://github.com/crossutility/Quantumult-X/blob/master/sample-import-rewrite.snippet) | `hostname` 与 URL 规则组成的资源结构 |
| [Quantumult X 官方配置示例](https://github.com/crossutility/Quantumult-X/blob/master/sample.conf) | 分流、重写资源类型与拒绝策略 |
| [ddgksf2013：微博](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/WeiboAds.conf) | 微博独立广告接口 |
| [ddgksf2013：贴吧](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/TieBaAds.conf) | 贴吧独立广告接口 |
| [ddgksf2013：闲鱼](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/GoofishAds.conf) | 闲鱼独立广告接口 |
| [ddgksf2013：菜鸟](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/CainiaoAds.conf) | 菜鸟/小程序广告接口 |
| [app2smile：哔哩哔哩](https://raw.githubusercontent.com/app2smile/rules/master/module/bilibili-qx.conf) | B 站开屏接口 |
| [fmz200：QX 重写合集](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/rewrite.snippet) | 知乎、小红书和 12306 广告接口、素材域名 |
| [fmz200：QX 分流合集](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/filter/filter.list) | 国内外独立广告服务域名；排除了其中不属于纯广告的条目 |

感谢 ddgksf2013、app2smile、fmz200 及其上游贡献者提供的接口和规则资料。具体 App 的兼容性以当前版本实测为准。

## 验证范围

交付前执行了规则结构检查、正则编译检查和 URL 边界测试，包含：广告路径应命中、相似域名/路径不应命中、评论/登录/商品/普通播放/RevenueCat 接口不应命中。上述是静态验证，不等同于在 iPhone/QX 中逐 App 实测。
