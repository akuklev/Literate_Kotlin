# Working with Literate Kotlin

Install the package from this checkout with Python 3.10 or newer. The same installation registers the lexers with Pygments and provides the `litkt` command.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install .
pygmentize -l extended-kotlin -f html Example.kt
pygmentize -l academic-kotlin -f latex snippet.txt
pygmentize -f html -O full,style=literate-kotlin examples/triangular.lkt
litkt -o build/examples examples/triangular.lkt examples/triangular.nkt
litkt --source-pdf -o build/examples examples/triangular.lkt
```

| Pygments name | Input |
| --- | --- |
| `extended-kotlin`, `xkt` | Kotlin code plus the six proposals covering purity and records, lifecycles, startup, providers, queries and type classes. Also selected for `.xkt`. |
| `literate-kotlin`, `academic-kotlin` | Code snippets including those proposals, off-side syntax, tidy strings, notebook directives, mathematical and proof notation. |
| `lkt`, `nkt` | Complete documents. The lexer recognizes paper directives, author metadata, Markdown and TeX, source directives, fenced languages and Kotlin declarations. Pygments selects it for either extension. |

Stock `.kt` and `.kts` files retain the standard Pygments lexer by default. Select `-l extended-kotlin` for a proposal written in one of those files.

`litkt --source-pdf lesson.lkt` prints the literal file to `lesson-source.pdf` using LuaLaTeX, latexmk and DejaVu Sans Mono. Each page shows the repository-relative filename and inclusive line range together at top left, for example `notes/lesson.lkt:60-82`. The date and seven-digit source revision appear at top right. The footer links the declared `@origin` at left and shows the page number out of the total at right. The header and footer use monospace. Only “Listing of” is bold. The gutter numbers the first and last physical lines of the file and the first and last nonblank lines on each page. It also numbers each nonblank multiple of five and each line immediately after a blank. A nonblank line immediately before a blank also receives its number when the next multiple of five exists and is blank. Whitespace-only lines count as blank. The A4 layout reserves four digits for the gutter and fits 90 source columns on one row. Wider lines can wrap under their original number. Page breaks fall on blank source lines. Headings stay with the next paragraph or code block. The first two and last two nonblank body lines of each section stay together. Fence delimiters stay with their contents. If a group exceeds the height of A4, the listing uses taller paper at the same font size. Directives and paths appear exactly as written.

The lexers distinguish contextual keywords from identifiers. In `file.open()` the receiver `file` is an ordinary name. In `@file:JvmName` it belongs to an annotation target. Likewise, `join` introduces a pattern in `join fun` and can also name a function. The paper builder uses these same token rules for code spans and listings. [Manuscript syntax](papers/README.md#inline-code)

## File modules and paper headers

Put the module name on the first line. An optional title follows in backticks. If you omit the title, the extractor splits the source filename into words and preserves acronyms. For example, `HTTPServerGuide.lkt` with the opening `@module example.server` is titled *HTTP Server Guide*. The same default applies to a manuscript that starts directly with prose. Use `@origin` for the repository URL, `@author` for the byline and `@texstyle` for a custom LuaLaTeX preamble or format.

```text
@module example.arithmetic `An arithmetic checker`

@origin https://example.org/arithmetic

@author
- Ada Example:
    email: ada@example.org
    affiliation: Department of Mathematics
- Robin Example <robin@example.org>

@texstyle layouts/preamble.tex
```

A single author may follow `@author` directly. The optional fields are `orcid`, `email` and `affiliation`. Give one affiliation as a scalar or several as a list, in the order they should appear.

```text
@author Ada Example:
  email: ada@example.org
  affiliation:
  - Department of Mathematics
  - Institute of Logic
