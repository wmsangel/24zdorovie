#!/usr/bin/env python3
"""Страницы с малым своим текстом: то, за что AdSense и Google бракуют шаблонные сайты.

Свой текст = слова в основной части страницы минус блоки, повторяющиеся на других
страницах того же сайта (меню, подвал, шаблонные абзацы). Числа подставленные в
шаблон блок не спасают: цифры при сравнении выбрасываются.

  python3 thin_pages.py bilimjol.com [domain ...]      по sitemap живого сайта
  python3 thin_pages.py --dist path/to/dist            по собранной статике (для CI)

Код возврата 1, если есть слабые индексируемые страницы. Порог: --min (150 слов).
"""
import argparse, collections, concurrent.futures as cf, gzip, html.parser, json, pathlib, random, re, sys, urllib.request

UA = "izn-audit/1.0"
SKIP = {"script", "style", "noscript", "svg", "nav", "header", "footer", "aside", "select", "template"}
BLOCK = {"p", "li", "div", "section", "article", "h1", "h2", "h3", "h4", "h5", "h6", "td", "th", "tr", "dt", "dd",
         "summary", "details", "figcaption", "blockquote", "br", "main", "button", "label", "option", "a"}
LEGAL = re.compile(r"/(privacy|terms|contact|about|cookies?|legal|disclaimer|login|signin|account|404)(-[a-z-]+)?/?($|\.html)")


class Page(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.main = 0
        self.noindex = False
        self.all, self.inmain, self.buf = [], [], []

    def flush(self):
        text = " ".join("".join(self.buf).split())
        self.buf = []
        if text:
            self.all.append(text)
            if self.main:
                self.inmain.append(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta" and (a.get("name") or "").lower() in ("robots", "googlebot"):
            self.noindex |= "noindex" in (a.get("content") or "").lower()
        if tag in BLOCK and tag != "a":
            self.flush()
        if tag in SKIP:
            self.skip += 1
        if tag == "main":
            self.main += 1

    def handle_endtag(self, tag):
        if tag in BLOCK and tag != "a":
            self.flush()
        if tag in SKIP and self.skip:
            self.skip -= 1
        if tag == "main" and self.main:
            self.main -= 1

    def handle_data(self, data):
        if not self.skip:
            self.buf.append(data)


def parse(source):
    p = Page()
    p.feed(source)
    p.flush()
    return p.noindex, (p.inmain or p.all)


def words(block):
    return len(re.findall(r"[^\W\d_]{2,}", block))


def key(block):
    return re.sub(r"[\d\W_]+", " ", block.lower()).strip()


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Encoding": "gzip"})
    with urllib.request.urlopen(req, timeout=25) as r:
        body = r.read()
        if body[:2] == b"\x1f\x8b":
            body = gzip.decompress(body)
        if "noindex" in (r.headers.get("X-Robots-Tag") or "").lower():
            body = b'<meta name="robots" content="noindex">' + body
    return body.decode("utf-8", "replace")


def sitemap_urls(domain):
    queue, seen, urls = [], set(), []
    try:
        queue = re.findall(r"(?im)^sitemap:\s*(\S+)", get(f"https://{domain}/robots.txt"))
    except Exception:
        pass
    queue = queue or [f"https://{domain}/sitemap.xml", f"https://{domain}/sitemap-index.xml"]
    while queue and len(seen) < 80:
        s = queue.pop(0)
        if s in seen:
            continue
        seen.add(s)
        try:
            xml = get(s)
        except Exception:
            continue
        locs = [u.replace("&amp;", "&") for u in re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", xml)]
        (queue if "<sitemapindex" in xml else urls).extend(locs)
    return sorted(set(urls))


def score(pages, minimum):
    """pages: {url: (noindex, blocks)} -> (сколько индексируемых, [(слов, url)] слабых)."""
    live = {u: b for u, (no, b) in pages.items() if not no and not LEGAL.search(u)}
    seen = collections.Counter(k for b in live.values() for k in {key(x) for x in b})
    limit = max(2, int(len(live) * 0.02))
    weak = []
    for url, blocks in live.items():
        own = sum(words(x) for x in blocks if seen[key(x)] <= limit)
        if own < minimum:
            weak.append((own, url))
    return len(live), sorted(weak)


def audit(domain, args):
    urls = sitemap_urls(domain)
    total = len(urls)
    if len(urls) > args.sample:
        urls = sorted(random.Random(1).sample(urls, args.sample))
    pages, failed = {}, 0
    with cf.ThreadPoolExecutor(6) as pool:
        jobs = {pool.submit(get, u): u for u in urls}
        for j in cf.as_completed(jobs):
            try:
                pages[jobs[j]] = parse(j.result())
            except Exception:
                failed += 1
    checked, weak = score(pages, args.min)
    return {"site": domain, "in_sitemap": total, "checked": checked, "failed": failed,
            "weak": len(weak), "examples": [u for _, u in weak[:8]], "all_weak": weak}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("domains", nargs="*")
    ap.add_argument("--dist")
    ap.add_argument("--min", type=int, default=150)
    ap.add_argument("--sample", type=int, default=200, help="страниц на сайт из sitemap")
    ap.add_argument("--json", help="куда записать полный результат")
    args = ap.parse_args()
    results = []
    if args.dist:
        root = pathlib.Path(args.dist)
        pages = {"/" + f.relative_to(root).as_posix().removesuffix("index.html"): parse(f.read_text("utf-8", "replace")) for f in root.rglob("*.html")}
        checked, weak = score(pages, args.min)
        results.append({"site": args.dist, "in_sitemap": len(pages), "checked": checked, "failed": 0,
                        "weak": len(weak), "examples": [u for _, u in weak[:8]], "all_weak": weak})
    results += [audit(d, args) for d in args.domains]
    for r in results:
        share = round(100 * r["weak"] / r["checked"]) if r["checked"] else 0
        print(f'{r["site"]}: в sitemap {r["in_sitemap"]}, проверено {r["checked"]}, слабых {r["weak"]} ({share}%), не открылось {r["failed"]}', flush=True)
        for u in r["examples"][:3]:
            print("    ", u)
    if args.json:
        pathlib.Path(args.json).write_text(json.dumps(results, ensure_ascii=False, indent=1))
    sys.exit(1 if any(r["weak"] for r in results) else 0)


if __name__ == "__main__":
    main()
