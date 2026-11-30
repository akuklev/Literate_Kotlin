# Working with Literate Kotlin

Install the package from this checkout with Python 3.10 or newer. The same installation registers the lexers with Pygments and provides the `litkt` command.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install .
pygmentize -l extended-kotlin -f html Example.kt
pygmentize -l academic-kotlin -f latex snippet.txt
pygmentize -f html examples/triangular.lkt
litkt -o build/examples examples/triangular.lkt examples/triangular.nkt
```

| Pygments name | Input |
| --- | --- |
| `extended-kotlin`, `xkt` | Kotlin code plus the six proposals covering purity and records, lifecycles, startup, providers, queries and type classes. Also selected for `.xkt`. |
| `literate-kotlin`, `academic-kotlin` | Code snippets including those proposals, off-side syntax, tidy strings, notebook directives, mathematical and proof notation. |
| `lkt`, `nkt` | Complete documents. Prose uses Markdown highlighting and executable blocks use the Literate Kotlin lexer. Selected automatically for both file extensions. |

Stock `.kt` and `.kts` files retain the standard Pygments lexer by default. Select `-l extended-kotlin` for a proposal written in one of those files.

The lexers distinguish contextual keywords from identifiers. In `file.open()` the receiver `file` is an ordinary name. In `@file:JvmName` it belongs to an annotation target. Likewise, `join` introduces a pattern in `join fun` and can also name a function. The paper builder uses these same token rules for code spans and listings. [Manuscript syntax](papers/README.md#inline-code)

## Write and extract a document

A top-level `@` introduces a declaration, directive or Kotlin annotation. Its indented lines belong to it, including across blank lines. Other text is the paper. Markdown fenced examples are displayed exactly where the author puts them. Only top-level directives outside such fences contribute executable code.

```literate-kotlin
@def greet(name : String)
  println~ Hello, \{name}!

@def main()
  greet("Kotlin")
```

For `lesson.lkt`, the default build writes `lesson.kt`, a fenced Markdown edition `lesson.md`, a standalone LaTeX edition `lesson.tex`, and `lesson.pdf`. PDF compilation needs Pandoc, latexmk and LuaLaTeX with the usual LaTeX packages including TikZ, fontspec, and fancyvrb. The generated TeX contains its own Pygments definitions. Relative TeX assets are resolved from the source directory during compilation. Use `--extract-only` to produce the Kotlin and Markdown editions with Python alone. The document build understands Markdown math, `%newpage`-style commands, indented `%tikzpicture` environments and `:::Figure[hb] Caption` blocks.

Two additional spaces open an off-side block. Other positive indents continue the current statement. `■` and labeled end marks close display regions. The tangler translates `def`, `set`, grouped parameters, `reserve` defaults, `Int16/32/64`, coefficients, comparisons, boolean operators, lambda arrows, named arguments, method and application pipelines, and the `OrNull` shorthands. Tidy literals support multiline text, escaped line breaks and `\{expression}` interpolation. Nested `{- … -}` deletions are omitted. Strings, escaped identifiers, and comments retain their contents.

On the JVM, explicit mathematical `Int` declarations use `java.math.BigInteger`. Integer literals in such expressions and in known mathematical-integer argument positions use the same type. For example, `def square(x : Int) = x·x` accepts `square(100000000000000000000)`. `Int16`, `Int32` and `Int64` use Kotlin's fixed-width types. Integer expressions with no known domain use stock Kotlin inference. Use explicit conversions for mixed domains and external APIs. `/` returns a `Double` and `//` rounds toward negative infinity. Mathematical juxtaposition such as `𝑥𝑦` in `def product(𝑥 𝑦 : Double) = 𝑥𝑦` emits ordinary Kotlin multiplication.

The published Literate paper uses `#` after two spaces for a line comment. The repository's earlier ` — `, spaced backtick and `≔` spellings are also accepted.

## Keep a proposal and its implementation together

Some proposals need a solver, proof system or compiler plugin. Attach an ordinary Kotlin implementation immediately after the displayed declaration or run cell for such cases. This also lets a paper specify domain-specific interpolation, custom operator precedence or a platform-specific implementation. The document shows the original notation. The extractor writes the supplied implementation verbatim.

```literate-kotlin
@let answer : Int
  2·answer = 84
@kotlin
  val answer: java.math.BigInteger = java.math.BigInteger.valueOf(42)
```

The lexer recognizes more constructions than the tangler implements. In particular, ownership checking, type generation, query search, type-class resolution and proof tactics require their own implementations. Use stock Kotlin for their executable definitions. `litkt` reports recognized unsupported declarations with their source line. The stock Kotlin compiler or notebook kernel checks types in the resulting program.

## Kotlin notebooks

`litkt lesson.nkt` writes an unexecuted nbformat 4.5 notebook using the `kotlin` kernelspec. Prose, declarations and each `@run` appear in source order. A following `@expect` adds an equality check to the code cell, evaluates the expression once and displays its result. In an `.lkt` manuscript, run and expectation blocks are displayed as examples and excluded from application code.

```literate-kotlin
@run(collapsed: true, autoexec: false) `First squares`:
  (1..3) ▸map { it·it }
@expect listOf(1, 4, 9)
```

Named cells and collapse state use Jupyter cell metadata. The original options and expectation are also available in `metadata.literate_kotlin`. Execution is controlled by the notebook client. [Kotlin Jupyter kernel](https://github.com/Kotlin/kotlin-jupyter) · [Notebook file format](https://nbformat.readthedocs.io/en/latest/format_description.html)

Run the tool tests with `python -m unittest discover -s tests -v`. The manuscript build and publication comparison have their own instructions. [Building the papers](papers/README.md)
