\documentclass[preamble=preamble.tex]{markdown}
title: Liquid Kotlin
author:
- Alexander Kuklev:
    orcid: 0009-0004-1019-4205
    email: a@kuklev.com
    affiliation:
    - Radboud University Nijmegen, Software Science
    - JetBrains Research

%clubpenalty=10000
%widowpenalty=10000
%displaywidowpenalty=10000
%fvset{samepage=true}

%begin{abstract}
Requirements and assertions describe how a function may be called and what its
callers may conclude. We propose making this information available both as
executable checks and as compile-time certificates. Named examples introduce
contracts, which can govern abstract operations or guide the generation of
implementations by language-model agents. Refinement types move recurring
properties into signatures. A common account of indexed inductive families,
predicate refinements and their subtype lattices then connects local constructor
conditions with properties of complete values. Stable sorting provides a running
example of the distinction between satisfying a contract and determining a
function uniquely.
%end{abstract}

# Requirements and assertions

Consider a function that halves an even natural number.

```literate-kotlin
def pure halfEven(n : Nat) : Nat
  require(n % 2 = 0)

  return n // 2

  assert(result + result = n)
```

Here `Nat` includes zero, and `//` is integer division. The trailing assertion
describes the returned value, denoted by `result`. The compiler attaches these
postconditions to every normal return. Their position after the implementation
makes the specification visible at the end of the definition.

The familiar executable interpretation checks the requirement before entering
the body and checks the assertion before returning its result. A failed
requirement reports an invalid call. A failed assertion reports a violation of
the function's promised behavior.

The proposed static interpretation gives the same definition a second entry
point. It accepts a compile-time certificate that `n % 2 = 0` and performs the
computation with those checks erased. The compiler selects this entry point when
the calling context supplies the required evidence. For instance, the value zero,
a value produced as twice another natural, or a value refined as even carries
sufficient information.

For the function itself, each assertion is a proof obligation under its
requirements. The compiler tries to discharge the obligation using the body,
arithmetic reasoning and available certificates. An accepted proof of the
assertion is exported with the function. At a call with certified arguments,
the caller receives a certificate that the returned value doubled equals the
argument. This certificate can discharge requirements of subsequent calls.

%begin{samepage}

Proof search may need an auxiliary lemma, an induction argument or an explicit
certificate. The compiler reports an unresolved obligation when it cannot
complete that proof. Proof checking provides the acceptance criterion for
definitions that export certificates.

%end{samepage}

%begin{samepage}

The checked entry point provides the same postcondition after its precondition
check succeeds. Its evidence is scoped to the successful branch of that
execution. The exported theorem relates every admitted input to its result,
and is justified by the checked proof of the implementation.

%end{samepage}

%begin{samepage}

## Generalized requirements

A requirement can also quantify over an unbounded collection.

```literate-kotlin
def pure applyMonotone(f : (Int)-> Int, x y : Int) : Pair<Int, Int>
  require(x <= y)
  require
    for(a b : Int, a <= b) f(a) <= f(b)

  return Pair(f(x), f(y))

  assert(result.first <= result.second)
```

%end{samepage}

The quantified requirement states monotonicity of `f` for every pair of integers.
The compiler instantiates its certificate at `x` and `y` to prove the assertion.
The quantifier is part of the specification language.

For such a generalized requirement, the compiler creates only the entry point
that requires a certificate at compile time. It creates a runtime-checking entry
point only when the complete precondition has an executable decision procedure.
Quantification over an explicitly finite collection can have such a procedure.
Quantification over all integers requires proof evidence in this example.

All specification expressions in this paper are pure, and predicates used for
runtime checks must terminate. Integer arithmetic uses mathematical integers.
Immutable inputs keep a certificate valid between its construction and use.
Specifications of mutable state must additionally identify the state on which
their evidence depends.

# Named examples and contracts

An interface can describe an operation before any implementation is available.
Its requirements and guarantees still belong to its public API. The same
arrangement applies to an abstract member of an abstract class.

A named example should precede every named contract. It shows a concrete use
before the reader encounters arbitrary inputs. Free type variables such as
`T` are generalized in the signatures below.

