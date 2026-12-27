/*
 * Quantumult X script-response-body 教学示例。
 * 仅处理本仓库的 input.json；网络请求由浏览器发起，脚本自身不联网。
 * 官方接口说明见 README.md。无日志、通知、持久化和请求头修改。
 */
(function () {
  "use strict";

  // 与 rewrite.conf 相同的 URL 边界；结尾断言还会拒绝末尾换行。
  var targetUrl = /^https:\/\/raw\.githubusercontent\.com\/EnCounTernG\/quantumultx-rules\/main\/examples\/rewrite-demo\/input\.json(?:\?[^#\s]*)?$(?![\s\S])/;
  var demoId = "encounterng-qx-rewrite-demo-v1";
  var changedMessage = "QX 重写示例已生效。";
  var result = {};

  try {
    // 不修改时回传原始字符串，不经过 JSON.stringify，保留原有空白。
    // 非字符串正文则不提交正文替换，让 QX 保持原响应。
    if (typeof $response !== "undefined" && $response !== null &&
        typeof $response.body === "string") {
      result.body = $response.body;
    }

    if (typeof $request !== "undefined" && $request !== null &&
        typeof $response !== "undefined" && $response !== null &&
        typeof $request.url === "string" && targetUrl.test($request.url) &&
        $request.method === "GET" && $response.statusCode === 200 &&
        typeof $response.body === "string") {
      var data = JSON.parse($response.body);
      var isDemo = data !== null && typeof data === "object" &&
        !Array.isArray(data) && data.demo_id === demoId &&
        typeof data.message === "string" && Array.isArray(data.items);

      // 结构不符合约定时，整份正文原样放行，不尝试猜测字段含义。
      if (isDemo && data.items.every(function (item) {
        return item !== null && typeof item === "object" &&
          !Array.isArray(item) && typeof item.kind === "string";
      })) {
        var retainedItems = data.items.filter(function (item) {
          return item.kind !== "ad";
        });

        if (data.message !== changedMessage ||
            retainedItems.length !== data.items.length) {
          data.message = changedMessage;
          data.items = retainedItems;
          result.body = JSON.stringify(data, null, 2) + "\n";
        }
      }
    }
  } catch (_) {
    // 例如 JSON 无法解析：使用之前保存的原始正文，不记录内容。
  }

  // 只调用一次；不返回 headers 或 status，不自行覆盖响应头或状态码。
  $done(result);
})();
