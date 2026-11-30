# Minor corrections

The following 28 spelling and punctuation corrections appear in the manuscripts. Each checked passage shows the original text and the applied correction. Grazie supplied the abbreviation guidance. Codex supplied the corrected forms for spelling warnings and removed a space before a full stop.

The Academic Kotlin entry shows the space immediately before the full stop after an inline expression. On lines with two attributions, each entry shows the other correction as it appears in the current source.

[Pending wording suggestions](../WORDING_SUGGESTIONS.md) · [Complete record of the previous editing pass](prose-edits.json)

## literate.tex:120-120 · M001 · Suggested by Grazie

- [x] For envs like `theorem`{.text} and `table`{.text} that come in both numbered and unnumbered variants, titlecase (e.g. `Figure`{.text}) is used for the numbered and lowercase (e.g`{++.++}` `figure`{.text}) for the unnumbered one.

## academic.tex:71-71 · M002 · Suggested by Codex

- [x] `{-- --}`.

## distributed.tex:56-56 · M003 · Suggested by Codex

- [x] Inside coroutines we want to allow joins of coroutine `{~~invokations~>invocations~~}` `anyOf(foo(), bar())` which evaluate to whichever returns first, `foo()` or `bar()`. Let's also introduce block joins:

## distributed.tex:177-177 · M004 · Suggested by Codex

- [x] We generalize structured concurrency to embrace staged actors. Coroutines are essentially actors with acyclic state diagrams. For full-`{~~flegded~>fledged~~}` declarative concurrency, we need two additional primitives: concurrent joins and join blocks.

## common-syntax.tex:26-26 · M005 · Suggested by Grazie

- [x] In most if not all established programming languages, accompanying text is a second-class citizen in source files; it has to be painstakingly fenced and usually has adhere to various rather burdensome limitations. When writing math papers with formalized definitions, statements and proofs and in literate programming things are turned upside down: one writes a text with code snippets comprising a valid source of program or a library when extracted, i.`{-- --}`e. the code is second-class.

## common-syntax.tex:98-98 · M006 · Suggested by Codex

- [x] - The indentation base of a block (sequence of lines) is the longest prefix consisting entirely of whitespaces and tab characters common to all non-`{~~emtpy~>empty~~}` lines of the block. Base $b₂$ is said to be strictly longer than $b₁$ iff $b₂ = b₁ s$, where $s$ contains at least two whitespaces or a tab character. (Initial tabstop size of at least two whitespaces is required.)

## common-syntax.tex:100-100 · M007 · Suggested by Codex

- [x] - A block can contain nested blocks. Nested block is a sequence of lines with indentation base strictly longer than that of the parent block, such that the lines `{~~immedeately~>immediately~~}` above and below the nested block have an equal and shorter indentation base (nested blocks are thus visually well-enclosed).\

## common-syntax.tex:128-128 · M008 · Suggested by Grazie

- [x] - In a block of code, lines indented exactly one whitespace beyond the indentation base of the block should be treated as continuations of the previous line, i.`{-- --}`e. the linebreak between the lines should be stripped by tokenizer:

## common-syntax.tex:140-140 · M009 · Suggested by Grazie

- [x] Lexical structure of a language defines how to split a stream of characters into a stream of tokens to be parsed. Tokenization can be seen as a part of the parsing process, yet it has to be isolated for languages that support user-defined operators and notations, i.`{-- --}`e. extend and override their parsing rules on the fly. Our approach can be largely described as "Agda with better (Fortress-inspired) whitespace handling and fancy literals".

## common-syntax.tex:152-152 · M010 · Suggested by Codex

- [x] - There is a list of prefix characters: opening brackets, `-!@#&$;,.•`, etc. If such character belongs to a non-suffix token and is `{~~immediatelly~>immediately~~}` followed by an alphanumeric character or an opening bracket, a token boundary is introduced after it and the token is tagged *prefix*, unless the character is irrelevantly prefix (`;,•`). This facilitates tokenization of `Math.sin -2•π`, while `{~~keepeng~>keeping~~}` prefix and infix minus distinguished by token tags.

## common-syntax.tex:163-163 · M011 · Suggested by Codex

- [x] - `'(' <backtick>^+` begins an inline comment spanning to `<backtick>^+ ')'` with the same number of backticks. Inline comments `{~~immediatelly~>immediately~~}` `{~~preceeding~>preceding~~}` definitions/declarations are considered to be alt-names, e.g.

## common-syntax.tex:181-181 · M012 · Suggested by Codex

- [x] With this extensions and inherent support for multiline, end-of-line and inline literals, the Agdaesque approach to parsing (see "Parsing Mixfix Operators" by Nils Anders Danielsson and Ulf Norell) seems to cover the needs of most sophisticated linear mathematical notations and all computer-processed languages known to the `{~~autors~>authors~~}`, even the most obscure ones[^2].

## common-syntax.tex:183-183 · M013 · Suggested by Codex

- [x] Note that such flexible approach to syntax means that an expression can be often parsed `{~~ambigously~>ambiguously~~}` despite operators having specified precedences. In order to deal with ambiguity, the operators are defined together with their signatures: this is a desirable effect allowing operator overloading. All possible interpretations of the expression undergo a typechecking attempt, and only those that do survive. If there are still multiple nonequivalent interpretations, parsing fails providing the user with information about ambiguities which the user has to eliminate. It is still possible to have a dynamically typed language though: a dynamically typed language is essentially just a single-typed language, one where all terms have the same type.