```

An author with just an email can use `@author Ada Example <ada@example.org>`. The same shorthand works for every entry in a list.

```text
@author
- Ada Example <ada@example.org>
- Robin Example <robin@example.org>
```

Module and package names may contain dashes. The manuscript keeps their spelling. For example, `@module pts-rk.pointfree.typechecker` extracts to `package ptsrk.pointfree.typechecker`, which is also the package seen by Java. Imports and qualified references to a declared or imported package use the same translation. The Markdown edition carries the title, origin, author records and style in its YAML front matter. The PDF prints the highlighted module declaration and ISO 8601 date above the title, reserves seven positions after the date for the commit hash, and places the origin in an unmarked footnote. It preserves the byline order and gives each author a separate line of PDF metadata, including their affiliations and contact details. Papers and notebooks can still use a bare file module. Papers can also use the earlier module or `@package` declaration followed by a YAML mapping.

When the tracked manuscript matches its upstream branch, the date and short hash identify the last commit that changed that file. The extractor reads the live branch tip, including updates beyond the local checkout. A public repository links the hash to the commit page when anonymous access is available. Modified, unpublished and untracked manuscripts use their filesystem modification date. The same fallback applies when the upstream cannot be reached. A detached checkout uses the remote’s default branch. The abstract follows the byline without a heading.

`@texstyle` selects a complete UTF-8 preamble beginning with its document class, or a precompiled LuaLaTeX `.fmt` containing the preamble. Use a manuscript-relative path, an absolute path or an HTTP(S) URL. Local preambles can load files from their own directory. Set the page size, margins, text and mathematics fonts, and monospace listing font in the preamble. For example:

```tex
\documentclass[11pt,a4paper]{article}
\usepackage[margin=25mm]{geometry}
\usepackage{unicode-math}
\setmainfont{Libertinus Serif}
\setmathfont{Latin Modern Math}
\setmonofont{DejaVu Sans Mono}
```

`litkt --extract-only` produces Kotlin and Markdown offline. A PDF build reads the selected preamble. For a binary format it uses the matching LuaLaTeX engine and saves a content-named `.fmt` alongside the generated `.tex`. The first line of the TeX file names that format for subsequent builds with `lualatex --fmt=NAME`. A preamble may redefine `\LiterateTitleRow` (two arguments, the typeset package and revision) with `\newcommand` to choose another title layout.

## Write and extract a document

A top-level `@` introduces a declaration, directive or Kotlin annotation. Its indented lines belong to it, including across blank lines. Other text is the paper. Markdown fenced examples are displayed exactly where the author puts them. Only top-level directives outside such fences contribute executable code. The TeX edition omits the declaration marker and preserves Kotlin annotations such as `@Test` and `@file:JvmName`. A parameter aligned under the first parameter stays aligned in the TeX and extracted Kotlin editions.

```literate-kotlin
@def greet(name : String)
  println~ Hello, \{name}!

@def main()
  greet("Kotlin")
```

Place `%compiled[Wasm]` after a Kotlin listing to attach its WebAssembly translation. Indent the explanation and its `%source[wat]{file:first-last}` references under the directive. Here `Wasm` names the compilation target and `wat` selects WebAssembly Text Format for the imported code.

Write `def area = width * height` for a computed property. Reading `area` evaluates its getter each time. A parameter list declares a function, including the empty list in `def area()`. Put function modifiers immediately after `def`, as in `def operator invoke(x : T)`, `def infix matches(x : T)`, and `def override toString()`. The extractor emits the corresponding Kotlin getter and places modifiers before `fun`.

Use `=` for assignment and equality. Parenthesize an equality used as the right-hand side of a binding, reassignment, or expression-bodied definition. In `val isEqual = (a = b)`, the outer `=` initializes the variable and the inner `=` compares the operands. A condition already has parentheses, as in `if (a = b)`.

In a function type, the arrow touches the closing parenthesis of the parameter list. Write `(X)-> Y` or `(X)→ Y`. The same spacing applies to a receiver type such as `Rows.()→ Unit`.

### Examples and proof obligations

An `example module` groups executable specifications. An `example` can check a concrete case or state a proof obligation over nondeterministic inputs. In this example each call to `some_int()` may return any integer of the declared type. The guard supplies the assumption. The assertion must hold for every pair of choices satisfying it.

```text
@example module Ordering
  example minimum(some_int : ()-> Int32)
    val x = some_int()
    val y = some_int()
    if (x ≤ y)
      check(minOf(x, y) = x)
