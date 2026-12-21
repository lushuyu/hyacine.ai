#!/usr/bin/env python3
"""Import analysis posts from blog.lushuyu.com into Hyacine Research.

    ~/anaconda3/bin/python scripts/import-blog.py

For each post in POSTS this reads the published post from the WordPress API
and writes

- src/articles/<slug>.json      the post as blocks, each with its English and
                                Chinese text (the blog prints each paragraph
                                twice, English first)
- src/articles/list.json        title, date and summary of every post, newest
                                first, for the research index
- research/<slug>/index.html    the page, with its meta tags and the whole text
                                in <noscript> for readers and crawlers without
                                JavaScript
- public/research/<slug>/       the post's images, as WebP

Rerunning replaces the generated files; images already downloaded are kept.
Needs BeautifulSoup and Pillow. Run scripts/subset-fonts.py afterwards: the
titles, summaries and headings are set in the site's subset fonts.
"""

from __future__ import annotations

import html
import io
import json
import os
import re
import sys
import urllib.request

from bs4 import BeautifulSoup, NavigableString, Tag
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = "https://blog.lushuyu.com/wp-json/wp/v2"
SITE = "https://hyacine.ai"

# WordPress id -> slug and a one-line summary. Newest first.
POSTS = {
    656: {
        "slug": "kimi-compute-mountain",
        "summary": {
            "zh": "同样把套餐用满，Kimi 套餐里的 K3.1 Pro 一份比 Claude 订阅里的 Opus 5.5 贵 9 倍。放到昇腾上，它的 API 毛利仍有九成，新套餐的杠杆却只有 Claude Max 的 1/13，我倾向于是卡不够。",
            "en": "Maxed out, a serving of K3.1 Pro on a Kimi plan costs 9× what Opus 5.5 does on a Claude plan. On Ascend its API still runs near a 90% gross margin, yet the new plan’s leverage is a thirteenth of Claude Max’s. Most likely there aren’t enough cards.",
        },
    },
    651: {
        "slug": "minimax-m4-distillation",
        "summary": {
            "zh": "蒸馏我不反对，要看的是这条路能不能走下去。MiniMax 缺算力、套餐又紧，不如提高 API 定价、放大套餐杠杆；而 M4 在写代码和科研任务上还追不上 OpenAI 的大杯模型。",
            "en": "I’m not against distillation; what matters is whether the road goes on. Short of compute and with tight plans, MiniMax would do better to raise API prices and widen plan leverage. And on coding and research M4 still trails OpenAI’s top model.",
        },
    },
    646: {
        "slug": "deepseek-price-trap",
        "summary": {
            "zh": "和 DeepSeek 竞争的开源模型厂商，被迫把 API 标价定在它的价格带里，再叠一层订阅杠杆，最后 API 和订阅两头都赚不到钱。DeepSeek 自己不在这个陷阱里。",
            "en": "Open-model makers that compete with DeepSeek are forced into its price band, then stack plan leverage on top, and end up earning nothing on either API or plans. DeepSeek itself stays out of the trap.",
        },
    },
    641: {
        "slug": "ascend-serving-deepseek",
        "summary": {
            "zh": "按 DeepSeek 公布的线上数据，950DT 单卡产出约为 B200 的 2.7 分之一，但按 DeepSeek 自己的采购价，它在昇腾上的 token 成本已和海外自持英伟达的大厂相当。问题是没卡。",
            "en": "From DeepSeek’s production data, a 950DT turns out about 1/2.7 of what a B200 does. Yet at DeepSeek’s own purchase price, its token cost on Ascend now matches that of overseas operators who own their Nvidia racks. The problem is getting the cards.",
        },
    },
}

# Chinese for captions the blog printed in English only. A caption with no
# entry here is left out of the Chinese page.
CAPTIONS_ZH = {
    "Chart from SemiAnalysis InferenceX.": "图表来自 SemiAnalysis InferenceX。",
}