## common-syntax.tex:199-199 · M014 · Suggested by Codex

- [x] - The comma operator `_,_` should be work as follows: Whenever the type of the resulting expression can be `{~~infered~>inferred~~}` and is an inductive type with single constructor of $n$ arguments, `a₁, a₁, …, aₙ` should be interpreted as application of the constructor without naming it. If the list of comma-separated values is longer than $n$, right associativity is applied. In particular, if the resulting type is $A × B × C × D$, the expression `a, b, c, d` is parsed as `(MkPair (MkPair (MkPair a b)\ c)\ d)`. Empty parentheses `()` should work `{~~analoguously~>analogously~~}` for types with a single nullary constructor.

## common-syntax.tex:227-227 · M015 · Suggested by Codex

- [x] - Generalized operators treat one or more of their arguments as expression literals, which are not executed immediately, but staged for later execution. The simplest examples are the `{~~asynchronious~>asynchronous~~}` `{~~execition~>execution~~}` operator and closure operator:

## common-syntax.tex:240-240 · M016 · Suggested by Codex

- [x]   Generalized operators might also require structured block-literals as their arguments. Structured blocks are possibly namespace-generating multiline collections of definition-like or expression-like statements. In this case additionally to everything already mentioned, the operators have some additional control over the block structure. In particular, they might augment blocks by some additional definitions (that's what custom annotations often do), or use the block structure to extract execution sequence information for the DSL they provide (that's how all imperative `{~~languades~>languages~~}` can be embedded into purely functional ones, which is known as do-notation). Generalized operators may export entities from namespace-generating blocks they process, into the outer context.

## common-syntax.tex:275-275 · M017 · Suggested by Grazie

- [x]   Note, that binders automatically respect alpha-conversions, i.`{-- --}`e. simultaneous renamings of variables in the pattern where they were introduced and in all scopes they are used. In particular, names of local variables cannot be exported or otherwise nominally used.

## common-syntax.tex:277-277 · M018 · Suggested by Codex

- [x] - For special mathematical notations arglist can be contain a single variable of known type, in which case it is known as `ArgName{T}`. It enables the differential `∂₍x̲₎ expr` and the integral notation `∫₍[R]₎ expr 𝒅(x̲)`.[^3] A form of Summation Notation `∑₍[n̲ < m̲ < 5]₎ expr` requires an `{~~aditional~>additional~~}` pattern type: constraint-based implicit parameter list. It's a boolean expression containing one or more fresh variables, types of which are known in advance.

## common-syntax.tex:279-279 · M019 · Suggested by Grazie

- [x] - The dot operator (a non-postfix token, i.`{-- --}`e. either `Math.sin` or `Math .sin`) is a scoped namespace export operator. It means expression `Math.(expr)` is executed in a context extended by namespace `Math`. If expr is a simply named operator, parentheses can be omitted. For infix operators there is a special notation `a ‹Math.min› b ≡ Math.(a ‹min› b)` which can be used for generic infix operators in the form `‹Math._∘_›`. In the case, the namespace was already imported in the local scope, `Math.` can be used as prefix with textual prefix and closed operators for disambiguation (without exporting anything into the scopes of their arguments). TODO: Records, anon projections, dynamic typing, type providers, inline records.

## common-syntax.tex:279-279 · M020 · Suggested by Codex

- [x] - The dot operator (a non-postfix token, i.e. either `Math.sin` or `Math .sin`) is a scoped namespace export operator. It means expression `Math.(expr)` is executed in a context extended by namespace `Math`. If expr is a simply named operator, parentheses can be `{~~omited~>omitted~~}`. For infix operators there is a special notation `a ‹Math.min› b ≡ Math.(a ‹min› b)` which can be used for generic infix operators in the form `‹Math._∘_›`. In the case, the namespace was already imported in the local scope, `Math.` can be used as prefix with textual prefix and closed operators for disambiguation (without exporting anything into the scopes of their arguments). TODO: Records, anon projections, dynamic typing, type providers, inline records.

## common-syntax.tex:281-281 · M021 · Suggested by Codex

- [x] - Standalone square brackets are used to supply optional arguments to operators. There are four different reasons why an argument might be optional: - It can be `{~~uniquelly~>uniquely~~}` inferred from the context by signature unification (type parameters are a major example). - It has a default value (either explicit or to be synthesized by a specified tactic). - It has to be inferred by type class resolution and/or defaults resolution. - It's instantiation can be postponed (instead of l : `List{T}` one can use `l : List`, and `l.T` afterwards).

## common-syntax.tex:458-458 · M022 · Suggested by Codex

- [x] [^3]: Unicode subscripts parentheses can enclose any argument hole of an operator. They should not be visibly rendered by typesetting software, but delimit parts to be rendered as subscripts. Like the normal-size opening `{~~parentesis~>parenthesis~~}`, subscript one is not a suffix operator.

## confinement.tex:291-291 · M023 · Suggested by Codex

- [x] the method does not only finish the stage it belongs to, but also `{~~subsitutes~>substitutes~~}` it by the stage

## objects-nominal.tex:265-265 · M024 · Suggested by Codex

- [x] to `M` because it could violate principal `{~~refernce~>reference~~}` uniqueness.
