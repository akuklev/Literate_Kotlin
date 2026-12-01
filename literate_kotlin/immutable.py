"""The import bundle used by Literate Kotlin's immutable collection defaults."""
from importlib.resources import files

from pygments.token import Comment, Whitespace

from .lexers import scan

PACKAGE = "kotlinx.collections.immutable"
RUNTIME = "LiterateImmutable.kt"


def jvm_imports():
    aliases = [(f"Immutable{kind}", kind) for kind in ("Collection", "List", "Set", "Map")]
    for kind in ("List", "Set", "Map", "HashSet", "HashMap"):
        aliases.append((f"persistent{kind}Of", kind[:1].lower() + kind[1:] + "Of"))
        aliases.append((f"toPersistent{kind}", f"to{kind}"))
    imports = [f"import {PACKAGE}.*", f"import {PACKAGE}.plus", "import literate.kotlin.immutable.plus"]
    imports.extend(f"import {PACKAGE}.{name} as {alias}" for name, alias in aliases)
    imports.append("import literate.kotlin.immutable.mapPersistent as map")
    imports.extend(f"import literate.kotlin.immutable.empty{kind}" for kind in ("List", "Set", "Map"))
    return "\n".join(imports)


def expand_defaults(source):
    """Expand the wildcard import without rewriting examples in comments or strings."""
    if "collections" not in source or "Default" not in source:
        return source, False
    tokens = [t for t in scan(source, False) if t.kind not in Whitespace and t.kind not in Comment]
    words = [t.value for t in tokens]
    pattern = ["import", "collections", ".", "immutable", ".", "Default", ".", "*"]
    edits = []
    for i, word in enumerate(words):
        if word != "import" or words[i:i+len(pattern)] != pattern:
            continue
        start = tokens[i].pos
        end = tokens[i+len(pattern)-1].pos + 1
        edits.append((start, end))
    for start, end in reversed(edits):
        source = source[:start] + jvm_imports() + source[end:]
    return source, bool(edits)


def runtime_source():
    return files(__package__).joinpath(RUNTIME).read_text(encoding="utf-8")