INLINE = {"a", "strong", "em", "b", "i", "code", "br", "sup", "sub"}


def get(url: str) -> bytes:
    request = urllib.request.Request(url, headers={"User-Agent": "hyacine.ai import"})
    with urllib.request.urlopen(request, timeout=60) as response:
        return response.read()


def post_url(post_id: int) -> str:
    return f"{SITE}/research/{POSTS[post_id]['slug']}/"


def rewrite_link(href: str) -> str:
    """Links between migrated posts stay on hyacine.ai."""
    match = re.match(r"https?://blog\.lushuyu\.(?:com|site)/(\d+)\.html(#.*)?$", href)
    if match and int(match.group(1)) in POSTS:
        return f"/research/{POSTS[int(match.group(1))]['slug']}/{match.group(2) or ''}"
    return href


def inline(node: Tag) -> str:
    """The node's content as inline HTML: only a few tags, no classes."""
    out = []
    for child in node.children:
        if isinstance(child, NavigableString):
            out.append(html.escape(str(child), quote=False))
        elif isinstance(child, Tag):
            if child.name == "br":
                out.append("<br>")
            elif child.name in INLINE:
                inner = inline(child)
                name = {"b": "strong", "i": "em"}.get(child.name, child.name)
                if name == "a":
                    href = html.escape(rewrite_link(child.get("href", "")))
                    out.append(f'<a href="{href}">{inner}</a>')
                else:
                    out.append(f"<{name}>{inner}</{name}>")
            else:
                # Spans that only kept MathJax off a dollar sign, and the like.
                out.append(inline(child))
    return "".join(out).strip()


def text(fragment: str) -> str:
    return BeautifulSoup(fragment, "html.parser").get_text()


def lang_of(node: Tag) -> str | None:
    classes = node.get("class") or []
    return "zh" if "lang-zh" in classes else "en" if "lang-en" in classes else None


def split_lang(node: Tag) -> dict:
    """A heading or caption written as English text plus a Chinese span."""
    node = BeautifulSoup(str(node), "html.parser").find()
    zh_span = node.find(class_="lang-zh")
    zh = inline(zh_span) if zh_span else None
    if zh_span:
        zh_span.decompose()
    for br in node.find_all("br"):
        br.decompose()
    en = inline(node)
    return {"en": en, "zh": zh or en}


def heading_id(title: str, taken: set[str]) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", text(title).lower()).strip("-")[:60] or "section"
    slug, n = base, 2
    while slug in taken:
        slug, n = f"{base}-{n}", n + 1
    taken.add(slug)
    return slug


def save_image(url: str, slug: str) -> dict:
    folder = os.path.join(ROOT, "public", "research", slug)
    os.makedirs(folder, exist_ok=True)
    name = os.path.splitext(os.path.basename(url))[0] + ".webp"
    path = os.path.join(folder, name)
    if not os.path.exists(path):
        image = Image.open(io.BytesIO(get(url)))
        image = image.convert("RGBA" if image.mode in ("RGBA", "LA", "P") else "RGB")
        image.save(path, "WEBP", quality=90, method=6)
        print(f"  image {name}: {os.path.getsize(path) // 1024} KB")
    with Image.open(path) as image:
        width, height = image.size
    return {"src": f"/research/{slug}/{name}", "width": width, "height": height}


