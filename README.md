# Quantumult X 广告规则

整理日期：2026-12-27。

本仓库提供一套小范围 QX 原生广告规则，以及经过核对的 GitHub 规则来源目录。规则可分别启停，不包含代理节点、账号、证书或完整个人配置。

## 文件

| 文件 | 用途 | 在 QX 中的导入位置 |
| --- | --- | --- |
| [quantumultx/ads.list](quantumultx/ads.list) | 24 条广告服务及广告素材域名规则 | 分流 → 分流资源 |
| [quantumultx/adblock.conf](quantumultx/adblock.conf) | 11 条独立广告接口规则，覆盖 7 类国内应用 | 重写 → 重写资源 |
| [quantumultx/adblock.sources.md](quantumultx/adblock.sources.md) | 详细覆盖范围、上游来源、限制 | 阅读，无需导入 |
| [quantumultx/catalog.md](quantumultx/catalog.md) | 国内外 GitHub 规则来源及可选扩展 | 阅读，无需整体导入 |

这两个配置文件不是 JavaScript。域名拦截和这些专用广告接口可直接使用 QX 原生规则，无需额外远程脚本。它们也不是完整 QX 配置，不应替换你现有的节点和网络配置。

## 覆盖规模与学习范例

当前两份规则是 24 条分流＋11 条重写的小范围基线，**不代表开源规则全集**。主流上游还有数百至十万级分流条目，以及上千条重写语句。查看 [覆盖规模与扩展方案](quantumultx/coverage.md) 和已核实的 [Only.Ads 等订阅来源](quantumultx/catalog.md)，按需求扩大覆盖。

需要学习完整 Rewrite 流程时，查看 [自有 JSON 教学范例](examples/rewrite-demo/README.md)：包含测试数据、响应脚本、QX 资源和离线测试。范例仅用于修改本仓库的演示响应，不作为日常去广告资源自动启用。

## 远程订阅地址

| 资源 | Raw 地址 | 导入位置 |
| --- | --- | --- |
| 广告域名 | [ads.list](https://raw.githubusercontent.com/EnCounTernG/quantumultx-rules/main/quantumultx/ads.list) | 分流资源 |
| 广告接口 | [adblock.conf](https://raw.githubusercontent.com/EnCounTernG/quantumultx-rules/main/quantumultx/adblock.conf) | 重写资源 |

两个文件均为 QX 原生格式，资源解析器关闭。请选择对应的导入位置。

## 导入与验证

1. 打开 `quantumultx/ads.list`，点击 **Raw**，复制原始文件地址。
2. 在 QX 的 **分流资源** 中添加该地址；本文件已指定 `reject`，**资源解析器关闭**。
3. 保持 HTTP Capture 关闭，先检查常用应用的评论、登录、搜索等功能。该域名文件不依赖 MitM 或 Rewrite。
4. 需要独立广告接口拦截时，再用相同方式将 `quantumultx/adblock.conf` 的 Raw 地址添加到 **重写资源**；**资源解析器关闭**。HTTPS 路径匹配依赖 QX 能正常处理相应连接，请保留正常的证书校验。
5. 不要同时启用多套处理同一接口的重写合集。某个 App 出现异常时，先停用它对应的规则，再检查是否恢复。

请使用公开仓库的 Raw 地址，避免在资源 URL 中附带 GitHub 访问令牌。私有仓库的访问权限需要另外处理，不能保证 QX 可直接读取网页中显示的临时下载地址。

## 覆盖范围

- 国内：微博、贴吧、闲鱼、菜鸟及相关小程序、知乎、小红书、哔哩哔哩的部分独立广告请求；另有 12306 等广告域名。
- 海外：Google、Amazon、PubMatic、InMobi 的部分独立广告投放服务。
- 本版不承诺清除 YouTube 插播、X/Reddit 信息流、Spotify 或 Twitch 等应用的全部广告。广告若与正常内容共用同一接口，简单拦截可能影响正常内容，本版没有整包处理这种响应。

完整清单及出处见 [广告规则说明](quantumultx/adblock.sources.md)。需要更多域名覆盖时，可查看 [规则目录](quantumultx/catalog.md)，先阅读其中的功能差异。

## 验证与维护

交付包含规则格式、去重和 URL 边界的静态检查；检查不会访问真实账号或网络接口。设备端效果仍需在自己的 QX 和 App 版本上验证，静态检查不能证明某个 App 接受空广告响应。

在仓库目录执行 `python3 tests/check_rules.py` 可复现静态检查，包含 11 个广告 URL 正例和 30 个正常接口、相似路径与伪装域名负例。

本仓库没有自动更新上游规则的程序。接口变化后需要重新核对和维护，不应把整理日期理解为所有 App 的实测日期。

接口和域名来源、作者致谢及选择原则见 [adblock.sources.md](quantumultx/adblock.sources.md)。
