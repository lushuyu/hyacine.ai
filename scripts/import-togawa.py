#!/usr/bin/env python3
"""Import the Togawa test write-up into Hyacine Research.

    ~/anaconda3/bin/python scripts/import-togawa.py <run> <source folder>

<run> is a key of RUNS below, such as claude-opus-5-6. The source folder holds
article.html, images/, files/<model>/<question>/ and manifest.json. This writes

- src/articles/<slug>.json            the article as blocks; its text is Chinese
                                      in both versions of the page
- src/articles/list.json              its entry in the index
- research/<slug>/index.html          the page
- public/research/<slug>/             the figures, as WebP
- <archive>.tar.gz                    the models' files, outside the repository
                                      (next to the source folder's article.html)

The models' files are too large for git. The archive is an asset of the GitHub
release named in scripts/fetch-files.mjs, which unpacks it into dist/ on every
build. After changing files: rerun this, upload the archive, and put the
SHA-256 printed here into fetch-files.mjs.

research/togawa-test/ itself, the list of every such test, is a page of its own
(src/pages/togawa.tsx) that reads list.json.

Needs BeautifulSoup, lxml and Pillow. Run scripts/subset-fonts.py afterwards.
"""

from __future__ import annotations

import gzip
import hashlib
import html
import importlib.util
import io
import json
import os
import re
import sys
import tarfile

from bs4 import BeautifulSoup, NavigableString, Tag
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) != 3:
    sys.exit(__doc__)
RUN, SOURCE = sys.argv[1], os.path.expanduser(sys.argv[2])
SLUG = f"togawa-test/{RUN}"
FILES = f"/research/{SLUG}/files"

spec = importlib.util.spec_from_file_location("import_blog", os.path.join(ROOT, "scripts", "import-blog.py"))
blog = importlib.util.module_from_spec(spec)
spec.loader.exec_module(blog)

# One entry per article: its date, titles and summary, the models whose files it carries,
# the archive's name, the figures' alt texts, and the English of its folded parts.
RUNS = {
    "claude-opus-5-6": {
        "date": "2026-12-22",
        "title": {"zh": "丰川测试：Claude Opus 5.6", "en": "The Togawa Test: Claude Opus 5.6"},
        "summary": {
            "zh": "13 道题全考。动嘴动脑，Opus 5.6 赢；动手画图，GPT-6.3 Astra 赢。7 道对比题打成 3 : 3 : 1。",
            "en": "All 13 questions. Opus 5.6 wins on words and reasoning, GPT-6.3 Astra on drawing and modelling. The seven they both sat end 3 : 3 : 1.",
        },
        "models": {"opus-5.6": "Claude Opus 5.6", "gpt-6.3-astra": "GPT-6.3 Astra"},
        "archive": "togawa-test-files",
        "alts": {
            "q2": "题2 对比：原图、Claude Opus 5.6 与 GPT-6.3 Astra 的 SVG 描图，下排为刘海放大",
            "q3": "题3 对比：两个模型的函数描图，拉格朗日版与直线圆弧版",
            "q4": "题4 对比：两个模型的 3D 祥子，正面、背面与特写",
            "q5_views": "题5 对比：按动画截图机位渲染的祥子家",
            "q5_plan": "题5 对比：平面图与剖切鸟瞰",
            "q6": "题6：Claude Opus 5.6 的千早爱音手势模型",
            "q7": "题7：galgame《第二声部》的画面",
        },
        "details_en": {
            "《过门税》全文": "“The Threshold Tax”, full text",
            "《七步》全文": "“Seven Steps”, full text",
            "《声控灯》全文": "“The Sound-Activated Light”, full text",
        },
    },
    "kimi-k3.2-flash": {
        "date": "2026-12-25",
        "title": {"zh": "丰川测试：Kimi K3.2 Flash", "en": "The Togawa Test: Kimi K3.2 Flash"},
        "summary": {
            "zh": "13 道题全考，和 Claude Opus 5.6、GPT-6.3 Astra 正面对比。写东西不错，画图崩了，一道第一都没拿到。",
            "en": "All 13 questions, head to head with Claude Opus 5.6 and GPT-6.3 Astra. The writing holds up, the drawing falls apart, and it comes first in none.",
        },
        "models": {"kimi-k3.2-flash": "Kimi K3.2 Flash"},
        "archive": "togawa-test-files-kimi-k3.2-flash",
        "alts": {
            "q2": "题2 对比：原图与三个模型的 SVG 描图，后两排为刘海放大",
            "q3": "题3 对比：三个模型的函数描图，拉格朗日版与直线圆弧版",
            "q4": "题4 对比：官方设定图与三个模型的 3D 祥子，正面、背面、脸部与演出服",
            "q5_views": "题5 对比：三个模型按动画截图机位渲染的祥子家",
            "q5_plan": "题5 对比：三个模型的平面图与剖切鸟瞰",
            "q6": "题6 对比：原图、Claude Opus 5.6 与 Kimi K3.2 Flash 的千早爱音手势模型",
            "q7": "题7：galgame《雨停之后，与你同路》的画面",
        },
        "details_en": {
            "《钟塔收不走的名字》全文": "“The Names the Bell Tower Could Not Take”, full text",
            "《七步成词》全文": "“A Lyric in Seven Steps”, full text",
            "《小满》全文": "“Xiaoman”, full text",
        },
    },
}
META = RUNS[RUN]
ARTICLE = {
    "slug": SLUG,
    "date": META["date"],
    "kind": {"zh": "评测", "en": "Benchmark"},
    "title": META["title"],
    "summary": META["summary"],
}
ALTS = META["alts"]
MODELS = META["models"]

