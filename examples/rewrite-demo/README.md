# QX Rewrite 完整教学范例

这个示例只处理本仓库提供的一份虚构 JSON：修改 `message`，并从 `items` 中移除明确标记为 `kind: "ad"` 的条目。它用于学习“匹配 URL → 检查响应 → 修改 JSON → 返回正文”的过程。

整理日期：2026-12-27。数据全部来自仓库中的 [input.json](input.json)，没有真实用户、账号或业务权益。示例不依赖 HTTP Capture。

## 一、文件如何配合

| 文件 | 作用 | 使用位置 |
| --- | --- | --- |
| [input.json](input.json) | 公开的虚构测试数据 | 在浏览器中访问它的 Raw 地址 |
| [response.js](response.js) | 检查并修改响应正文 | 由重写规则引用；不要当作重写资源单独导入 |
| [rewrite.conf](rewrite.conf) | 一条 QX 原生响应重写规则及一个明确域名 | 导入 QX 的“重写资源” |
| [check_rewrite_demo.js](../../tests/check_rewrite_demo.js) | Node.js 离线测试 | 在本地仓库目录运行 |

固定数据地址：

```text
https://raw.githubusercontent.com/EnCounTernG/quantumultx-rules/main/examples/rewrite-demo/input.json
```

固定资源地址：

```text
https://raw.githubusercontent.com/EnCounTernG/quantumultx-rules/main/examples/rewrite-demo/rewrite.conf
```

这些远程地址只有在对应文件已经提交到公开仓库的 `main` 分支后才可使用。若页面是 404，先检查文件是否已经存在、仓库是否公开、路径大小写是否一致；不要把 404 正文当成脚本问题，也不要在地址中加入访问令牌。

## 二、修改前后会看到什么

原始数据如下：

```json
{
  "demo_id": "encounterng-qx-rewrite-demo-v1",
  "message": "这是仓库提供的原始示例数据。",
  "items": [
    { "id": "article-1", "kind": "content", "title": "示例文章 A" },
    { "id": "ad-1", "kind": "ad", "title": "虚构广告卡片" },
    { "id": "comment-1", "kind": "comment", "title": "示例评论" },
    { "id": "article-2", "kind": "content", "title": "广告识别方法（正常文章）" }
  ],
  "meta": {
    "source": "repository-fixture",
    "version": 1
  }
}
```

重写生效后，数据内容如下。脚本实际输出会采用两空格缩进，数组中的对象也会展开换行：

```json
{
  "demo_id": "encounterng-qx-rewrite-demo-v1",
  "message": "QX 重写示例已生效。",
  "items": [
    { "id": "article-1", "kind": "content", "title": "示例文章 A" },
    { "id": "comment-1", "kind": "comment", "title": "示例评论" },
    { "id": "article-2", "kind": "content", "title": "广告识别方法（正常文章）" }
  ],
  "meta": {
    "source": "repository-fixture",
    "version": 1
  }
}
```

`ad-1` 被移除；正常评论和标题含“广告”两个字的正常文章仍保留。过滤依据只有 `kind === "ad"`，不对标题做关键词猜测。成功处理时 JSON 会重新格式化；不符合处理条件时，原始正文字符串逐字保留。

## 三、在现有 QX 中逐步验证

1. **先看原始结果。** 保持这个教学资源处于停用状态，在浏览器中打开 `input.json` 的 Raw 地址。确认页面包含专用 `demo_id`、原始 `message` 和四条 `items`。如有其他资源处理同一地址，先停用冲突资源。
2. **添加资源。** 在 QX 的“重写资源”中添加上面的 `rewrite.conf` Raw 地址，名称可设为“Rewrite 教学示例”。这是 QX 原生资源，资源解析器关闭。不要导入到分流资源，也不要用它替换完整个人配置。
3. **检查资源内容。** 加载结果应有一条 `script-response-body` 规则，其脚本地址指向本目录的 `response.js`；域名只有明确的 `raw.githubusercontent.com`。应先确认资源和脚本都能正常下载。
4. **沿用已有的正常 HTTPS 调试环境。** 在你已有、可正常工作的 QX 设置中启用该资源及 Rewrite；处理这份 HTTPS 测试响应需要现有 MitM 环境能够正常工作。保持证书校验，不修改信任或真实性保护。若环境尚不可用，先运行下一节的离线测试即可。
5. **访问一个新的测试 URL。** 例如打开 `input.json?demo=1`，再次测试时换成 `?demo=2`。完整示例地址见下方。普通查询串不会改变规则的目标文件，脚本也不读取查询参数内容。浏览器或 CDN 仍可能缓存响应；若遇到 304、重定向或未发起新请求，脚本按设计不改写。
6. **比较结果。** `message` 应变为“QX 重写示例已生效。”，列表由四条变为三条，`comment-1` 和 `article-2` 仍在。此时 HTTP Capture 应保持关闭。不能仅凭页面显示的文字判断网络层已完整验证，结果还需结合你自己的 QX 版本和缓存状态。
7. **结束后停用。** 完成观察后停用或删除这个教学资源，按第六节检查连接范围是否恢复。

测试地址示例：

```text
https://raw.githubusercontent.com/EnCounTernG/quantumultx-rules/main/examples/rewrite-demo/input.json?demo=1
```