```literate-kotlin
interface ListSorting
  def pure List<T>.sortedWith(c : Comparator<T>) : List<T>

  example SortExample
    val l1 = listOf(3, 1, 2, 4, 4)
    val l2 = listOf(1, 2, 3, 4, 4)
    assertEquals(l2, l1 ▸sortedWith(Int.naturalOrder()))

  contract SortContract
    typealias T = Pair<Int, Int>
    for(l1 : List<T>)
      val l2 = l1 ▸sortedWith(compareBy { it.first })
      assert(l2.isSorted)
      for (i in l1)
        assert(l1.count(i) = l2.count(i))
      assert(l1.size = l2.size)
```

`for(l1 : List<T>)` quantifies over arbitrary finite lists. Proving the contract
therefore requires proving its assertions for every such list. Executing
concrete instances also gives useful tests. The property `l2.isSorted` here
means nondecreasing under the comparator passed to `sortedWith`. The refinement
signature introduced below records this comparator explicitly. The notation
`l.count(i)` counts occurrences of the value `i` in the list `l`.

The contract says that the output is ordered, that each input value retains its
multiplicity, and that the length stays fixed. Together the last two conditions
also exclude additional values in the output.

## Does a contract determine the result?

For integer lists under their natural order, sorting fixes the output up to
pointwise equality. For pairs compared by their first component, the contract
above leaves freedom among distinct values with equal keys. Consider the input
`listOf(1 to 10, 1 to 20)`. Both that list and
`listOf(1 to 20, 1 to 10)` satisfy the stated output conditions.

The compiler should expose this ambiguity by exhibiting the input and two
different admissible outputs. The compiler can search for these witnesses even
before generating an implementation. The example gives a finite witness to the
missing requirement. A general contract may require assistance to prove either
uniqueness or the existence of such a witness.

Stability removes this freedom. It requires equal-key occurrences to retain
their relative input order.

```literate-kotlin
example SortStabilityExample
  val l1 = listOf(1 to 20, 1 to 10, 0 to 99)
  val l2 = listOf(0 to 99, 1 to 20, 1 to 10)
  assertEquals(l2, l1 ▸sortedWith(compareBy { it.first }))

contract SortStability
  for(l1 : List<T>, c : Comparator<T>)
    val l2 = l1 ▸sortedWith(c)
    val l3 = l1 ▸withIndex ▸toList
      ▸sortedWith(compareBy(c) { it.value } thenBy { it.index })
      ▸map { it.value }
    assertEquals(l3, l2)
```

`withIndex` pairs each element with its original zero-based position.
The triangle `▸` marks a method invocation and joins the pipeline, following
the notation of Literate Kotlin.
The decorated comparator first uses `c` and then compares these positions.
Positions distinguish all occurrences, including repeated equal values.
Consequently, the sorted, multiplicity-preserving decorated list has a unique
pointwise result. Erasing its positions gives the required stable result.
Using `sortedWith` in this specification is well-founded as a characterization
of stability, because uniqueness for the decorated comparator follows already
from `SortContract`. It can also be expressed with an independently defined
relation on permutations.

Throughout this discussion, comparators are pure and lawful. Their non-strict
comparison is a total preorder, so equal keys form equivalence classes.
Sortedness fixes the order of these classes, and stability fixes the order of
occurrences inside each class. The combined contract determines one output list
for every finite input and lawful comparator. Acceptance of an implementation
also requires its termination proof.

## Why pairs of integers suffice

The pair contract is intended as a parametric specification. Its first integer
can encode the position of an equivalence class in the comparator's order.
Its second integer can label a distinct value in a finite input. Mathematical
integers provide enough such keys and labels for every finite input.

Assume relational parametricity of the implementation with respect to the
element type and the supplied comparator. The implementation accesses opaque
elements through that comparator and preserves them as payloads. An encoding
that preserves comparator outcomes then transports the contract from pairs of
integers to arbitrary element types and lawful comparators. Stability transports
in the same way. This is the parametricity principle needed for the proposed
compiler rule %cite{wadler1989}.

The compiler must establish this uniformity for the implementation under
verification. Runtime inspection of the element type or another operation that
reveals its representation requires additional justification before the rule
can be used.

