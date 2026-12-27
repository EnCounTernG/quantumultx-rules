"""Offline format and URL-boundary checks; no App/QX device integration test."""

from pathlib import Path
import json
import re
from urllib.parse import urlsplit


p = Path(__file__).resolve().parents[1] / "quantumultx"
lines = [
    s.strip()
    for s in (p / "adblock.conf").read_text(encoding="utf-8").splitlines()
    if s.strip() and not s.lstrip().startswith("#")
]
hostlines = [s for s in lines if s.startswith("hostname = ")]
assert len(hostlines) == 1
hosts = [h.strip() for h in hostlines[0].split("=", 1)[1].split(",")]
assert len(hosts) == 11 and all("*" not in h for h in hosts)

rules = []
for s in lines:
    if s.startswith("hostname = "):
        continue
    pattern, action = s.split(" url ", 1)
    assert action in ["reject-dict", "reject-200"]
    rules.append(re.compile(pattern))
assert len(rules) == 11

positive = [
    "https://api.weibo.cn/2/ad/preload?test=1",
    "https://boot.biz.weibo.com/v1/ad/realtime",
    "https://tiebac.baidu.com/c/f/ad/getFeedAd?x=1",
    "https://acs.m.goofish.com/gw/mtop.taobao.idle.splash.ads/1.0",
    "https://g-acs.m.goofish.com/gw/mtop.idle.ad.expose/1.0",
    "https://guide-acs.m.taobao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.mshow.cn/1.0",
    "https://acs4miniapp-inner.m.taobao.com/gw/mtop.cainiao.adx.flyad.getad/1.0",
    "https://api.zhihu.com/commercial_api/launch_v2",
    "https://api.zhihu.com/commercial_api/answer/123/bottom-v2?x=1",
    "https://www.xiaohongshu.com/api/sns/v1/ads/resource?x=1",
    "https://app.bilibili.com/x/v2/splash/list?build=1",
]
negative = [
    "https://api.weibo.cn/2/comments/show?id=1",
    "https://api.weibo.cn/2/statuses/container_detail?id=1",
    "https://api.weibo.cn/2/account/login",
    "https://api.weibo.cn/2/ad/preload_debug",
    "https://api.weibo.cn.example.org/2/ad/preload",
    "https://example.org/?url=https://api.weibo.cn/2/ad/preload",
    "https://boot.biz.weibo.com/v1/ad/realtime_other",
    "https://tieba.baidu.com/c/f/pb/page",
    "https://tiebac.baidu.com/c/f/frs/page",
    "https://tiebac.baidu.com/c/f/ad/getFeedAdOther",
    "https://acs.m.goofish.com/gw/mtop.taobao.idle.item.detail/1.0",
    "https://acs.m.goofish.com/gw/mtop.idle.ad.exposure/1.0",
    "https://acs.m.goofish.com.example.org/gw/mtop.idle.ad.expose",
    "https://guide-acs.m.taobao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads._home/1.0",
    "https://guide-acs.m.taobao.com/gw/mtop.cainiao.app.home.v1.bottom.area/1.0",
    "https://guide-acs.m.taobao.com/gw/mtop.cainiao.order.detail/1.0",
    "https://guide-acs.m.taobao.com/gw/mtop.cainiao.guoguo.nbnetflow.ads.mshow_other/1.0",
    "https://api.zhihu.com/comment_v5/answers/123/list",
    "https://api.zhihu.com/answers/123",
    "https://api.zhihu.com/commercial_api/answer/123/bottom-v2-other",
    "https://www.xiaohongshu.com/api/sns/v1/note/123",
    "https://www.xiaohongshu.com/api/sns/v1/ads/resources",
    "https://app.bilibili.com/x/v2/feed/index?x=1",
    "https://app.bilibili.com/x/v2/splash/showroom",
    "https://grpc.biliapi.net/bilibili.app.viewunite.v1.View/View",
    "https://api.revenuecat.com/v1/subscribers/test",
    "https://api.revenuecat.com/v1/receipts",
    "https://gql-fed.reddit.com/",
    "https://www.youtube.com/watch?v=test",
    "https://x.com/i/api/graphql/abc/HomeTimeline",
]
for u in positive:
    assert sum(bool(r.search(u)) for r in rules) == 1, u
    assert urlsplit(u).hostname in hosts, u
for u in negative:
    assert not any(r.search(u) for r in rules), u

filters = [
    s.strip()
    for s in (p / "ads.list").read_text(encoding="utf-8").splitlines()
    if s.strip() and not s.lstrip().startswith("#")
]
assert len(filters) == len(set(filters)) == 24
for s in filters:
    kind, host, action = [v.strip() for v in s.split(",")]
    assert kind in ["host", "host-suffix"] and action == "reject"
    assert re.fullmatch("[a-z0-9.-]+", host)
    assert host not in {
        "google.com", "youtube.com", "amazon.com", "qq.com", "baidu.com",
        "weibo.com", "zhihu.com", "xiaohongshu.com", "bilibili.com",
    }

print(json.dumps({
    "rewrite_rules": len(rules),
    "exact_hosts": len(hosts),
    "filter_rules": len(filters),
    "positive_cases_passed": len(positive),
    "negative_cases_passed": len(negative),
}, ensure_ascii=False))
