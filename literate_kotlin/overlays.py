"""Indented comparison panels and inclusive, manuscript-relative source references."""
import re
from dataclasses import dataclass
from pathlib import Path
from textwrap import dedent

from .document import FENCE, fenced

LANGUAGE = r"[A-Za-z0-9_+-]+"
COMPILED = re.compile(r"%compiled\[(" + LANGUAGE + r")\][ \t]*")
LEGACY_OVERLAY = re.compile(r"%collapsedOverlay(?:\[(" + LANGUAGE + r")\])?[ \t]*")
SOURCE = re.compile(r"%source\[(" + LANGUAGE + r")\]\{([^{}\n]+):(\d+)-(\d+)\}[ \t]*")


@dataclass(frozen=True)
class Overlay:
    language: str
    body: str


@dataclass(frozen=True)
class Reference:
    language: str
    name: str
    first: int
    last: int


def outside_fences(lines):
    """Recognize directives only outside Markdown examples, including longer fences."""
    fence = None
    for i, line in enumerate(lines):
        text = line.rstrip("\r\n")
        if fence is not None:
            if re.fullmatch(r" {0,3}" + fence[0] + "{" + str(len(fence)) + r",}[ \t]*", text):
                fence = None
        elif match := FENCE.match(text):
            fence = match[1]
        else:
            yield i, text


def contents(body):
    """Yield interleaved Markdown and source slices without interpreting fenced examples."""
    lines = body.splitlines(keepends=True)
    start = 0
    for i, text in outside_fences(lines):
        if not re.match(r"%source\b", text):
            continue
        match = SOURCE.fullmatch(text)
        if not match:
            raise ValueError(f"expected %source[language]{{file:first-last}}, got {text!r}")
        yield "".join(lines[start:i])
        yield Reference(match[1], match[2], int(match[3]), int(match[4]))
        start = i + 1
    yield "".join(lines[start:])


def overlays(prose):
    lines = prose.splitlines(keepends=True)
    start = 0
    for i, text in outside_fences(lines):
        if i < start:
            continue
        if re.match(r"%compiled\b", text):
            header = COMPILED.fullmatch(text)
            if not header:
                raise ValueError(f"expected %compiled[language], got {text!r}")
        elif not (header := LEGACY_OVERLAY.fullmatch(text)):
            continue
        end = i + 1
        while end < len(lines) and (not lines[end].strip() or lines[end].startswith((" ", "\t"))):
            end += 1
        while end > i + 1 and not lines[end - 1].strip():
            end -= 1
        body = dedent("".join(lines[i+1:end]))
        language = header[1]
        if not language:
            imports = [s for s in contents(body) if isinstance(s, Reference)]
            fence = next((m for line in body.splitlines() if (m := FENCE.match(line))), None)
            language = imports[0].language if imports else fence[2].strip() if fence else ""
            if not re.fullmatch(LANGUAGE, language):
                raise ValueError("collapsedOverlay needs a language, a source reference or a language fence")
        yield "".join(lines[start:i])
        yield Overlay("wat" if language == "Wasm" else language, body)
        start = end
    yield "".join(lines[start:])


class Sources:
    def __init__(self, directory):
        self.directory = Path(directory).resolve()
        self.files = {}
        self.used = {}

    def read(self, ref):
        path = (self.directory / ref.name).resolve()
        if Path(ref.name).is_absolute() or not path.is_relative_to(self.directory):
            raise ValueError(f"source must be inside the manuscript directory: {ref.name}")
        if path not in self.files:
            self.files[path] = path.read_bytes().decode("utf-8").splitlines(keepends=True)
        lines = self.files[path]
        if not 1 <= ref.first <= ref.last <= len(lines):
            raise ValueError(f"{ref.name}:{ref.first}-{ref.last} outside 1-{len(lines)}")
        selected = range(ref.first - 1, ref.last)
        self.used.setdefault((ref.language, path), set()).update(selected)
        return "".join(lines[i] for i in selected)

    def complete(self, language):
        matches = [(p, used) for (lang, p), used in self.used.items() if lang == language]
        if len(matches) != 1:
            raise ValueError(f"expected one {language} source, found {len(matches)}")
        path, used = matches[0]
        lines = self.files[path]
        if len(used) != len(lines):
            first = next(i + 1 for i in range(len(lines)) if i not in used)
            raise ValueError(f"{path.name}: line {first} is missing from the source ranges")
        return "".join(lines[i] for i in sorted(used)).encode("utf-8")

    def expand(self, body):
        result = []
        for part in contents(body):
            if isinstance(part, Reference):
                result.extend((f"\n*{Path(part.name).name}, lines {part.first}–{part.last}*\n\n",
                               fenced(self.read(part), part.language), "\n"))
            else:
                result.append(part)
        return "".join(result)