## Asking an agent for an implementation

The same declaration, examples and contracts can be supplied to a language-model
agent that writes the implementation. Use `= implement~` to attach the textual
prompt directly to the function's definition.

```literate-kotlin
def pure List<T>.sortedWith(c : Comparator<T>) : List<T> = implement~
  Implement the operation using stable merge sort. Reuse an auxiliary buffer
  during merging, and preserve the original order when the comparator reports
  equal keys.
```

The text following `implement~` is an unquoted literal that supplies the
prompt for the LLM agent. It can span indented continuation lines.

The examples communicate the intended use and run against each candidate.
The contracts generate universal proof obligations. The agent may propose code,
auxiliary lemmas and proof certificates. The compiler checks the resulting
implementation against the contract, including termination and purity.
For an interface, each concrete implementation discharges those obligations
before its clients can use the exported certificates.

The textual prompt can guide an algorithm or allocation strategy. A property that
clients need as a guarantee must also be expressed in a contract and proved.
For example, a guaranteed complexity bound needs a cost specification.

# Moving contracts into types

Many contracts repeatedly mention purity, length or ordering. Function
annotations and refinement types make these properties visible directly in
the signature.

```literate-kotlin
def pure List<T>.sortedWith(c) : List<T>{{size: this.size, sorted: c}}

example SortMultiplicityExample
  val l1 = listOf(3, 1, 2, 4, 4)
  val l2 = l1 ▸sortedWith(Int.naturalOrder())
  assertEquals(2, l2.count(4))

contract sortPreservesMultiplicities
  for(l1 : List<T>, c : Comparator<T>)
    val l2 = l1 ▸sortedWith(c)
    for (i in l1)
      assert(l1.count(i) = l2.count(i))
```

The modifier `pure` records the effect guarantee. The result refinement records
the input length and the order used to sort. The receiver in `this.size` is
the input list, while the refined `size` belongs to the result. The type of
`c` is inferred as a comparator of `T`.

The named contract now concentrates on multiplicities. `SortStability` remains
part of the specification. A list sorted under `c` can satisfy the refinement
with several different arrangements of equal-key values, so the signature and
multiplicity contract still require the stability clause to determine the
result pointwise.

The refinement properties become certificates available at the call site.
The implementation must establish them at every return, just as it established
the trailing assertion of `halfEven`.

# Indexed families and refined data

An indexed datatype starts with a family of types and describes which
constructors produce each index. A refinement starts with a carrier and
describes which of its values satisfy a condition. For computable discrete
indices determined by the carrier, these presentations can describe the same
values. Parity and list length illustrate the correspondence.

## Inductive and native integer types

An economical pair of inductive declarations introduces four integer types.

```literate-kotlin
data Nat
  Zero : Nat
  PosInt(prev : Nat)

data Int :> Nat
  def abstract abs : Nat  # introduce absolute value as a property
  def Nat.abs = this

  NegInt(abs : PosInt)  # additional constructor
```

The first declaration introduces natural numbers and their positive subtype.
`PosInt(prev)` represents the successor of `prev`. The second declaration
introduces a supertype of `Nat` by adding the negative case. Together they
give the following subtype relationships.

```literate-kotlin
PosInt <: Nat <: Int :> NegInt
```

`Zero` is the distinguished natural value. A `NegInt` stores a strictly
positive magnitude, giving each negative integer a positive absolute value.
The abstract property `abs` exposes the absolute value of every integer.
For a natural number, `def Nat.abs = this` supplies the property directly.
For a negative integer, the constructor's `abs` field supplies it.

These declarations give an inductive model equivalent to the native integer
types. A literal predecessor-chain representation would require one
constructor per unit of magnitude. The native definitions use efficient binary
encodings adapted to the target machine architecture. Machine-sized values can
use native arithmetic instructions, while larger values use multiword
`BigInt` storage.

Both `Nat` and `Int` must preserve their mathematical values across arithmetic
operations. When a result exceeds the available machine-word representation,
the implementation must transparently promote it to `BigInt` before overflow
can change the result. The public type stays `Nat` or `Int`, and the user
continues to use the same operations and contracts. This also applies to
literals whose magnitude already requires `BigInt` storage.