如果没有变化，先检查请求是否访问了准确路径、资源是否加载成功、脚本是否可下载、响应是否为 200，以及是否使用了缓存。错误日志中只需查看错误类型；不要上传带账号令牌、Cookie 或私人正文的完整抓包。

HTTP Capture 只适合必要时短时诊断。本例没有读取 Capture 开关，也没有要求开启全域抓包。若只有打开 Capture 才能看到效果，应检查当前 QX 的连接处理设置和资源加载状态，不把全域抓包当作永久依赖。

## 四、脚本里的每一步

| 步骤 | 判断或动作 | 目的 |
| --- | --- | --- |
| URL 与方法 | 精确匹配本仓库 `main/examples/rewrite-demo/input.json`，仅接受 HTTPS、GET；允许普通查询串 | 防止脚本作用于其他仓库、路径、分支或请求方法 |
| HTTP 状态 | `$response.statusCode === 200` | 错误页、重定向、304 等保持原样 |
| 正文类型 | 必须是字符串且可解析为 JSON | 非 JSON 和非文本正文保持原样 |
| 数据标记 | `demo_id` 必须等于本例的固定值 | 限定为约定的教学数据；这个标记只是数据标识，不是身份认证 |
| 结构检查 | 根对象、字符串 `message`、数组 `items`，每个条目有字符串 `kind` | 数据结构不符合约定时，整份正文保持原样 |
| 修改 | 替换 `message`，过滤 `kind === "ad"` | 只演示两个明确的数据操作 |
| 返回 | 只调用一次 `$done`，只提供正文替换 | 状态码和响应头由原响应及 QX 管理 |

QX 在响应阶段提供 `$request` 与 `$response`，通过 `$done` 提交结果。官方示例说明了这些接口；正文相关的长度与编码头由 QX 管理，脚本无需自行写入。见 [官方脚本示例](https://github.com/crossutility/Quantumult-X/blob/master/sample-rewrite-with-script.js) 和 [官方配置说明](https://github.com/crossutility/Quantumult-X/blob/master/sample.conf)。

资源格式采用 [QX 官方重写资源示例](https://github.com/crossutility/Quantumult-X/blob/master/sample-import-rewrite.snippet) 中的原生形式：`hostname` 行加规则行。因此这里的 `rewrite.conf` 没有完整配置文件中的分节，也不需要资源转换。

## 五、路径限制与共享域名的区别

**内容改写只匹配一个文件；MitM 的连接范围按域名工作。** `raw.githubusercontent.com` 是许多仓库共用的域名，本例中的 `hostname` 虽然没有通配符，也不能把连接处理限制在 `input.json` 这一个路径。其他 Raw 文件的正文不会被这个脚本改写，但对同一域名的连接仍可能受到现有 MitM 设置影响。QX 官方配置对 `hostname` 的说明是按 TLS SNI 或目标地址匹配，见 [官方配置说明](https://github.com/crossutility/Quantumult-X/blob/master/sample.conf)。

因此，本例适合短时、可回滚的教学验证；无需为它扩大为全域抓包。如果发现其他应用或资源下载异常，先停用教学资源并撤销本例引入的域名处理，再恢复正常联网。保留原有证书校验，不用放宽校验来处理兼容性问题。

## 六、停用和回滚

1. 在“重写资源”中停用或删除“Rewrite 教学示例”。不要只关闭日志显示。
2. 检查现有配置、其他资源和 HTTP Capture 的附加域名列表：如果 `raw.githubusercontent.com` 仅为本例加入，移除这项。若原来就有，恢复为演示前记录的设置；停用本资源不等于其他来源中的同名设置也会消失。
3. 保持 HTTP Capture 关闭。退出并重开测试页面，用新的普通查询串重新请求，应恢复原始 `message` 和四条列表。若页面仍显示旧内容，先处理浏览器缓存；脚本没有向仓库写入任何修改。
4. 若正常应用仍不能联网，临时停用相关 MitM、Rewrite，再暂停 QX 做对照，分别检查连接处理与代理、DNS、分流问题。无需删除所有个人配置。

## 七、离线测试与验证边界

在有 Node.js 的电脑上进入仓库目录执行：

```bash
node tests/check_rewrite_demo.js
```

测试使用 Node 自带的 `vm` 和断言模块，不需要安装依赖、联网或接入真实 App。它会验证示例数据的实际改写、正常评论保留、URL 边界、非 200 响应、无效 JSON、错误标记、错误数据结构、重复执行，以及异常输入的原始文本保留。脚本若调用网络、日志、通知或持久化接口，测试会失败。

2026-12-27 在 Node.js v24.24.0 上实际运行通过，输出如下：

```json
{
  "checks_passed": 57,
  "positive_url_cases": 4,
  "negative_url_cases": 22,
  "pass_through_cases": 26,
  "script_executions": 57,
  "headers_or_status_overrides": 0,
  "external_api_calls": 0,
  "qx_device_tested": false
}
```

这些是 JavaScript 逻辑与配置边界检查。Node 的正则和执行环境不等于 QX 的实际运行环境，离线通过不能证明设备端脚本下载、证书环境、远程资源刷新、缓存或当前 App 的兼容性。尚未完成 iOS/QX 设备实测时，应将实际效果标为待验证。
