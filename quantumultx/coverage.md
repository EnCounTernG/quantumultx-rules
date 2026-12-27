# 覆盖规模与扩展方案

核对日期：2026-12-27（Asia/Shanghai）。以下数量是本次取得的文件快照，后续会随上游更新变化。

## 上一版为什么只有这些应用

本仓库最初的 `ads.list` 有 24 条分流规则，`adblock.conf` 有 11 条重写规则。这是为了收窄匹配范围而手工筛选的 35 条规则，不是上游规则全集，也不能代表开源项目的全部覆盖能力。

这个取舍使第一版适合做小范围兼容性基线，但不适合作为“国内外常用 App 广告全面处理”的完整交付。例如，第一版 B 站只处理开屏接口，而 app2smile 的上游配置还声明处理推荐页、动态和播放页的广告或部分界面内容。

## 开源项目实际有多大

| 项目／文件 | 本次核对结果 | 数字代表什么 |
| --- | ---: | --- |
| 本仓库第一版 | 24 条分流＋11 条重写 | 手工小子集 |
| AWAvenue QX `Only.Ads` | **684 条** | 671 条域名类规则＋13 条 IP 规则，仅广告分类 |
| AWAvenue QX 完整版 | **1,013 条** | 1,000 条域名类规则＋13 条 IP 规则；还包含隐私与“不受欢迎”分类 |
| anti-AD `anti-ad-quanx.txt` | **105,430 条** | `host-suffix` 分流规则，同时涉及广告和隐私保护 |
| fmz200 `filter.list` | **2,760 条** | 分流语句；完全相同整行去重后 2,669 条 |
| fmz200 `rewrite.snippet` | **1,657 条** | 识别到的 URL 重写语句；文件头另声明覆盖约 730 款 App／小程序 |
| ddgksf2013 `Rewrite/AdBlock` | **24 个 `.conf` 文件** | 配置文件数，包含单 App 与多功能配置，不等于 24 款 App 的实测数量 |

计数方法：读取完整正文，排除 BOM、空行及 `#`、`//`、`!`、`;` 开头的注释，然后按语句类型统计。AWAvenue、anti-AD 的统计与各自文件头的条数一致。未对这些规则做逐 App 设备实测。

**规则条数、配置文件数、应用数和有效拦截率是不同指标。** 一个广告服务域名可能被很多 App 共用；一个 App 也可能需要多条规则。十万条域名规则不意味着支持十万款 App，更不意味着一定比几百条经过筛选的规则效果更好。

### fmz200 的混合结构

本次读取的 `rewrite.snippet` 除 1,657 条重写语句外，还混有 2,788 条未注释的分流语句，以及脚本引用。它们与独立分流文件存在重合，不能直接相加为独立覆盖量，也不能把整份文件描述成“纯重写，随便导入即可全部生效”。

“约 730 款 App／小程序”是作者的覆盖声明，不是本次验证了 730 款应用。整包使用前需核对其导入方式、脚本依赖和非广告功能。

## 更适合扩大覆盖的组合

### 1. 基础分流：优先考虑 AWAvenue Only.Ads

与当前 24 条小列表相比，官方 `Only.Ads` 提供了更广的广告服务覆盖，同时不选入该项目单独划分的隐私和“不受欢迎”分类。它仍可能有误拦截，并非所有广告都能通过域名区分。

[Only.Ads 原生 QX 订阅](https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/AWAvenue-Ads-Rule-QuantumultX-Only.Ads.list)

将它添加到 QX **分流资源**，使用 `reject`，资源解析器关闭。为便于定位误拦截，可先停用本仓库 `ads.list`，以这份订阅作为基础列表，而不是同时叠加多个大型列表。基础分流不需要 HTTP Capture 常开。

默认完整版还包含遥测、更新、推送、P2P/PCDN 等不同性质的分类；有这些额外需求时再考虑完整版本。anti-AD 也是广覆盖选项，但其定位同时包含隐私保护。

### 2. App 专项重写：补足信息流等场景

当广告与正常内容使用同一域名、甚至位于同一响应时，域名分流无法可靠区分它们。专项脚本可以解析响应，只移除其中的广告元素，这也是部分上游方案比本仓库第一版更完整的原因。

- **B 站：** app2smile 提供 JSON 与 Protobuf 响应处理，声明覆盖开屏、推荐、动态与播放页；第一版仅保留开屏。
- **高德、微博、闲鱼、菜鸟、贴吧、墨迹天气、网易邮箱、网易云、喜马拉雅等：** 墨鱼 `AdBlock` 目录中有对应配置，可按实际使用的 App 逐项核对。
- **YouTube：** 有专用处理方案；不能把基础域名列表是否含 Google 广告域名，当成能否去除 YouTube 插播的证明。已读取的墨鱼配置还包含画中画、后台播放和翻译等功能，需要先看清所选范围和版本条件。

同一个 App 的同一接口优先保留一套重写。若换成上游更完整的 B 站处理，就停用本仓库对应的开屏规则，避免重复处理同一响应。

### 3. 大型混合合集：覆盖广，但需要先审阅

fmz200 等大型合集适合查找更多 App 的规则。其体量和声明覆盖都远大于本仓库第一版，但这不构成所有规则都适合直接启用的证明。对于已经遇到评论加载异常的设备，优先使用一个基础分流列表，加实际需要的 App 专项规则，便于判断出现问题时是哪项处理造成的。

## 当前仓库做了什么

此次补充了真实规模、已验证的 `Only.Ads` 地址和扩展选择，没有把原有两个订阅地址悄然替换为大型合集。`ads.list` 与 `adblock.conf` 仍保持原来的小范围内容，避免已有订阅自动更新后突然扩大处理范围。

## 主来源

- [AWAvenue 仓库与分类说明](https://github.com/TG-Twilight/AWAvenue-Ads-Rule)
- [AWAvenue Only.Ads 文件](https://github.com/TG-Twilight/AWAvenue-Ads-Rule/blob/main/Filters/AWAvenue-Ads-Rule-QuantumultX-Only.Ads.list)
- [AWAvenue QX 完整版](https://raw.githubusercontent.com/TG-Twilight/AWAvenue-Ads-Rule/main/Filters/AWAvenue-Ads-Rule-QuantumultX.list)
- [AWAvenue 官方 QX 教程](https://doc.awads.cc/QuantumultX.html)
- [anti-AD 仓库](https://github.com/privacy-protection-tools/anti-AD) 与 [QX 文件](https://github.com/privacy-protection-tools/anti-AD/blob/master/anti-ad-quanx.txt)
- [fmz200 重写文件](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/rewrite/rewrite.snippet) 与 [分流文件](https://raw.githubusercontent.com/fmz200/wool_scripts/main/QuantumultX/filter/filter.list)
- [墨鱼 AdBlock 目录](https://github.com/ddgksf2013/Rewrite/tree/master/AdBlock)
- [app2smile B 站 QX 配置](https://raw.githubusercontent.com/app2smile/rules/master/module/bilibili-qx.conf)
- [墨鱼 YouTube 配置](https://raw.githubusercontent.com/ddgksf2013/Rewrite/master/AdBlock/YoutubeAds.conf)

本页引用上游资源供选择，没有镜像整套第三方规则。相应作者、许可和更新由各上游项目说明。