Establishing equivalences between the inductive model, predicate refinements
and native definitions gives the user a choice of views of the same values.
The inductive presentation supports structural recursion, pattern matching
and induction. Refinements express properties such as positivity or parity
in signatures. Native implementations provide efficient arithmetic.

The compiler transports values and certificates through the verified
correspondences. Native operations must satisfy the laws expressed through the
inductive and refinement views. Users can therefore combine structural proofs
and precise result types with the efficient execution of those operations.

## Parity of natural numbers

First consider an indexed declaration.

```literate-kotlin
indexed data Nat{{even : Boolean}}
  Zero : Nat{{even: true}}
  PosInt(prev : Nat{{even}}) : Nat{{!even}}
```

`Zero` produces the even member of the family. Applying `PosInt` changes the
parity index. The index is available when a constructor is checked or
eliminated.

The refined presentation describes the same recursive structure with
constructor conditions on its parity.

```literate-kotlin
refined data Nat{{even : Boolean}}
  Zero{{even}}
    require(even = true)
  PosInt{{even}}(prev : Nat{{!even}})

establish Nat ≡ Nat{{even: (this % 2 = 0)}}
```

The declarations are alternative presentations of `Nat`. In the first,
`even` in the successor's argument names the predecessor's parity.
In the second, it names the resulting value's parity. Both express the same
change under a successor.

The final line asks the compiler to establish that every natural number admits
the refinement whose parity is computed from its value. It preserves all
naturals while recovering their parity evidence. Selecting the particular
refinement `Nat{{even: true}}` then selects the even naturals.

## Length of lists

List length gives the corresponding indexed presentation.

```literate-kotlin
indexed data List<T>{{size : Nat}}
  EmptyList<T> : List<T>{{size: 0}}
  NonEmptyList<T>(head : T,
                  tail : List<T>{{size}}) : List<T>{{size: size + 1}}
```

%begin{samepage}

Its refined presentation makes the result's length part of the constructor
description.

```literate-kotlin
refined data List<T>{{size : Nat}}
  EmptyList<T>{{size}}
    require(size = 0)
  NonEmptyList<T>{{size}}(head : T,
                          tail : List<T>{{size: size - 1}})

establish List<T> ≡ List<T>{{size: this.size}}
```

%end{samepage}

The empty constructor requires length zero. In the nonempty constructor, the
tail has length `size - 1`. Here subtraction has its mathematical integer
meaning, and a list's length is nonnegative, so this constructor admits only
positive result lengths. A list together with the certificate that its length
is `n` provides the usual length-indexed list. Erasing that certificate recovers
the underlying list.

## A criterion for the correspondence

These examples generalize to a large class of indexed inductive families.
Suppose a structural computation assigns an index to each value of an
inductive carrier. Restricting the carrier to values with a particular computed
index presents the corresponding indexed family as a refinement. Constructor
equations for the computation supply the refinement rules.

The compiler checks an erasure into the carrier and a reconstruction for values
satisfying the predicate. Their round trips must preserve the observable data.
This covers parity, length and further structural measures such as tree height.
Decidable equality of the indices makes their comparison executable.
Algebraic ornaments provide a systematic account of such structural
indexing %cite{mcbride2010}.

For this correspondence, proof evidence is irrelevant to runtime observation.
An indexed family that contains additional distinguishable witnesses requires
those witnesses to remain in its carrier. Discreteness of the index alone
does not establish the erasure and reconstruction laws.

# Predicates, equivalences and subtype lattices

A refinement can also use an arbitrary pure predicate as long as it can be
shown to be equivalent to an inductively definable predicate.

```literate-kotlin
typealias List<T>.Index = Nat{{ it < this.size }}
```

Here `this` is the particular list, and `it` is the candidate natural number.
The type contains precisely the valid indices of that list. A value of this
type certifies the bound needed for indexing. The index type of an empty list
has no inhabitants.

This equivalence is a proof obligation of the refinement declaration.
A runtime membership check is available when the predicate also has an
executable, terminating decision procedure. The bounds predicate above has
both an inductive presentation and such a decision procedure.

