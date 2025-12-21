#!/usr/bin/env python3
from __future__ import annotations

import argparse
import os
import re
import sys
from collections import deque
from dataclasses import dataclass
from typing import Iterable
from urllib.parse import urljoin, urldefrag, urlparse

import requests


ALLOWED_HOSTS = {"docs.base.org"}
ALLOWED_TEXT_EXTENSIONS = {".md", ".mdx", ".txt"}

SAFE_DOCS_PATH_RE = re.compile(r"^/[A-Za-z0-9/_.-]+$")

MARKDOWN_INLINE_LINK_RE = re.compile(r"\]\(([^)]+)\)")
MARKDOWN_REFERENCE_DEF_RE = re.compile(r"^\s*\[[^\]]+\]:\s*(\S+)\s*$", re.MULTILINE)
HREF_ATTR_RE = re.compile(r"""href\s*=\s*["']([^"']+)["']""", re.IGNORECASE)
PLAIN_DOCS_URL_RE = re.compile(r"https?://docs\.base\.org/[^\s)\"'>]+")


@dataclass(frozen=True)
class WorkItem:
    url: str
    depth: int


def _strip_wrapping_punctuation(raw: str) -> str:
    value = raw.strip()
    if value.startswith("<") and value.endswith(">") and len(value) >= 2:
        value = value[1:-1].strip()
    return value


def normalize_docs_url(raw_url: str, *, base_url: str) -> str | None:
    value = _strip_wrapping_punctuation(raw_url).replace("\\", "")
    value = value.rstrip(".,;:")
    if not value or value.startswith("#"):
        return None
    if value.startswith(("mailto:", "tel:", "javascript:")):
        return None

    resolved = urljoin(base_url, value)
    resolved, _fragment = urldefrag(resolved)
    parsed = urlparse(resolved)

    if parsed.scheme not in {"http", "https"}:
        return None
    if parsed.netloc not in ALLOWED_HOSTS:
        return None

    path = parsed.path or "/"
    if path == "/":
        return None
    if "%" in path:
        return None
    if not SAFE_DOCS_PATH_RE.fullmatch(path):
        return None

    # Drop query params to keep output stable.
    return f"https://{parsed.netloc}{path}"


def page_id(url: str) -> str:
    parsed = urlparse(url)
    path = parsed.path
    if path.endswith((".md", ".mdx")):
        path = re.sub(r"\.(md|mdx)$", "", path)
    return f"https://{parsed.netloc}{path}"


def candidate_document_urls(url: str) -> list[str]:
    parsed = urlparse(url)
    base = f"https://{parsed.netloc}"
    path = (parsed.path or "/").rstrip("/")

    if not path or path == "":
        return []

    ext = os.path.splitext(path)[1].lower()
    if ext and ext not in ALLOWED_TEXT_EXTENSIONS:
        return []

    for ext in ALLOWED_TEXT_EXTENSIONS:
        if path.endswith(ext):
            if ext == ".txt":
                return [base + path]
            root_path = re.sub(r"\.(md|mdx)$", "", path)
            return [base + root_path + ".md", base + root_path + ".mdx"]

    return [base + path + ".md", base + path + ".mdx"]


def extract_candidate_links(text: str) -> set[str]:
    links: set[str] = set()
    links.update(MARKDOWN_INLINE_LINK_RE.findall(text))
    links.update(MARKDOWN_REFERENCE_DEF_RE.findall(text))
    links.update(HREF_ATTR_RE.findall(text))
    links.update(PLAIN_DOCS_URL_RE.findall(text))
    return links


def url_to_output_path(url: str, output_dir: str) -> str:
    parsed = urlparse(url)
    rel_path = (parsed.path or "").lstrip("/")
    if not rel_path:
        raise ValueError(f"Refusing to write empty path for {url}")

    rel_path = os.path.normpath(rel_path)
    if rel_path.startswith(".."):
        raise ValueError(f"Refusing to write outside output dir: {url}")

    return os.path.join(output_dir, rel_path)


def write_text_file(path: str, text: str) -> None:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(text)
        if not text.endswith("\n"):
            handle.write("\n")


