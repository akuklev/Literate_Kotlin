# Liquid Kotlin wording suggestions

These twelve proposals are a manual editorial review by Codex. They have not been applied.
The explicitly requested abstract rewrite and unit-test clarification, plus two tautological
sentence deletions, are already in the manuscript. These are additional, nontrivial cuts
for author approval. No Grazie or DeepL service findings are claimed here.

Approve individual proposals by their IDs. CriticMarkup shows each change against the
current source, preserving inline code and citation keys. Rejecting the markup restores
the exact original paragraph, including its line breaks.

Source SHA-256: `a989251190a63f880b2b4eed199e563c216e622f6b39d34c24f8f1a63ade7dcf`

Together these cuts remove approximately 303 words.

## L001 · lines 48–53 · Suggested by Codex

- [ ] Apply L001

{~~The proposed static interpretation gives the same definition a second entry
point. It accepts a compile-time certificate that ~>The static entry point requires a compile-time certificate that ~~}`n % 2 = 0`{~~ and performs the
computation with those checks erased. The compiler selects this entry point when
the calling context supplies the required evidence. For instance, the value zero,
a value produced as twice another natural, or a value refined as even carries
sufficient information.~>
and runs without those checks. The compiler selects it when the calling
context supplies that certificate.~~}

## L002 · lines 55–60 · Suggested by Codex

- [ ] Apply L002

{~~For the function itself, each assertion is a proof obligation under its
requirements. The compiler tries to discharge the obligation using the body,
arithmetic reasoning and available certificates. An accepted proof of the
assertion is exported with the function. At a call with certified arguments,
the caller receives a certificate that the returned value doubled equals the
argument. This certificate can discharge requirements of subsequent calls.~>The compiler tries to prove each assertion from the body, requirements and
available certificates. An accepted proof exports the postcondition. Certified
callers receive evidence that doubling the result recovers the argument, which
can discharge later requirements.~~}

## L003 · lines 163–167 · Suggested by Codex

- [ ] Apply L003

{~~The compiler should expose this ambiguity by exhibiting the input and two
different admissible outputs. The compiler can search for these witnesses even
before generating an implementation. The example gives a finite witness to the
missing requirement. A general contract may require assistance to prove either
uniqueness or the existence of such a witness.~>The compiler can expose this ambiguity by finding an input with two admissible
outputs, even before generating an implementation. Establishing uniqueness or
finding such a witness may require assistance.~~}

## L004 · lines 187–197 · Suggested by Codex

- [ ] Apply L004

`withIndex` pairs each element with its original zero-based position.
The triangle `▸`{~~ marks a method invocation and joins the pipeline, following
the notation of Literate Kotlin.
The decorated comparator first uses ~> marks a method invocation in Literate Kotlin. The decorated
comparator uses ~~}`c`{~~ and then compares these positions.
Positions distinguish all occurrences, including repeated equal values.
Consequently, the sorted, multiplicity-preserving decorated list has a unique
pointwise result. Erasing its positions gives the required stable result.
Using ~> first and positions to break ties. Positions distinguish
all occurrences, so using ~~}`sortedWith`{~~ in this specification is well-founded as a characterization
of stability, because uniqueness for the decorated comparator follows already
from ~> here is well-founded. ~~}`SortContract`{~~. It can also be expressed with an independently defined
relation on permutations.~>
already fixes a unique decorated result; erasing positions gives the stable
result.~~}

## L005 · lines 213–219 · Suggested by Codex

- [ ] Apply L005

{~~Assume relational parametricity of the implementation with respect to the
element type and the supplied comparator. The implementation accesses opaque
elements through that comparator and preserves them as payloads. An encoding
that preserves comparator outcomes then transports the contract from pairs of
integers to arbitrary element types and lawful comparators. Stability transports
in the same way. This is the parametricity principle needed for the proposed
compiler rule ~>Assume relational parametricity in the element type and comparator.
Implementations access opaque elements only through the comparator and preserve
them as payloads. An encoding that preserves comparison outcomes transports
the pair contract and stability to arbitrary element types ~~}%cite{wadler1989}.

## L006 · lines 242–247 · Suggested by Codex

- [ ] Apply L006

{~~The examples communicate the intended use and run against each candidate.
The contracts generate universal proof obligations. The agent may propose code,
auxiliary lemmas and proof certificates. The compiler checks the resulting
implementation against the contract, including termination and purity.
For an interface, each concrete implementation discharges those obligations
before its clients can use the exported certificates.~>Examples test each candidate, while contracts generate universal proof
obligations. The agent may supply code, lemmas and certificates, which the
compiler checks against the contract, including termination and purity.
Every concrete implementation must discharge these obligations before clients
can use its certificates.~~}

## L007 · lines 348–351 · Suggested by Codex

- [ ] Apply L007

{~~The compiler transports values and certificates through the verified
correspondences. Native operations must satisfy the laws expressed through the
inductive and refinement views. Users can therefore combine structural proofs
and precise result types with the efficient execution of those operations.~>The compiler transports values and certificates through these verified
correspondences. Native operations must satisfy the inductive and refinement
laws, combining structural proofs and precise result types with efficient
execution.~~}

## L008 · lines 453–456 · Suggested by Codex

- [ ] Apply L008

Here `this`{~~ is the particular list, and ~> denotes the list and ~~}`it`{~~ is the candidate natural number.
The type contains precisely the valid indices of that list. A value of this
type certifies the bound needed for indexing. The index type of an empty list
has no inhabitants.~> a candidate natural. Values of this type
certify valid indices; an empty list has none.~~}

## L009 · lines 475–480 · Suggested by Codex

- [ ] Apply L009

{~~These equivalences identify naturals with nonnegative mathematical integers,
positive integers with positive naturals, and negative integers with their
negative refinement. They expose the correspondences to type elaboration and
proof search, connecting the inductive views with refinements of the native
types. The implementation retains its efficient binary storage and transparent
promotion to ~>These equivalences connect inductive views and refinements of native types in
elaboration and proof search. Binary storage and transparent promotion to
~~}`BigInt`{~~.~> remain unchanged.~~}

## L010 · lines 565–568 · Suggested by Codex

- [ ] Apply L010

{~~The nonempty constructor requires a sorted tail and, when that tail has a
first element, the head must precede it. An empty tail discharges the condition
for a singleton list. The compiler's bounds reasoning also certifies that
~>The nonempty constructor requires a sorted tail and a head that precedes its
first element whenever it has one. The empty-tail guard certifies that
~~}`tail.first`{~~ is accessed only in the nonempty branch.~> is only accessed when defined.~~}

## L011 · lines 582–586 · Suggested by Codex

- [ ] Apply L011

{~~The constructors give an inductive presentation of the sorted-list predicate.
Construction therefore produces a certificate relating every ordered pair of
positions. A consumer can instantiate it at the positions it needs.
Once construction succeeds, the certified value supports later operations
whose requirements depend on sortedness.~>Each constructed sorted list therefore carries a certificate for every
ordered pair of valid positions, which consumers can instantiate as needed.~~}

## L012 · lines 627–632 · Suggested by Codex

- [ ] Apply L012

{~~This returns us to specification-driven development. The public signature
provides length and ordering evidence, named contracts provide multiplicity and
stability, and examples give the reader a concrete starting point. An
implementation written by a programmer or generated by an agent is accepted
when the compiler checks its obligations. The resulting certificates make its
guarantees available throughout the rest of the program.~>Signatures carry length and ordering evidence, named contracts add
multiplicity and stability, and examples supply concrete tests. The compiler
checks implementations and exports their certificates, whether the code was
written by a programmer or generated by an agent.~~}