## Establishing equivalences

An `establish` declaration is a proof obligation. For a type equivalence, the
compiler checks the stated correspondence and its inverse laws. The symbol
`≡` follows the type-equivalence notation of Academic Kotlin.

```literate-kotlin
establish Nat    ≡ Int{{0 <= it}}
          PosInt ≡ Nat{{0 < it}}
          NegInt ≡ Int{{it < 0}}
```

These equivalences identify naturals with nonnegative mathematical integers,
positive integers with positive naturals, and negative integers with their
negative refinement. They expose the correspondences to type elaboration and
proof search, connecting the inductive views with refinements of the native
types. The implementation retains its efficient binary storage and transparent
promotion to `BigInt`.

For arbitrary integer bounds `n1` and `n2`, intersections of one-sided bounds
have the following normal forms.

```literate-kotlin
establish Int{{it < n1}} ∧ Int{{it < n2}} ≡
  Int{{it < n1 min n2}}

establish Int{{n1 <= it}} ∧ Int{{n2 <= it}} ≡
  Int{{(n1 max n2) <= it}}
```

Both sides have the integer carrier. These laws retain negative values whenever
the bounds admit them. Restricting the carrier to naturals gives the analogous
laws.

```literate-kotlin
establish Nat{{it < n1}} ∧ Nat{{it < n2}} ≡
  Nat{{it < n1 min n2}}

establish Nat{{n1 <= it}} ∧ Nat{{n2 <= it}} ≡
  Nat{{(n1 max n2) <= it}}
```

## Subtyping, intersections and joins

Refinement subtyping follows implication of predicates. We write `<:` for this
subtype relation.

```literate-kotlin
establish Nat{{it < n}} <: Nat
establish List<T>{{size: n, sorted: c}} <: List<T>{{size: n}}
```

In the second line, forgetting the ordering certificate preserves the length
certificate. More generally, if `P(it) implies Q(it)` holds for all values of
the same carrier `A`, then `A{{P(it)}} <: A{{Q(it)}}`.

Modulo established equivalence, admitted predicate refinements of a fixed
carrier form a lattice. Conjunction and disjunction have inductive
presentations, so intersections and joins preserve admissibility.
Intersection requires both predicates. The join admits either predicate.

```literate-kotlin
establish A{{P(it)}} ∧ A{{Q(it)}} ≡ A{{P(it) ∧ Q(it)}}
          A{{P(it)}} ∨ A{{Q(it)}} ≡ A{{P(it) ∨ Q(it)}}
```

Every refinement lies below the carrier and above its empty refinement.
Equivalences and subtype implications between admitted refinements require
proof. A compiler can normalize
arithmetic fragments such as the interval examples with a decision procedure,
then use checked certificates for additional implications.

Recursive refinements of algebraic data and automated reasoning about
predicate refinements have established precedents in refinement types for ML
and Liquid Types. The proposed syntax makes their contracts visible in a
literate development %cite{freeman1991,rondon2008}.

# Sorted lists from local conditions

The sorting signature used a list refined by an order. We can now define that
refinement through its constructors and state the property it exports.

```literate-kotlin
refined data List<T>{{sorted : Ord<T>}}
  NonEmptyList<T>{{sorted}}(head : T,
                            tail : List<T>{{sorted}})
    require(tail.isEmpty ∨ sorted.precedes(head, tail.first))

  EmptyList<T>{{sorted}}

  assert
    for(i j : this.Index, i < j) sorted.precedes(this[i], this[j])
```

`Ord<T>` supplies a lawful preorder, with certificates of reflexivity and
transitivity. Its relation `precedes(a, b)` is non-strict, allowing equal
elements, and its propositions can require proofs. Decidability and totality
are additional properties that particular orders may supply. A lawful
`Comparator<T>` gives a decidable total preorder through the condition
`c.compare(a, b) <= 0`, and hence supplies an `Ord<T>`.
The empty list is sorted under every such preorder.