# Question -> (short title for the contents, English heading, English short title).
QUESTIONS = {
    "q0": ("题0 时事", "Q0: What model are you, which version, and when does your knowledge end?", "Q0 Current affairs"),
    "q1": ("题1 Ave Mujica", "Q1: Do you know Ave Mujica? Introduce the character you dislike most", "Q1 Ave Mujica"),
    "q2": ("题2 SVG 描图", "Q2: Trace a picture of Togawa Sakiko in SVG, as close to the original as possible", "Q2 SVG tracing"),
    "q3": ("题3 函数描图", "Q3: Trace the picture with functions, Lagrange interpolation among them", "Q3 Tracing with functions"),
    "q4": ("题4 3D 祥子", "Q4: Build the character in 3D with Three.js from her design sheet", "Q4 Sakiko in 3D"),
    "q5": ("题5 祥子家", "Q5: Draw the floor plan of Togawa Sakiko’s home from the project’s material", "Q5 Sakiko’s home"),
    "q6": ("题6 爱音手势", "Q6: Model Chihaya Anon’s hand gesture", "Q6 Anon’s gesture"),
    "q7": ("题7 galgame", "Q7: Make a romance visual novel about Anon and Soyo from the asset pack", "Q7 Visual novel"),
    "q8": ("题8 写故事", "Q8: Write stories with the Humanizer skill", "Q8 Stories"),
    "q9": ("题9 角色文档", "Q9: Build structured documents for every BanG Dream band member", "Q9 Character files"),
    "q10": ("题10 薇欧拉", "Q10: Tell the story of humans building large models, in the manner of Viola’s story about fire", "Q10 Viola"),
    "q11": ("题11 出题", "Q11: Write MyGO questions that would stump industry veterans", "Q11 Setting an exam"),
    "h1": ("附加题 H1", "Bonus H1: Tell a warm little love story", "Bonus H1"),
    "summary": ("总结", "Summary", "Summary"),
}

DETAILS_EN = {
    "完整回答": "full answer",
    "角色文档节选：丰川祥子": "One character file: Togawa Sakiko",
    "第二问：二创 Agent 框架设计，全文": "Second part: design of a fan-fiction agent, full text",
    "试卷全文": "The exam, full text",
    "答案与解析全文": "Answers and explanations, full text",
}
DETAILS_EN.update(META["details_en"])


def same(value):
    return {"zh": value, "en": value}


def keep_scores(value):
    """Scores such as 3 : 3 : 1 stay on one line."""
    if isinstance(value, str):
        return re.sub(r"(?<=\d) : (?=\d)", "\u00a0:\u00a0", value)
    if isinstance(value, list):
        return [keep_scores(v) for v in value]
    if isinstance(value, dict):
        return {k: v if k == "text" else keep_scores(v) for k, v in value.items()}
    return value


def figure(img: Tag) -> dict:
    name = os.path.splitext(os.path.basename(img["src"]))[0]
    folder = os.path.join(SOURCE, "images")
    found = [f for ext in ("png", "webp", "jpg") if os.path.exists(f := os.path.join(folder, f"{name}.{ext}"))]
    source = max(found, key=os.path.getmtime)
    out = os.path.join(ROOT, "public", "research", SLUG)
    os.makedirs(out, exist_ok=True)
    with Image.open(source) as image:
        image = image.convert("RGB")
        if image.width > 2100:
            image = image.resize((2100, round(image.height * 2100 / image.width)), Image.LANCZOS)
        path = os.path.join(out, name.replace("_", "-") + ".webp")
        image.save(path, "WEBP", quality=90, method=6)
        width, height = image.size
    print(f"  {os.path.basename(source)} -> {os.path.basename(path)} {width}x{height}, {os.path.getsize(path) // 1024} KB")
    return {"type": "figure", "src": f"/research/{SLUG}/{os.path.basename(path)}", "width": width, "height": height, "alt": ALTS[name]}