def blocks_of(content: str, slug: str) -> list[dict]:
    soup = BeautifulSoup(content, "html.parser")
    nodes = [n for n in soup.children if isinstance(n, Tag) and n.name != "style"]
    blocks: list[dict] = []
    ids: set[str] = set()
    i = 0
    while i < len(nodes):
        node = nodes[i]
        lang = lang_of(node)
        classes = node.get("class") or []

        if node.name in ("p", "ul", "ol") and lang:
            # A paragraph or list in one language, normally followed by the other.
            nxt = nodes[i + 1] if i + 1 < len(nodes) else None
            pair = nxt is not None and nxt.name == node.name and lang_of(nxt) not in (None, lang)
            parts = {lang: node, lang_of(nxt): nxt} if pair else {"en": node, "zh": node}
            if pair:
                i += 1
            else:
                print(f"  warning: {node.name} only in {lang}: {node.get_text()[:60]!r}")
            if node.name == "p":
                blocks.append({"type": "p", "en": inline(parts["en"]), "zh": inline(parts["zh"])})
            else:
                blocks.append({
                    "type": "list",
                    "ordered": node.name == "ol",
                    "en": [inline(li) for li in parts["en"].find_all("li")],
                    "zh": [inline(li) for li in parts["zh"].find_all("li")],
                })
        elif node.name in ("h2", "h3"):
            title = split_lang(node)
            blocks.append({"type": "h", "level": int(node.name[1]), "id": heading_id(title["en"], ids), **title})
        elif node.name == "figure" and "wp-block-image" in classes:
            img = node.find("img")
            caption = node.find("figcaption")
            block = {"type": "figure", **save_image(img.get("data-original") or img["src"], slug),
                     "alt": img.get("alt", "")}
            if caption:
                parts = split_lang(caption)
                if not caption.find(class_="lang-zh"):
                    parts["zh"] = CAPTIONS_ZH.get(text(parts["en"]))
                block["caption"] = {k: v for k, v in parts.items() if v}
            blocks.append(block)
        elif node.name == "figure" and "wp-block-table" in classes:
            table = node.find("table")
            rows = []
            for tr in table.find_all("tr"):
                rows.append([inline(cell) for cell in tr.find_all(["th", "td"])])
            head = 1 if table.find("thead") else 0
            blocks.append({"type": "table", "head": rows[:head], "rows": rows[head:]})
        elif node.name == "p":
            blocks.append({"type": "p", "en": inline(node), "zh": inline(node)})
        else:
            print(f"  warning: skipped <{node.name} class={classes}>")
        i += 1
    return blocks


def noscript(article: dict) -> str:
    """The whole post, both languages, as plain HTML."""
    out = []
    for lang in ("zh", "en"):
        tag = "zh-CN" if lang == "zh" else "en"
        out.append(f'<article lang="{tag}"><h1>{html.escape(article["title"][lang])}</h1>')
        for block in article["blocks"]:
            kind = block["type"]
            if kind == "p":
                out.append(f"<p>{block[lang]}</p>")
            elif kind == "h":
                out.append(f"<h{block['level']}>{block[lang]}</h{block['level']}>")
            elif kind == "list":
                tag_name = "ol" if block["ordered"] else "ul"
                out.append(f"<{tag_name}>" + "".join(f"<li>{li}</li>" for li in block[lang]) + f"</{tag_name}>")
            elif kind == "figure":
                cap = block.get("caption", {}).get(lang, "")
                out.append(f'<figure><img src="{block["src"]}" width="{block["width"]}" height="{block["height"]}" '
                           f'alt="{html.escape(block["alt"])}" style="max-width:100%;height:auto" />'
                           + (f"<figcaption>{cap}</figcaption>" if cap else "") + "</figure>")
            elif kind == "table":
                head = "".join("<tr>" + "".join(f"<th>{c}</th>" for c in row) + "</tr>" for row in block["head"])
                body = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in row) + "</tr>" for row in block["rows"])
                out.append(f"<table><thead>{head}</thead><tbody>{body}</tbody></table>")
        out.append("</article>")
    return "\n".join(out)


PAGE = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#fafafa" />

<!-- Generated by scripts/import-blog.py from {source}. -->
<title>{title_zh} · Hyacine Research</title>
<meta name="description" content="{summary_zh}" />
<meta name="author" content="Lu Shuyu" />