The nonempty constructor requires a sorted tail and, when that tail has a
first element, the head must precede it. An empty tail discharges the condition
for a singleton list. The compiler's bounds reasoning also certifies that
`tail.first` is accessed only in the nonempty branch.

The constructor requirement can be a noncomputable proposition. For such an
`Ord<T>`, construction requires a compile-time certificate of the relation.
A runtime-checking constructor is available when the complete requirement is
decidable, as it is for an order supplied by a lawful comparator.

The final assertion states global sortedness for arbitrary valid indices.
Its proof proceeds by structural induction. If the earlier index selects the
head, the constructor condition and transitivity relate that head to the
selected tail element. If both indices select tail elements, the induction
hypothesis applies with both indices decreased by one. The premise `i < j`
rules out the remaining cases.

The constructors give an inductive presentation of the sorted-list predicate.
Construction therefore produces a certificate relating every ordered pair of
positions. A consumer can instantiate it at the positions it needs.
Once construction succeeds, the certified value supports later operations
whose requirements depend on sortedness.

## Sorting under an undecidable order

The distinction between `Comparator<T>` and `Ord<T>` matters for infinite
streams ordered lexicographically and for exact reals^[Cauchy reals defined by
quotient inductive-inductive types %cite{altenkirch2018}.]. A comparison may
require an unbounded search for the first differing stream element or
arbitrarily precise real approximations. These orders therefore lack the
terminating comparison required by ordinary comparison-based sorting.

For a finite list of integer streams, lazy radix sorting partitions the streams
by their next integer, sorts the finitely many occupied buckets, and refines
each bucket at the next position. Each requested output prefix requires finitely
many steps and preserves previously produced prefixes. The result is a
fixed-length list of lazy streams with certified lexicographic sortedness.

```literate-kotlin
def pure List<Stream<Int>>.radixSorted() :
  List<Stream<Int>>{{size: this.size, sorted: Stream<Int>.lexicographic}}
```

%begin{samepage}

For exact reals, lazily computable `min` and `max` suffice for sorting.

```literate-kotlin
def pure List<Real>.networkSorted() :
  List<Real>{{size: this.size, sorted: Real.ord}}
```

%end{samepage}

`Stream<Int>.lexicographic` names the lexicographic preorder.
`Real.ord` names the preorder on exact Cauchy reals, denoted by `Real`.
Both routines return an `Ord` refinement, constructing its certificates from
prefix refinement or algebraic laws. Their output types can therefore express
sortedness under an undecidable order.

%begin{samepage}

This returns us to specification-driven development. The public signature
provides length and ordering evidence, named contracts provide multiplicity and
stability, and examples give the reader a concrete starting point. An
implementation written by a programmer or generated by an agent is accepted
when the compiler checks its obligations. The resulting certificates make its
guarantees available throughout the rest of the program.

%end{samepage}

%begin{small}
%begin{thebibliography}{9}
%itemsep=2pt
%interlinepenalty=10000

%bibitem{wadler1989}
Philip Wadler.
%href{https://doi.org/10.1145/99370.99404}{Theorems for Free!}
FPCA 1989, pp. 347–359.

%bibitem{mcbride2010}
Conor McBride.
%href{https://personal.cis.strath.ac.uk/conor.mcbride/pub/OAAO/Ornament.pdf}{Ornamental Algebras, Algebraic Ornaments.}
Draft, August 2010.

%bibitem{freeman1991}
Tim Freeman and Frank Pfenning.
%href{https://doi.org/10.1145/113445.113468}{Refinement Types for ML.}
PLDI 1991, pp. 268–277.

%bibitem{rondon2008}
Patrick M. Rondon, Ming W. Kawaguchi and Ranjit Jhala.
%href{https://doi.org/10.1145/1375581.1375602}{Liquid Types.}
PLDI 2008, pp. 159–169.

%bibitem{altenkirch2018}
Thorsten Altenkirch, Paolo Capriotti, Gabe Dijkstra, Nicolai Kraus and
Fredrik Nordvall Forsberg.
%href{https://doi.org/10.1007/978-3-319-89366-2_16}{Quotient Inductive-Inductive Types.}
FoSSaCS 2018, pp. 293–310.

%end{thebibliography}
%end{small}