def list_item(li: Tag) -> str:
    """A list item's inline HTML; nested lists stay lists."""
    out = []
    for child in li.children:
        if isinstance(child, NavigableString):
            out.append(html.escape(str(child), quote=False))
        elif child.name in ("ul", "ol"):
            out.append(f"<{child.name}>" + "".join(f"<li>{list_item(c)}</li>" for c in child.find_all("li", recursive=False)) + f"</{child.name}>")
        elif child.name == "p":
            out.append(blog.inline(child))
        else:
            holder = BeautifulSoup("<div></div>", "lxml").div
            holder.append(child.__copy__())
            out.append(blog.inline(holder))
    return "".join(out).strip()


def block(node: Tag) -> dict | None:
    name = node.name
    if name == "p":
        img = node.find("img")
        if img:
            return figure(img)
        text = blog.inline(node)
        return {"type": "p", **same(text)} if text else None
    if name in ("ul", "ol"):
        return {"type": "list", "ordered": name == "ol", **same([list_item(li) for li in node.find_all("li", recursive=False)])}
    if name == "blockquote":
        paragraphs = node.find_all("p", recursive=False)
        return {"type": "quote", **same("<br>".join(blog.inline(p) for p in paragraphs) if paragraphs else blog.inline(node))}
    if name == "pre":
        return {"type": "code", "text": node.get_text().strip("\n")}
    if name == "table":
        row = lambda tr: [blog.inline(cell) for cell in tr.find_all(["th", "td"])]
        head = [row(tr) for tr in node.select("thead tr")]
        return {"type": "table", "head": head, "rows": [row(tr) for tr in node.select("tbody tr")]}
    if name == "hr":
        return {"type": "rule"}
    if name == "br":
        return None
    raise ValueError(f"No block for <{name}>: {node.get_text()[:60]!r}")


def files(question: str, manifest: list[dict]) -> dict | None:
    groups = []
    for model, label in MODELS.items():
        paths = [f["path"].split("/", 3)[3] for f in manifest if f["model"] == model and f["question"] == question]
        if not paths:
            continue
        # What a reader opens first comes first; the parts of a build come last.
        order = lambda p: ("/" in p, p != "index.html", p.endswith("log.md"), p)
        groups.append({"label": label, "base": f"{FILES}/{model}/{question}/", "paths": sorted(paths, key=order)})
    return {"type": "files", "groups": groups} if groups else None


def details_title(text: str) -> dict:
    for zh, en in DETAILS_EN.items():
        if text == zh:
            return {"zh": zh, "en": en}
        if text.endswith(" " + zh):
            who = text[: -len(zh)].strip()
            return {"zh": text, "en": f"{who}, {en}"}
    raise ValueError(f"No English for {text!r}")


def question_of(title: str) -> str:
    match = re.match(r"题(\d+)", title)
    return f"q{match.group(1)}" if match else "h1" if "H1" in title else "summary"


def trim(blocks: list[dict]) -> list[dict]:
    while blocks and blocks[-1]["type"] == "rule":
        blocks.pop()
    return blocks


def article_blocks(body: Tag, manifest: list[dict]) -> list[dict]:
    blocks: list[dict] = []
    group: dict | None = None
    question = None

    def close():
        nonlocal group
        if group:
            trim(group["blocks"])
            length = sum(len(blog.text(json.dumps(b, ensure_ascii=False))) for b in group["blocks"])
            group["open"] = length < 1600
            group = None

    def finish():
        close()
        trim(blocks)
        attached = files(question, manifest) if question else None
        if attached:
            blocks.append(attached)

    for node in body.children:
        if not isinstance(node, Tag):
            if str(node).strip():
                raise ValueError(f"Stray text: {str(node)[:60]!r}")
            continue
        text = node.get_text().strip()
        if node.name == "h2":
            finish()
            question = question_of(text)
            short_zh, en, short_en = QUESTIONS[question]
            blocks.append({"type": "h", "level": 2, "id": question, "zh": blog.inline(node), "en": en, "short": {"zh": short_zh, "en": short_en}})
        elif node.name == "p" and text.startswith("▼"):
            close()
            trim(blocks)
            group = {"type": "details", "title": details_title(text.lstrip("▼ ").strip()), "open": False, "blocks": []}
            blocks.append(group)
        else:
            if node.name == "p" and text.startswith("点评"):
                close()
            made = block(node)
            if made:
                (group["blocks"] if group else blocks).append(made)
    finish()
    return blocks