```

In the Kotlin projection the caller supplies the choice function, so it can replay particular inputs. A parameter such as `some_x : Int32` can also name an arbitrary input directly. QuickCheck can search generated cases for a counterexample. A proof establishes the assertion for all admissible choices. QuickProof uses `nondet_*` and `qp_assume` to express this interpretation for C. [QuickCheck](https://github.com/nick8325/quickcheck) · [QuickProof](https://www.genproof.com/quickproof)

The extractor emits an internal Kotlin class. A parameterless example receives the standard Kotlin test annotation. A parameterized example becomes a Kotlin function with its inputs and assumptions intact.

### Building the document

For `lesson.lkt`, the default build writes `lesson.kt`, a fenced Markdown edition `lesson.md`, a standalone LaTeX edition `lesson.tex`, and `lesson.pdf`. PDF compilation needs Pandoc, latexmk and LuaLaTeX with the usual LaTeX packages including TikZ, fontspec, and fancyvrb. The generated TeX contains its own Pygments definitions. Relative TeX assets are resolved from the source directory during compilation. Use `--extract-only` to produce the Kotlin and Markdown editions with Python alone. The document build understands Markdown math, `%newpage`-style commands, indented `%tikzpicture` environments and `:::Figure[hb] Caption` blocks.

Two additional spaces open an off-side block. Other positive indents continue the current statement. `■` and labeled end marks close display regions. The tangler translates `def`, `set`, grouped parameters, `reserve` defaults, `Int16/32/64`, coefficients, comparisons, boolean operators, lambda arrows, named arguments, method and application pipelines, and the `OrNull` shorthands. Tidy literals support multiline text, escaped line breaks and `\{expression}` interpolation. A trailing literal after a call supplies its last argument. Standard Kotlin preconditions such as `require(ok)~ Expected a value` receive a lazy message. Nested `{- … -}` deletions are omitted. Strings, escaped identifiers, and comments retain their contents.

In the PDF, text introduced by a trailing `~` uses the quoted-string color and an italic face. Interpolated expressions retain their code highlighting.

Use `val label =~ Item \{n}` for an interpolated string initializer and `fun(x)~ Item \{x}` for a lambda that returns a string. For example, `xs ▸fold("z") fun(acc, x)~ (step \{acc} \{x})` prints a nested expression. A `when` arm can return its text directly with `else ↦~ unknown`.

Adjacent `@import` directives form a single listing and adjacent native import lines. An empty line separates two groups. Before a type test, a parameterless receiver call can be written `x inspect is Kind` when the declared extension `inspect` takes no required arguments.

A literal in a known `Nat` position uses the JVM natural-number type supplied by the project. Zero lowers to `Nat.ZERO`. Other natural literals use the `Nat(Int)` or `Nat(BigInteger)` constructor according to their magnitude. The tangler recognizes typed defaults, literal result arms of a `when` returning `Nat`, and literal arguments to known parameters, including elements of `listOf` and constant `List` initializers expected to have type `List<Nat>`. Machine indices retain their ordinary Kotlin literals.

Collection sizes can be used directly as naturals. For example, if `xs` is a list and `takeLevel` accepts a `Nat`, write `takeLevel(xs.size)`. The JVM projection widens the size at a natural argument, result, binding or comparison, including a size named by a local `val`. A call such as `xs.subList(0, xs.size)` uses the native index type.

In `for (i : Nat in 1..3)`, the endpoints are naturals. An explicit list element type such as `listOf<List<Nat>>` applies to nested list literals. An operator call on a qualified singleton such as `Family.A(1, 2)` uses the parameter types of its `invoke` method. When a function takes `vararg xs : Int` and passes `listOf(*xs)` to a `List<Nat>` parameter, the JVM projection builds one list and checks each integer with the supplied `Nat(BigInteger)` constructor. A known natural passed to a mathematical integer parameter supplies its underlying `BigInteger` through `.value`.

On the JVM, explicit mathematical `Int` declarations use `java.math.BigInteger`. Integer literals in such expressions and in known mathematical-integer argument positions use the same type. For example, `def square(x : Int) = x·x` accepts `square(100000000000000000000)`. `Int16`, `Int32` and `Int64` use Kotlin's fixed-width types. Integer expressions with no known domain use stock Kotlin inference. Use explicit conversions for mixed domains and external APIs. `/` returns a `Double` and `//` rounds toward negative infinity. Mathematical juxtaposition such as `𝑥𝑦` in `def product(𝑥 𝑦 : Double) = 𝑥𝑦` emits ordinary Kotlin multiplication.

