# Liquid Kotlin

The initial paper develops executable requirements, compile-time certificates,
named examples and contracts, generated implementations, and refinement types.
It uses stable sorting, parity, length-indexed lists and sorted lists as its
running examples.

[LaTeX–Markdown source](LiquidKotlin.LaTeX.md) ·
[Compiled paper](../papers/pdf/kotlin_liquid.pdf)

The syntax describes proposed compiler semantics. The paper is built with the
repository's Markdown–LaTeX runtime and Pygments highlighter for both listings
and inline Kotlin.

## Build

Use the dependencies and font setup in the
[manuscript build guide](../papers/README.md#build-from-the-repository-root).
From the repository root, run

```sh
python tools/build_papers.py liquid
cp build/papers/kotlin_liquid.pdf papers/pdf/
```

The paper is registered in the shared catalog, so the existing papers workflow
also builds it and checks reproducible PDF bytes.

Additional body cuts are recorded as [wording suggestions](WORDING_SUGGESTIONS.md)
for author approval. They are separate from the requested abstract rewrite and
unit-test clarification.

## Initial drafting decisions

- The interval intersections retain `Int` on both sides, as approved. Their
  `Nat` counterparts are stated separately.
- The concrete sorting example closes its missing parenthesis. The stability
  contract declares its local lists with `val`.
- The sorted-list constructor guards `tail.first` for an empty tail, and
  `precedes` corrects the spelling of the relation name. Its non-strict meaning
  permits duplicates.
- The sorting argument assumes a pure lawful comparator, relational parametricity
  and mathematical integers. Stability is retained after moving other
  guarantees into the signature.
- Trailing assertions are postcondition declarations whose `result` denotes
  the value at any normal return. Generalized requirements use compile-time
  certificates. An unresolved proof obligation is reported for further proof.
- The correspondence between an indexed family and a refinement requires
  verified erasure and reconstruction. The discrete, computable parity and
  length indices satisfy this criterion.
- The notation uses single `=` for equality, `≡` for established type
  equivalences, `▸` for method pipelines and `for` for quantified contracts
  and assertions. Named index bindings use `name: value`.
- `Ord<T>` supplies a lawful preorder whose relation can be noncomputable.
  `Comparator<T>` supplies a decidable comparison. The specialized examples
  describe lazy radix sorting of integer streams and min/max-based sorting
  for exact Cauchy reals.
- A predicate refinement must have a checked equivalence to an inductively
  definable predicate. Decidability additionally permits runtime membership
  checks.
- Inductive `Nat` and `Int` declarations also introduce `PosInt` and `NegInt`.
  Established equivalences connect their structural and refinement views to
  native binary representations with transparent promotion to `BigInt`.
- `= implement~` attaches an unquoted LLM prompt to a function definition.
  The agent receives its signature, examples and contracts, and the compiler
  checks the generated implementation against those contracts.
- Kotlin ranges use `..` and `..<`. The infix `to` constructs pairs.