def iter_new_work_items(
    *,
    text: str,
    source_url: str,
    depth: int,
    max_depth: int | None,
) -> Iterable[WorkItem]:
    if max_depth is not None and depth >= max_depth:
        return []

    items: list[WorkItem] = []
    for raw in extract_candidate_links(text):
        normalized = normalize_docs_url(raw, base_url=source_url)
        if normalized is None:
            continue
        items.append(WorkItem(url=normalized, depth=depth + 1))
    return items


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(
        description="Recursively download docs.base.org MD/MDX/TXT documents starting from an llms.txt index.",
    )
    parser.add_argument(
        "--start-url",
        default="https://docs.base.org/get-started/llms.txt",
        help="Starting URL (default: get-started/llms.txt)",
    )
    parser.add_argument(
        "--output-dir",
        default=".",
        help="Directory to write files into (default: current directory)",
    )
    parser.add_argument(
        "--max-pages",
        type=int,
        default=2000,
        help="Maximum number of pages to download (default: 2000)",
    )
    parser.add_argument(
        "--max-depth",
        type=int,
        default=None,
        help="Maximum link depth to crawl (default: unlimited)",
    )
    parser.add_argument(
        "--timeout-seconds",
        type=int,
        default=30,
        help="HTTP request timeout (default: 30)",
    )
    parser.add_argument(
        "--skip-existing",
        action="store_true",
        help="Skip downloads if a non-HTML file already exists locally",
    )
    args = parser.parse_args(argv)

    start_url = normalize_docs_url(args.start_url, base_url=args.start_url) or args.start_url
    if urlparse(start_url).netloc not in ALLOWED_HOSTS:
        raise SystemExit(f"start-url must be on {sorted(ALLOWED_HOSTS)}; got {start_url}")

    output_dir = os.path.abspath(args.output_dir)
    os.makedirs(output_dir, exist_ok=True)

    session = requests.Session()
    session.headers.update(
        {
            "User-Agent": "base-docs-downloader/1.0 (+https://docs.base.org)",
            "Accept": "text/plain,text/markdown,text/x-markdown,*/*;q=0.1",
        }
    )

    queue: deque[WorkItem] = deque([WorkItem(url=start_url, depth=0)])
    seen_pages: set[str] = set()
    downloaded = 0
    failures: list[str] = []

    while queue and downloaded < args.max_pages:
        item = queue.popleft()
        pid = page_id(item.url)
        if pid in seen_pages:
            continue
        seen_pages.add(pid)

        candidates = candidate_document_urls(item.url)
        if not candidates:
            continue

        response = None
        final_url = None
        final_text = None
        for candidate in candidates:
            out_path = url_to_output_path(candidate, output_dir)
            if args.skip_existing and os.path.exists(out_path):
                try:
                    with open(out_path, "r", encoding="utf-8") as handle:
                        local_text = handle.read()
                except OSError:
                    local_text = ""
                if not local_text.lstrip().lower().startswith("<!doctype html"):
                    response = None
                    final_url = candidate
                    final_text = local_text
                    break

            try:
                r = session.get(candidate, timeout=args.timeout_seconds)
            except requests.RequestException:
                continue
            if r.status_code == 200:
                content_type = (r.headers.get("content-type") or "").lower()
                if "text/html" in content_type:
                    continue
                if r.text.lstrip().lower().startswith("<!doctype html"):
                    continue
                response = r
                final_url = r.url
                final_text = r.text
                break

        if final_url is None or final_text is None:
            failures.append(item.url)
            continue

        ext = os.path.splitext(urlparse(final_url).path)[1].lower()
        if ext not in ALLOWED_TEXT_EXTENSIONS:
            continue

        out_path = url_to_output_path(final_url, output_dir)
        write_text_file(out_path, final_text)
        downloaded += 1
        print(f"[{downloaded}] {final_url} -> {os.path.relpath(out_path, output_dir)}")

        for new_item in iter_new_work_items(
            text=final_text,
            source_url=final_url,
            depth=item.depth,
            max_depth=args.max_depth,
        ):
            if downloaded + len(queue) >= args.max_pages:
                break
            queue.append(new_item)

    if queue and downloaded >= args.max_pages:
        print(f"Stopped after reaching --max-pages={args.max_pages}.", file=sys.stderr)

    if failures:
        print(f"Failed to download {len(failures)} pages.", file=sys.stderr)
        for f in failures[:50]:
            print(f"- {f}", file=sys.stderr)
        if len(failures) > 50:
            print("... (truncated)", file=sys.stderr)

    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))