In a drawing builder, `draw a -- b -- c` joins named points or subpaths with `draw(a, b, c)`. A Cartesian pair such as `(0,1)` calls `point(0,1)`. A final `--cycle` passes `closed = true` to the builder. In a canvas, `draw makePicture(...)` passes the picture to `draw(makePicture(...))`. The Hilbert WebComponent uses both forms. [Manuscript, listing and offline preview](examples/HilbertCurve/README.md)

The published Literate paper uses `#` after two spaces for a line comment. The repository's earlier ` — `, spaced backtick and `≔` spellings are also accepted.

## Value records and algebraic data types

A bare `data` declares a value record. Fields are immutable and may omit `val`. Fields such as `val x y : Double` share a type and become separate properties in stock Kotlin. A sum lists its alternatives as direct members. A final `...` permits further alternatives to be declared later in the file.

~~~text
@data Term
  Atom(rank : Nat) : Term
  ...

@data PairTerm(left : Term, right : Term) : Term
~~~

A closed sum of singletons uses comma-separated alternatives, as in `@data Binder { Lambda, Pi }`. Singletons can supply the fields declared on the enclosing type. A semicolon separates the alternatives from shared methods.

~~~text
@data Suit(symbol : String)
  Hearts("♥"), Diamonds("♦"), Clubs("♣"), Spades("♠");
  def label() = symbol
~~~

The default extraction retains the proposed `data` syntax. For JVM tests, `litkt --jvm-records --extract-only -o out file.lkt` translates singleton sums to enums in declaration order, other sums to sealed interfaces and their records to data classes or data objects. This translation checks the same method bodies on stock Kotlin. Hereditary immutability belongs to the proposed language. [Value types, pure functions, constant expressions](https://akuklev.github.io/kotlin/kotlin_purity.pdf)

## Immutable collection defaults

`@import collections.immutable.Default.*` brings the Kotlinx immutable collections into scope. `List`, `Set`, `Map` and `Collection` denote their immutable interfaces. Factories such as `listOf`, `emptySet` and `mapOf`, and conversions such as `toList`, build persistent collections. `Iterable.map` writes into a persistent list builder. The `PersistentList`, `PersistentSet` and `PersistentMap` interfaces also expose updates that share storage with the original collection.

A `List<T>` with an empty default is written `xs : List<T> = listOf()`. Appending with `+` works on the immutable interface. Persistent vectors use their native append, and an immutable view shares its prefix while new elements accumulate in a persistent tail.

The JVM extraction expands the import and writes `out/runtime/LiterateImmutable.kt` once per output directory. Compile this file with the extracted sources and `kotlinx-collections-immutable` on the classpath. For an extracted JVM notebook, put the compiled runtime and the collection library on the kernel classpath. [Kotlinx immutable collections](https://github.com/Kotlin/kotlinx.collections.immutable)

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

## Range notation

Use `a..b` for inclusive ranges and `a..<b` for exclusive upper bounds
in Literate Kotlin developments. The infix `a to b` constructs a pair.