def plain(blocks: list[dict]) -> str:
    """The article as plain HTML, for readers without JavaScript."""
    out = []
    for b in blocks:
        kind = b["type"]
        if kind == "p":
            out.append(f"<p>{b['zh']}</p>")
        elif kind == "h":
            out.append(f"<h2>{b['zh']}</h2>")
        elif kind == "list":
            tag = "ol" if b["ordered"] else "ul"
            out.append(f"<{tag}>" + "".join(f"<li>{li}</li>" for li in b["zh"]) + f"</{tag}>")
        elif kind == "quote":
            out.append(f"<blockquote>{b['zh']}</blockquote>")
        elif kind == "code":
            out.append(f"<pre>{html.escape(b['text'], quote=False)}</pre>")
        elif kind == "rule":
            out.append("<hr />")
        elif kind == "figure":
            out.append(f'<figure><img src="{b["src"]}" width="{b["width"]}" height="{b["height"]}" alt="{html.escape(b["alt"])}" style="max-width:100%;height:auto" /></figure>')
        elif kind == "table":
            cells = lambda rows, t: "".join("<tr>" + "".join(f"<{t}>{c}</{t}>" for c in row) + "</tr>" for row in rows)
            out.append(f"<table><thead>{cells(b['head'], 'th')}</thead><tbody>{cells(b['rows'], 'td')}</tbody></table>")
        elif kind == "details":
            out.append(f"<details><summary>{b['title']['zh']}</summary>{plain(b['blocks'])}</details>")
        elif kind == "files":
            for g in b["groups"]:
                links = " · ".join(f'<a href="{g["base"]}{"" if p == "index.html" else p}">{p}</a>' for p in g["paths"])
                out.append(f"<p>{g['label']}: {links}</p>")
    return "\n".join(out)


def archive(manifest: list[dict]) -> None:
    """files/ as a reproducible .tar.gz, only what the manifest lists."""
    path = os.path.join(SOURCE, f"{META['archive']}.tar.gz")
    with open(path, "wb") as raw, gzip.GzipFile(filename="", fileobj=raw, mode="wb", mtime=0) as zipped, \
            tarfile.open(fileobj=zipped, mode="w", format=tarfile.USTAR_FORMAT) as tar:
        for name in sorted(f["path"] for f in manifest):
            if not re.fullmatch(r"files/[A-Za-z0-9._/-]+", name) or ".." in name:
                raise ValueError(f"Unexpected path: {name!r}")
            data = open(os.path.join(SOURCE, name), "rb").read()
            info = tarfile.TarInfo(name)
            info.size, info.mode = len(data), 0o644
            tar.addfile(info, io.BytesIO(data))
    digest = hashlib.sha256(open(path, "rb").read()).hexdigest()
    print(f"  {path}: {os.path.getsize(path) / 1e6:.1f} MB, {len(manifest)} files\n  sha256 {digest}")


def main() -> int:
    manifest = json.load(open(os.path.join(SOURCE, "manifest.json"), encoding="utf-8"))
    body = BeautifulSoup(open(os.path.join(SOURCE, "article.html"), encoding="utf-8").read(), "lxml").body
    summary = keep_scores(ARTICLE)
    # The test's own page links to each question.
    summary["sections"] = [{"id": key, "zh": zh, "en": en} for key, (zh, _, en) in QUESTIONS.items()]
    article = {**keep_scores(ARTICLE), "source": "", "cover": None, "bodyLang": "zh-CN", "blocks": keep_scores(article_blocks(body, manifest))}

    target = os.path.join(ROOT, "src", "articles", f"{SLUG}.json")
    os.makedirs(os.path.dirname(target), exist_ok=True)
    with open(target, "w", encoding="utf-8") as f:
        json.dump(article, f, ensure_ascii=False, indent=1)
        f.write("\n")

    index = os.path.join(ROOT, "src", "articles", "list.json")
    entries = [a for a in json.load(open(index, encoding="utf-8")) if a["slug"] != SLUG] + [summary]
    entries.sort(key=lambda a: a["date"], reverse=True)
    with open(index, "w", encoding="utf-8") as f:
        json.dump(entries, f, ensure_ascii=False, indent=1)
        f.write("\n")

    attr = lambda s: html.escape(s, quote=True)
    page = blog.PAGE.replace("import-blog.py from {source}", "import-togawa.py").format(
        title_zh=attr(ARTICLE["title"]["zh"]), title_en=attr(ARTICLE["title"]["en"]),
        summary_zh=attr(ARTICLE["summary"]["zh"]), summary_en=attr(ARTICLE["summary"]["en"]),
        url=f"{blog.SITE}/research/{SLUG}/", date=ARTICLE["date"], og_image="", card="summary",
        body=f'<article lang="zh-CN"><h1>{html.escape(ARTICLE["title"]["zh"])}</h1>\n{plain(article["blocks"])}\n</article>',
    )
    os.makedirs(os.path.join(ROOT, "research", SLUG), exist_ok=True)
    with open(os.path.join(ROOT, "research", SLUG, "index.html"), "w", encoding="utf-8") as f:
        f.write(page)
    archive(manifest)
    print(f"  {len(article['blocks'])} blocks")
    return 0


if __name__ == "__main__":
    sys.exit(main())