<link rel="canonical" href="{url}" />
<link rel="alternate" hreflang="zh-CN" href="{url}" />
<link rel="alternate" hreflang="en" href="{url}" />
<link rel="alternate" hreflang="x-default" href="{url}" />

<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=pansy" />
<link rel="apple-touch-icon" href="/favicon.svg?v=pansy" />

<meta property="og:type" content="article" />
<meta property="og:site_name" content="Hyacine.AI" />
<meta property="og:title" content="{title_en}" />
<meta property="og:description" content="{summary_en}" />
<meta property="og:url" content="{url}" />
<meta property="og:locale" content="zh_CN" />
<meta property="og:locale:alternate" content="en_US" />
<meta property="article:published_time" content="{date}" />
{og_image}
<meta name="twitter:card" content="{card}" />
<meta name="twitter:title" content="{title_en}" />
<meta name="twitter:description" content="{summary_en}" />

<link rel="preload" href="/fonts/DMSans.woff2" as="font" type="font/woff2" crossorigin />
</head>
<body>
<div id="root"></div>
<noscript>
<div style="max-width:680px;margin:0 auto;padding:48px 24px;font:17px/1.75 system-ui,sans-serif;color:#18182c">
<p><a href="/research/" style="color:#4839bd">← Hyacine Research</a></p>
{body}
</div>
</noscript>

<script type="module" src="/src/main-article.tsx"></script>
</body>
</html>
"""


def main() -> int:
    articles = []
    for post_id, meta in POSTS.items():
        slug = meta["slug"]
        if slug == "hatb":
            raise ValueError("Reserved research page: hatb")
        print(f"{post_id} -> {slug}")
        post = json.loads(get(f"{API}/posts/{post_id}?_fields=date,modified,link,title,content,featured_media"))
        title = html.unescape(post["title"]["rendered"])
        en, _, zh = (part.strip() for part in title.partition(" / "))
        article = {
            "slug": slug,
            "source": post["link"].replace("http://", "https://"),
            "date": post["date"][:10],
            "title": {"zh": zh or en, "en": en},
            "summary": meta["summary"],
            "blocks": blocks_of(post["content"]["rendered"], slug),
        }
        cover = None
        if post.get("featured_media"):
            media = json.loads(get(f"{API}/media/{post['featured_media']}?_fields=source_url"))
            cover = save_image(media["source_url"], slug)["src"]
        article["cover"] = cover

        with open(os.path.join(ROOT, "src", "articles", f"{slug}.json"), "w", encoding="utf-8") as f:
            json.dump(article, f, ensure_ascii=False, indent=1)
            f.write("\n")

        os.makedirs(os.path.join(ROOT, "research", slug), exist_ok=True)
        attr = lambda s: html.escape(s, quote=True)
        page = PAGE.format(
            source=article["source"],
            title_zh=attr(article["title"]["zh"]), title_en=attr(article["title"]["en"]),
            summary_zh=attr(meta["summary"]["zh"]), summary_en=attr(meta["summary"]["en"]),
            url=f"{SITE}/research/{slug}/", date=article["date"],
            og_image=f'<meta property="og:image" content="{SITE}{cover}" />' if cover else "",
            card="summary_large_image" if cover else "summary",
            body=noscript(article),
        )
        with open(os.path.join(ROOT, "research", slug, "index.html"), "w", encoding="utf-8") as f:
            f.write(page)
        articles.append({k: article[k] for k in ("slug", "date", "title", "summary")})
        print(f"  {len(article['blocks'])} blocks")

    # Articles that did not come from the blog keep their entries.
    index = os.path.join(ROOT, "src", "articles", "list.json")
    ours = {a["slug"] for a in articles}
    with open(index, encoding="utf-8") as f:
        articles += [a for a in json.load(f) if a["slug"] not in ours]
    articles.sort(key=lambda a: a["date"], reverse=True)
    with open(index, "w", encoding="utf-8") as f:
        json.dump(articles, f, ensure_ascii=False, indent=1)
        f.write("\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
