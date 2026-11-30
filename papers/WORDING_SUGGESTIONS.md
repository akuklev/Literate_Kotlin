# Wording suggestions

Each unchecked box is a proposal for your approval. W entries record the original Grazie and DeepL Write suggestions. E entries add the wording and spelling choices from my editorial pass. “Suggested by Codex” identifies wording I wrote or selected. Four E entries credit Grazie for corrections supplied explicitly by the IDE.

Approve a passage by its edit ID. The two entries in each pair below offer different wordings for the same text. Other entries that change different words in a passage can be approved together.

| Paper | Service suggestion | Editorial alternative |
| --- | --- | --- |
| Objects | [W002](#objectstex158-158--w002--suggested-by-deepl-write) | [E009](#objectstex158-158--e009--suggested-by-codex) |
| Startup | [W006](#startuptex27-27--w006--suggested-by-deepl-write) | [E014](#startuptex27-27--e014--suggested-by-codex) |
| Type classes | [W010](#typeclassestex93-94--w010--suggested-by-deepl-write) | [E031](#typeclassestex93-94--e031--suggested-by-codex) |
| Type classes | [W011](#typeclassestex101-101--w011--suggested-by-deepl-write) | [E032](#typeclassestex101-101--e032--suggested-by-codex) |
| Indexed types | [W015](#indexedtex20-20--w015--suggested-by-deepl-write) | [E065](#indexedtex20-20--e065--suggested-by-codex) |
| Type-level lifecycle safety | [W032](#lifecycle-safetytex370-370--w032--suggested-by-deepl-write) | [E087](#lifecycle-safetytex370-370--e087--suggested-by-codex) |

The 177 additional proposals start at E001. The Jupyter spelling correction has its own checkbox, E046. The 28 corrections already in the manuscripts are recorded separately. [First editorial proposal](#puritytex11-24--e001--suggested-by-codex) · [Jupyter spelling](#literatetex139-139--e046--suggested-by-codex) · [Applied corrections](verification/MINOR_CORRECTIONS.md) · [Proofreading record](verification/prose-review.md) · [CriticMarkup notation](https://fletcher.github.io/MultiMarkdown-6/syntax/critic.html)

<details>
<summary>Browse suggestions by manuscript</summary>

| Manuscript | Original service entries | Additional entries |
| --- | --- | --- |
| [Data, constant expressions, pure functions](purity.tex) | — | [E001–E004](#puritytex11-24--e001--suggested-by-codex) |
| [Objects, lifecycles, and structured concurrency](objects.tex) | [W001–W005](#objectstex105-105--w001--suggested-by-deepl-write) | [E005–E012](#objectstex11-15--e005--suggested-by-codex) |
| [Startup and dependency injection](startup.tex) | [W006](#startuptex27-27--w006--suggested-by-deepl-write) | [E013–E015](#startuptex11-11--e013--suggested-by-codex) |
| [On type providers for Kotlin](meta.tex) | [W007–W008](#metatex21-21--w007--suggested-by-deepl-write) | [E016–E021](#metatex25-25--e016--suggested-by-codex) |
| [First-class query functions for Kotlin](verse.tex) | — | [E022–E024](#versetex15-15--e022--suggested-by-codex) |
| [Type classes for Kotlin](typeclasses.tex) | [W009–W011](#typeclassestex81-81--w009--suggested-by-deepl-write) | [E025–E033](#typeclassestex13-16--e025--suggested-by-codex) |
| [Literate Kotlin](literate.tex) | [W012–W013](#literatetex18-18--w012--suggested-by-deepl-write) | [E034–E048](#literatetex13-14--e034--suggested-by-codex) |
| [Academic Kotlin](academic.tex) | — | [E049–E058](#academictex11-15--e049--suggested-by-codex) |
| [Type families draft](families.tex) | [W014](#familiestex46-46--w014--suggested-by-deepl-write) | [E059–E061](#familiestex15-16--e059--suggested-by-codex) |
| [Indexed types draft](indexed.tex) | [W015](#indexedtex20-20--w015--suggested-by-deepl-write) | [E062–E065](#indexedtex14-15--e062--suggested-by-codex) |
| [Distributed Kotlin](distributed.tex) | [W016–W019](#distributedtex15-15--w016--suggested-by-grazie) | [E066–E069](#distributedtex15-15--e066--suggested-by-codex) |
| [Declarative Kotlin](declarative.tex) | [W020](#declarativetex68-69--w020--suggested-by-grazie) | [E070–E077](#declarativetex11-11--e070--suggested-by-codex) |
| [Type-level lifecycle safety](lifecycle-safety.tex) | [W021–W032](#lifecycle-safetytex15-15--w021--suggested-by-deepl-write) | [E078–E088](#lifecycle-safetytex113-113--e078--suggested-by-codex) |
| [Resources, lifecycles, and structured concurrency, slides](lifecycles.tex) | [W033–W036](#lifecyclestex85-85--w033--suggested-by-deepl-write) | [E089–E098](#lifecyclestex42-42--e089--suggested-by-codex) |
| [Syntax for the Working Mathematician](common-syntax.tex) | [W037–W039](#common-syntaxtex146-146--w037--suggested-by-deepl-write) | [E099–E156](#common-syntaxtex7-7--e099--suggested-by-codex) |
| [Dependency Injection](deps.tex) | — | [E157–E161](#depstex11-11--e157--suggested-by-codex) |
| [Structured resource management](confinement.tex) | [W040–W044](#confinementtex18-18--w040--suggested-by-deepl-write) | [E162–E167](#confinementtex95-95--e162--suggested-by-codex) |
| [Resources, lifecycles, and structured concurrency](objects-nominal.tex) | [W045–W052](#objects-nominaltex18-19--w045--suggested-by-deepl-write) | [E168–E177](#objects-nominaltex92-94--e168--suggested-by-codex) |

</details>

## objects.tex:105-105 · W001 · Suggested by DeepL Write

- [ ] `{~~Here,~>In this case,~~}` `block` is not bound `{~~inside~>within the scope of~~}` `launch` `{~~itself~>itself,~~}` but `{~~rather inside~>within~~}` the surrounding coroutine `{~~scope.~>scope instead.~~}`

## objects.tex:158-158 · W002 · Suggested by DeepL Write

- [ ] Object-bound return types `{~~allow capturing~>enable the capture of~~}` arguments `{~~inside freshly~>within newly~~}` created `{~~objects:~>objects.~~}`

## objects.tex:198-198 · W003 · Suggested by DeepL Write

- [ ] `{~~Let us consider~>Consider~~}` the following piece of code:

## objects.tex:214-215 · W004 · Suggested by DeepL Write

- [ ] `{++The ++}`Kotlin type `{~~system, as it stands,~>system~~}` does not `{++currently ++}`reflect the fact that object members
may become unavailable after `{++or during ++}`certain `{~~actions, or for the duration of certain actions:~>actions.~~}`

## objects.tex:446-446 · W005 · Suggested by DeepL Write

- [ ] `{~~In many cases, parallel~>Parallel~~}` initialization and finalization would `{++often ++}`be `{~~beneficial:~>beneficial.~~}`

## startup.tex:27-27 · W006 · Suggested by DeepL Write

- [ ] - initialization `{~~happens~>occurs~~}` in an uncontrolled manner.

## meta.tex:21-21 · W007 · Suggested by DeepL Write

- [ ] `{~~Interaction~>Interacting~~}` with external services or components often requires `{--describing --}`formats `{~~twice:~>to be described twice.~~}`

## meta.tex:55-55 · W008 · Suggested by DeepL Write

- [ ] `{~~Intended~>The intended~~}` usage looks like this:

## typeclasses.tex:81-81 · W009 · Suggested by DeepL Write

- [ ] Type classes are `{~~perfectly suited to express~>ideal for expressing~~}` mathematical `{~~structures, e.g.~>structures. For example:~~}`

## typeclasses.tex:93-94 · W010 · Suggested by DeepL Write

- [ ] `{~~For~>To provide~~}` better `{~~syntactical~>syntactic~~}` support `{~~of~>for~~}` mathematical structures,
we can allow `{~~renaming their~>the~~}` fields `{~~on~>to be renamed at~~}` the call `{~~site:~>site.~~}`

## typeclasses.tex:101-101 · W011 · Suggested by DeepL Write

- [ ] # `{~~Using~>Use~~}` `this` as `{++a ++}`field `{~~a modifier~>modifier.~~}`

## literate.tex:18-18 · W012 · Suggested by DeepL Write

- [ ] `{~~Sticking to~>Adopting~~}` typographic standards `{~~in~>from~~}` scientific publishing and `{--adopting --}`confusion-reducing approaches from Python could make Kotlin more `{~~approachable for~>accessible to~~}` a wider audience.

## literate.tex:105-105 · W013 · Suggested by DeepL Write

- [ ] `{~~Freely interleaving the~>The ability to freely interleave~~}` code and accompanying `{~~text,~>text~~}` without `{~~fencing,~>fencing~~}` is the perfect fit for literate programming. The `{--very --}`same file can be `{--either --}`fed into `{++either ++}`a Kotlin compiler to produce a binary or `{--into --}`a Markdown/TeX processor to produce an expository paper.

## families.tex:46-46 · W014 · Suggested by DeepL Write

- [ ] Consider the `{~~usual~>standard~~}` inductive definition of `{++the ++}`natural `{~~numbers:~>numbers.~~}`

## indexed.tex:20-20 · W015 · Suggested by DeepL Write

- [ ] `{~~generic~>Generic~~}` definition = parametrically polymorphic `{~~definition~>definition.~~}`

## distributed.tex:15-15 · W016 · Suggested by Grazie

- [ ] Having developed an approach to staged objects, we propose to expand the capabilities of coroutines accordingly. We suggest using labeled blocks (`name@ { code }`) in coroutines as runtime-introspectable execution stages. If the job `j` is currently running inside `{--of --}`the labeled block `EstablishingConnection@`, we want `(j.status is EstablishingConnection)` to hold. The hierarchy of nested block labels autogenerate a corresponding interface hierarchy. Stages may also carry additional data:

## distributed.tex:68-68 · W017 · Suggested by DeepL Write

- [ ] A join block `{~~is a simultaneous definition of~>simultaneously defines~~}` one-shot coroutines with a `{~~common body:~>shared body.~~}`

## distributed.tex:87-87 · W018 · Suggested by DeepL Write

- [ ] The above join block is roughly equivalent `{~~to:~>to the following:~~}`

## distributed.tex:110-110 · W019 · Suggested by DeepL Write

- [ ] `{~~To give an~>For~~}` example, `{--let us --}`consider `{~~a~>the following~~}` definition of a promise:

## declarative.tex:68-69 · W020 · Suggested by Grazie

- [ ] When it comes to academic and educational use, implicit definitions help to keep code as close to the text as possible, or to provide straightforward equivalents for intricate algorithms `{--so as --}`to elucidate all subtleties and catch all the bugs while establishing the equivalence^[For instance, `gcd` as defined in §<#let-blocks> is an equivalent for the non-trivial Euclidean algorithm (except `n = m = 0`):
`def gcd(n m : Nat) = if(m = 0) n else gcd(m, n % m)`].

## lifecycle-safety.tex:15-15 · W021 · Suggested by DeepL Write

- [ ] To `{~~showcase~>illustrate~~}` the issue, `{--let us --}`consider a byte buffer that can be cleared, `{~~filled,~>filled~~}` and `{~~iterated:~>iterated over.~~}`

## lifecycle-safety.tex:79-79 · W022 · Suggested by DeepL Write

- [ ] The same annotation applied to an entire class `{~~carries~>has~~}` a different meaning — it requires all its instances to be finalized, `{~~as~>which is~~}` desirable for objects that hold `{~~resources:~>resources.~~}`

## lifecycle-safety.tex:132-132 · W023 · Suggested by Grazie

- [ ] Finally, it is important to briefly explain how the proposed notation interacts with the preexisting modifiers. Staged classes can also be declared abstract, open, or sealed, with inheritance working properly. We leave details outside `{--of --}`the scope of the present memo^[Proper state inheritance would require mixins mentioned above, and would greatly profit from abstract type members which should be implemented as a syntactic sugar for type parameters, as described in <https://people.mpi-sws.org/~rossberg/1ml/1ml-extended.pdf>]. However, we wanted to highlight that non-abstract staged classes are allowed to have abstract members if they are implemented in all stages. The stages in their own right are also allowed to have abstract members. Methods and constructors finishing at such stages must provide their implementations using `init<SomeStage> { … }`-blocks shown in more detail in the Heap example in section 2.3 below.

## lifecycle-safety.tex:157-157 · W024 · Suggested by Grazie

- [ ] The starting point of our approach is the observation that Korlin readily provides a mechanism for confining things inside `{--of --}`a particular scope with inner types of anonymous objects:

## lifecycle-safety.tex:173-173 · W025 · Suggested by Grazie

- [ ] Inner types of unnamed scopes are confined inside those scopes in the sense that they cannot be mentioned outside. Methods of such types that do not override methods declared in non-confined supertypes nor are invoked from such methods are also confined inside those scopes in the sense that they cannot be invoked from outside. Fields that are not declared in non-confined supertypes and are not being retrieved in non-confined methods are also confined inside those scopes in the sense that they cannot be retrieved from outside. Note that if `T` is confined inside `{--of --}`the scope `foo@`, so are all its subtypes, inner types, and types parametrized by it such as `List<T>`. If `T` cannot be mentioned outside `foo@`, fields of the type `T`, `List<T>`, etc. can only appear as confined fields inside classes confined inside `foo@`. That is, confined objects can be captured only by objects and functions confined in the same (or narrower) scope. These types also can appear as argument and return types only for functions confined inside. Therefore, objects of such types also cannot be returned or passed as arguments to non-confined functions without upcasting to a non-confined supertype. We obtain a complete guarantee that these objects do not leak non-upcasted.

## lifecycle-safety.tex:227-227 · W026 · Suggested by Grazie

- [ ] Inner types of confined types are also confined. `{~~Thus~>Thus,~~}` if we make the type of the launched jobs an inner type, we can allow coroutines to capture confined objects and use non-local returns and jumps:

## lifecycle-safety.tex:250-250 · W027 · Suggested by DeepL Write

- [ ] `{~~For a more concise implicit form, the~>The existing Kotlin~~}` syntax `{--already existing in Kotlin --}`for type parameters is perfectly `{~~suitable:~>suitable for a more concise implicit form.~~}`

## lifecycle-safety.tex:259-259 · W028 · Suggested by DeepL Write

- [ ] `{~~Now we~>We~~}` can `{++now ++}`finally explain the solution to the problem we presented `{~~in~>at~~}` the `{~~beginning:~>beginning.~~}`

## lifecycle-safety.tex:303-303 · W029 · Suggested by Grazie

- [ ] In Kotlin, we can only have local variables of primitive types. Objects are dynamically allocated and only removed by GC after they become inaccessible. With our new machinery we can emulate local variables of non-primitive immutable types by enforcing inaccessibility outside `{--of --}`the scope. In analogy to coroutine scopes, we can introduce heaps with `Heap.new` closely resembling `CoroutineScope.launch`:

## lifecycle-safety.tex:360-360 · W030 · Suggested by DeepL Write

- [ ] Resource management also involves dealing with external services and components. The most straightforward `{~~way~>approach~~}` is to `{~~frame external services and components~>treat these~~}` as global `{~~singletons:~>singletons.~~}`

## lifecycle-safety.tex:368-368 · W031 · Suggested by DeepL Write

- [ ] - initialization `{~~happens~>occurs~~}` in an uncontrolled manner.

## lifecycle-safety.tex:370-370 · W032 · Suggested by DeepL Write

- [ ] These issues are `{~~solved~>resolved~~}` by introducing the application `{~~class~>class,~~}` which initialises `{++the ++}`necessary singletons in the `{~~right~>correct~~}` order according to their dependencies (which may include simultaneous initialisation) and `{~~interconnects~>connects~~}` them. We believe that the language should provide `{--a --}`specialised syntax to `{~~make~>enable~~}` this approach `{++to be used as ++}`a drop-in replacement for the naïve `{~~one~>approach,~~}` with no syntactic `{~~penalty, e.g.~>penalty. For example:~~}`

## lifecycles.tex:85-85 · W033 · Suggested by DeepL Write

- [ ] \begin{frame}[fragile]{Example `{~~3.~>3:~~}` Staged builders}

## lifecycles.tex:115-115 · W034 · Suggested by DeepL Write

- [ ] `{++Although ++}`Kotlin relies on scope-based resource management, `{~~but~>it~~}` does not enforce scope `{~~confinement:~>confinement.~~}`

## lifecycles.tex:258-258 · W035 · Suggested by DeepL Write

- [ ]     \item This form of confinement can be `{~~expressed using~>represented by~~}` member `{~~classes/interfaces.~>classes or interfaces.~~}`

## lifecycles.tex:259-259 · W036 · Suggested by DeepL Write

- [ ]     \item<2-> Kotlin `{~~has~>supports~~}` inner classes.

## common-syntax.tex:146-146 · W037 · Suggested by DeepL Write

- [ ] - `{~~Save for~>With the exception of~~}` comments, quoted tokens and literals, brackets must be balanced.

## common-syntax.tex:171-171 · W038 · Suggested by Grazie

- [ ] - The single (`'`), double (`"`) or repeated double quotes introduce a legacy string literal spanning until the matching quote or quote sequence appears. Single quote starts a literal only if it appears after a whitespace, newline or a prefix token. `{~~Otherwise~>Otherwise,~~}` it can be a part of the token (`state ← state'`).

## common-syntax.tex:177-181 · W039 · Suggested by Grazie

- [ ] A common syntax framework should strive for maximal flexibility, so we'll take guidance from Agda. Like many languages, besides closed identifiers, Agda supports user-defined prefix (`-n`), postfix (`n!`) and infix (`n + m`) operators with flexible precedence relations (arbitrary DAGs). The novelity of Agda is to allow them to have inner argument "places": one can define the floor function `⌊_⌋`, the "prefix" operator `if_then_else_`, the "postfix" sequence subscripting operator: `__⌊__⌋` and the infix typing relation `_⊢_:_`. This approach can still be extended by allowing "infix" operators to have distinct left and right precedence, and by allowing user-specified composition schemes for same-precedence infix operator chain like $(a ⩽ b < c) ⇝ ((a ⩽ b) \text{ ‹and› } (b < c))$. This approach easily manages even the notoriously complex METAFONT-like notation for curves:\
`a -- b` --- Defines a line\
`a -- b -- c --@` --- Defines a triangle\
`a ~~ b ~~ c ~~@` --- Defines a circle through a, b and c\
With `{~~this~>these~~}` extensions and inherent support for multiline, end-of-line and inline literals, the Agdaesque approach to parsing (see "Parsing Mixfix Operators" by Nils Anders Danielsson and Ulf Norell) seems to cover the needs of most sophisticated linear mathematical notations and all computer-processed languages known to the authors, even the most obscure ones[^2].

## confinement.tex:18-18 · W040 · Suggested by DeepL Write

- [ ] `{++Although ++}`Kotlin uses scope-based resource management, `{~~but~>it~~}` does not enforce resource `{~~confinement:~>confinement.~~}`

## confinement.tex:57-68 · W041 · Suggested by Grazie

- [ ] Kotlin supports inner classes whose constructors receive the host object: `val x = obj.Foo()`, but
the types of the resulting instances can be written as if they were not inner, but merely nested
classes: `x : HostObjectType.Foo`. A better approach, pioneered by Scala, treats their types as
members of the host object itself: `x : obj.Foo`, a *path-dependent type*. This way it is impossible
to refer to the inner type `obj.Foo` outside `{--of --}`the scope where `obj` is available. Declaring a
variable of such a type or casting a value `(tmp as obj.Foo)` obviously requires `obj` (which should
be respected by type inference and smart casts). If `obj` is a confined object, it is impossible to
expose an object of its inner type `obj.Foo` beyond the scope of `obj` without upcasting to an
external base type such as `Any`, which makes `obj.Foo`-specific members inaccessible without
reflection unless exposed by overridden base type members. Thus, we can safely allow such
members to refer to the confined objects from the scope of `obj`, which turns out to be sufficient
to reconcile borrowing with structured concurrency and a broad variety of other use cases.

## confinement.tex:245-248 · W042 · Suggested by Grazie

- [ ] Invoking a finish method should require a non-borrowed principal reference: when you borrow
something, you’re not supposed to destroy it. Since an object’s finalization cannot happen
inside `{--of --}`the scope where this object was borrowed, we can have non-principal references of
finalizable types inside such scopes, which is essential for type-safe concurrency.

## confinement.tex:327-333 · W043 · Suggested by Grazie

- [ ] Finally, it is important to briefly explain how the proposed notation interacts with the preexisting
modifiers. Staged classes can also be declared abstract, open, or sealed, with inheritance working
as expected. We leave details outside `{--of --}`the scope of the present memo. However, we wanted to
highlight that non-abstract staged classes are allowed to have abstract members if they are
implemented in all stages. The stages in their own right are also allowed to have abstract
members. Methods and constructors finishing at such stages must provide their implementations
using `init<SomeStage> { … }`-blocks shown in more detail in the Heap example below.

## confinement.tex:339-342 · W044 · Suggested by Grazie

- [ ] Let us showcase what can be achieved using the introduced mechanisms. In Kotlin, we can only
have local variables of primitive types, while objects are dynamically allocated and garbage-collected. With our new machinery, we can emulate local variables of non-primitive types by
enforcing inaccessibility outside `{--of --}`the variable scopes closely resembling coroutine scopes from
above.

## objects-nominal.tex:18-19 · W045 · Suggested by DeepL Write

- [ ] We propose an extension to the Kotlin type system and flow-sensitive typing mechanism
`{~~providing~>that provides~~}` static control over resource lifecycles. Our contribution `{~~is threefold:~>has three key aspects:~~}`

## objects-nominal.tex:81-81 · W046 · Suggested by DeepL Write

- [ ] `{++Although ++}`Kotlin relies on scope-based resource management, `{~~but~>it~~}` does not enforce scope `{~~confinement:~>confinement.~~}`

## objects-nominal.tex:135-139 · W047 · Suggested by Grazie

- [ ] This form of confinement can be expressed using member classes and interfaces. Kotlin features
their half-hearted form, the inner classes. Their constructors `val x = obj.Foo(…)` are members
of the host object, but the classes themselves are not `x : obj.Foo`, but rather `x : HostType.Foo`.
If we correct this and limit type inference and smart casts to reachable types, expressions of
the type `obj.Foo` can never appear outside `{--of --}`the scope where `obj` is available.

## objects-nominal.tex:220-223 · W048 · Suggested by DeepL Write

- [ ] `{++The ++}`Kotlin type `{~~system, as it stands,~>system~~}` does not `{++currently ++}`reflect the fact that object members may become
unavailable after `{--certain actions, --}`or `{~~for the duration of~>during~~}` certain actions. For `{~~instance,~>example,~~}` closeable
resources cannot be accessed after `{~~being closed~>they have been closed,~~}` and mutable collections cannot be mutated
while `{++they are ++}`being iterated. Structured confinement `{~~opens~>enables this to be represented at~~}` the `{--way to represent that at --}`type level.

## objects-nominal.tex:334-334 · W049 · Suggested by DeepL Write

- [ ] `{~~Now we~>We~~}` can `{++now ++}`define lifetimes `{~~analogously~>in a similar way~~}` to `coroutineScope` `{~~above:~>above.~~}`

## objects-nominal.tex:366-366 · W050 · Suggested by DeepL Write

- [ ] `{~~Quite often,~>Often,~~}` independent resources are `{--being --}`initialized and finalized `{~~sequentially:~>sequentially.~~}`

## objects-nominal.tex:376-376 · W051 · Suggested by DeepL Write

- [ ] `{~~In many cases, parallel~>Parallel~~}` initialization and finalization would `{++often ++}`be `{~~beneficial:~>beneficial.~~}`

## objects-nominal.tex:405-405 · W052 · Suggested by DeepL Write

- [ ] `{~~And that’s~>This is~~}` how one implements parallel resource initialization and finalization:

## purity.tex:11-24 · E001 · Suggested by Codex

- [ ] In Kotlin, enums, primitive types (such as `Int`) including `String`, and
value classes over them carry value semantics.
OpenJDK Project Valhalla introduces value objects that emulate value semantics for non-primitive data.
We propose `{~~a Kotlin extension properly introducing such objects into the language~>extending Kotlin with such objects~~}`.
Value objects will be required to be hereditarily immutable,
self-contained, and devoid of identity besides equality.
All fields must be of value types as well.
The requirement to be self-contained also imposes restrictions on member functions:
they should not be allowed to capture or access any external non-value objects,
except those they acquire as parameters and context parameters (receivers).
This condition is also known as relative purity, because if such functions
only receive value-typed parameters,
they are indeed pure.^[Purity is compatible with runtime exceptions and
encapsulated mutability (local `var`s).]

## purity.tex:26-31 · E002 · Suggested by Codex

- [ ] By enforcing function purity `{~~on~>at~~}` the type level, we can prevent odd behaviour
and eliminate possible vulnerabilities in cases where higher-order functions
such as `sortWith(comparator)` rely on the purity of their arguments.
We `{~~also may~>may also~~}` optimize performance since pure functions are safe
to compute ahead of time, postpone,
re-execute, or omit if their result is ignored.

## purity.tex:33-38 · E003 · Suggested by Codex

- [ ] Value types are inherently serializable,
and self-contained functions `{~~always can~>can always~~}` be executed at compile time.
This way, we can allow constants of non-primitive types
and constant expressions containing arbitrary self-contained
functions.^[Partial support for these features is currently being
implemented by Ivan Kylchik and Florian Freitag`{++.++}`]`{--.--}`

## purity.tex:42-46 · E004 · Suggested by Codex

- [ ] Let us use`{++ the++}` `data` keyword without `class` to define records, i.e. data classes with value semantics.
All their fields have to be immutable (`{~~hence,~>so the~~}` `val` keyword can be omitted) and have value types.
`{~~As opposed to usual~>Unlike ordinary~~}` data classes, records can be extended,
but only by subrecords declared inside their definitions just as in enums.
This way we get algebraic data types:

## objects.tex:11-15 · E005 · Suggested by Codex

- [ ] Kotlin relies on scope-based resource management but lacks mechanisms to prevent leaking,
guarantee lifecycle safety, and rule out conflicting actions statically.
We `{~~devise a mechanism addressing these issues in a manner compatible with and inspired by structured concurrency~>address these issues with a mechanism inspired by structured concurrency and compatible with it~~}`.
Our approach subsumes Rust’s borrowing and is closely related to Capture Checking in Scala and OxCaml,
but `{~~lays more focus~>places greater emphasis~~}` on shifting the burden from library users to library developers.

## objects.tex:19-21 · E006 · Suggested by Codex

- [ ] We propose an extension to the Kotlin type system and flow-sensitive typing mechanism
`{~~providing~>that provides~~}` static control over aliasing,
resource lifecycles, synchronization, and communication:

## objects.tex:71-77 · E007 · Suggested by Codex

- [ ] Higher-order functions `f(block: (X)-> Y): Z` typically only use their parameter function `block()` `{~~inside
without ever leaking it outside~>locally and
never let it escape~~}`.
Presently, it can be specified by the `CallsInPlace` contract,
but we think this property must be an integral part of the signature so
we can know if `block` is allowed to perform non-local jumps and access local variables, etc.
Besides, it greatly improves the behavioural predictability of high-order functions.
We propose the following notation:

## objects.tex:107-110 · E008 · Suggested by Codex

- [ ] Knowing `{~~if a parameter leaks the receiving scope is crucial not only for~>whether a parameter escapes the receiving scope matters for more than just~~}` parameters `block : (X)-> Y` of function types.
In Kotlin, all objects (that is, values of non-primitive types) are passed by reference.
In the majority of cases, reasoning about programs relies on the assumption that these references
never leak beyond the appropriate scope.

## objects.tex:158-158 · E009 · Suggested by Codex

- [ ] Object-bound return types allow capturing arguments `{~~inside freshly~>in newly~~}` created objects:

## objects.tex:171-177 · E010 · Suggested by Codex

- [ ] A bug occurs when an object with lazy-loaded fields, which depends on this live session,
is returned from the transaction scope.
Any later attempt to access the lazy data will fail because the session has been closed,
causing a `LazyInitializationException`.
We still want to `{~~be able to return such an object, yet stripped of lazily loaded properties~>return such an object with its lazily loaded properties removed~~}`.
We can do this as follows.
We can have a universal class for non-lazy fields and an interface for lazy-loaded ones:

## objects.tex:235-235 · E011 · Suggested by Codex

- [ ] Whenever `{++we ++}`pass a modal object as a bound parameter, no modal methods can be called as long as the bound reference exists:

## objects.tex:519-521 · E012 · Suggested by Codex

- [ ] `{~~Practicality of our proposal has to be evaluated~>We need to evaluate the practicality of our proposal~~}`
by developing a library of concurrent mutable collections and
a declarative actor-based distributed systems framework akin to the [P Language](https://p-org.github.io/P/).

## startup.tex:11-11 · E013 · Suggested by Codex

- [ ] Presently, the entry point of a Kotlin application is always a static function named `main()`. We propose introducing an annotation that `{~~allows~>would allow~~}` a class constructor to serve as an entry point:

## startup.tex:27-27 · E014 · Suggested by Codex

- [ ] - initialization `{~~happens in an uncontrolled manner~>order is uncontrolled~~}`.

## startup.tex:45-45 · E015 · Suggested by Codex

- [ ] Under the hood, dependencies are additional constructor parameters of `OurApp` with default values`{~~ which allows overriding them if~>. Callers can override these defaults when~~}` necessary. Their initialization precedes superclass constructors. Explicit dependencies (`Config`, `Database`) are `protected val` arguments accessible as fields of the class after its construction, while implicit transitive dependencies (`ConfigPath`) are not. Yet they are initialized in the same phase and can also be overridden:

## meta.tex:25-25 · E016 · Suggested by Codex

- [ ] `{~~Redundancy of this kind is not only inconvenient, but also error-prone: the formats on both sides must be meticulously kept~>Maintaining two descriptions is inconvenient and error-prone because they must stay~~}` synchronized. Wouldn't it be better to use schemas as a single source of truth? For example, when we are dealing with databases, we usually have a prototype database for unit tests, and its schema can be used as a reference. For that, we need generative metaprogramming, a mechanism for synthesizing sources at compile time on demand.

## meta.tex:27-27 · E017 · Suggested by Codex

- [ ] For a simple example, let us consider the `format` function `{~~which is presently essentially untyped~>whose signature places almost no constraints on its arguments~~}`:

## meta.tex:32-32 · E018 · Suggested by Codex

- [ ] A `{~~better, type-provider based definition~>definition using a type provider~~}` might look as follows:

## meta.tex:79-79 · E019 · Suggested by Codex

- [ ] `{~~Besides this, another significant advantage is the ability to~>Another advantage is that we can~~}` synthesize views/flows (temporary tables) on demand, which arise when using joins, selects, and group-by/having clauses^[We want to specially thank Oleg Babichev from Exposed team for valuable comments.]. In the example above, the select generates a view with an additional login column, and in the next line, this column is used as a variable inside `where(block: ResultRow.()-> Boolean)`. That is how we achieve syntax as concise as

## meta.tex:79-79 · E020 · Suggested by Codex

- [ ] Besides this, another significant advantage is the ability to synthesize views/flows (temporary tables) on demand, which arise when using joins, selects, and group-by/having clauses^[We `{~~want to specially thank Oleg Babichev from Exposed team for~>thank Oleg Babichev of the Exposed team for his~~}` valuable comments.]. In the example above, the select generates a view with an additional login column, and in the next line, this column is used as a variable inside `where(block: ResultRow.()-> Boolean)`. That is how we achieve syntax as concise as

## meta.tex:89-89 · E021 · Suggested by Codex

- [ ] Type providers `{~~facilitate significant boilerplate reduction and type safety improvements, as well as enable precomputed inlineable methods for optimal~>reduce boilerplate and improve type safety. They also allow methods to be precomputed and inlined for~~}` performance.

## verse.tex:15-15 · E022 · Suggested by Codex

- [ ] The expressivity of conditions, say in filters, can be greatly improved with a first-class notion of queries. While functions compute _the_ value for given arguments, queries describe `{~~what's~>what counts as~~}` _a_ value for `{~~given~>those~~}` arguments:

## verse.tex:46-47 · E023 · Suggested by Codex

- [ ] because one can brute-force a stream of solutions by successively applying `f` to all possible pairs of integers (0, ±1, ±2,`{~~..~> …~~}`) until they satisfy the condition.
Verse calculus, a novel approach based on introspectable queries, provides a reasonably effective alternative to brute-forcing^[Variables must be of pure separable datatypes, which include all enumerable types and Polish spaces like $ℝ$.]. Queries applied to finitary data, databases and -streams can be made very efficient owing to highly optimized Prolog and Datalog implementations.

## verse.tex:46-47 · E024 · Suggested by Codex

- [ ] because one can brute-force a stream of solutions by successively applying `f` to all possible pairs of integers (0, ±1, ±2,..) until they satisfy the condition.
Verse calculus, a novel approach based on introspectable queries, provides a reasonably effective alternative to brute-forcing^[Variables must be of pure separable datatypes, which include all enumerable types and Polish spaces like $ℝ$.]. Queries applied to finitary data, databases and `{~~-~>data ~~}`streams can be made very efficient owing to highly optimized Prolog and Datalog implementations.

## typeclasses.tex:13-16 · E025 · Suggested by Codex

- [ ] In object-oriented programming,
interfaces serve as contracts that define a set of member functions that a class must implement.
`{~~It works well if we only need functions that require only one argument of the said~>This works well when each function takes just one argument of that~~}` type.
Whenever we need a binary operator on a type, we do this:

## typeclasses.tex:26-31 · E026 · Suggested by Codex

- [ ] `{~~We use somewhat problematic recursive inheritance for mimicking self-types and~>This uses recursive inheritance to mimic self-types. We also~~}`
represent highly symmetric binary operators (such as `x + y` and `x == y`)
asymmetrically as methods of the left operand.
Moreover, there is no way to express that `List<T>` implements `Comparable`
whenever `T` does or to abstract the `map` function for collections.
Typeclasses solve these issues:

## typeclasses.tex:42-44 · E027 · Suggested by Codex

- [ ] Here `Comparable` is not an ancestor of `String` itself but of its companion object.
Instead of ugly `a.compareTo(b)`, we have a nice symmetric `String.compare(a, b)`.
We use`{-- the--}` `this` to mark the “self type” parameter of `Comparable` to be able to write

## typeclasses.tex:52-52 · E028 · Suggested by Codex

- [ ] `{~~Using this machinery~>With this machinery,~~}` we can express alternative instances and “conditional inheritance”:

## typeclasses.tex:64-64 · E029 · Suggested by Codex

- [ ] With higher-kinded parameters`{++,++}` we can also require collections to have the `map` function:

## typeclasses.tex:75-77 · E030 · Suggested by Codex

- [ ] `{~~Kotlin~>Kotlin’s~~}` approach to operators has to be adjusted accordingly,
so operators can be placed inside companion objects,
e.g. `Int.plus(a, b)` instead of `a.plus(b)`.

## typeclasses.tex:93-94 · E031 · Suggested by Codex

- [ ] `{~~For better syntactical support of mathematical structures~>To make the notation for mathematical structures easier to use~~}`,
we can allow renaming their fields `{~~on~>at~~}` the call site:

## typeclasses.tex:101-101 · E032 · Suggested by Codex

- [ ] # Using `this` as `{~~field a~>a field~~}` modifier

## typeclasses.tex:107-107 · E033 · Suggested by Codex

- [ ] `{~~Similar to~>As with~~}` its `{~~usage~>use~~}` in type parameters, we can `{~~enable~>use~~}` `this` as a field modifier for this purpose:

## literate.tex:13-14 · E034 · Suggested by Codex

- [ ] `{~~These applications are very peculiar as they favor readability of carefully written code above everything else. When writing a research paper or an educational tutorial, it is quite common to spend days polishing code snippets for optimal readability, conciseness, and typographic perfection~>In papers and tutorials, authors often spend days refining a few lines of code. Readability, concision and typography take priority~~}`. `{~~We propose a series of adjustments mostly limited to the syntax and default behavior
to allow for perfectly polished code and seamless interleaving of code and text. Literate Kotlin, as we currently call it, can be seen as an alternative front-end to the same underlying~>Most of our changes concern syntax and defaults. They let authors interleave code
and prose, using Literate Kotlin as an alternative front end to the same~~}` language.

## literate.tex:27-27 · E035 · Suggested by Codex

- [ ] We propose `{~~to fix the block indentation to two whitespaces once and for all~>fixing block indentation at two spaces~~}`, while a line `{~~of any other positive indent~>with any other positive indentation~~}` (1 or `>`2) just continues the previous line:

## literate.tex:37-37 · E036 · Suggested by Codex

- [ ] Pretty-printing should provide `{~~visual reading aid for consequent~>a visual aid for successive~~}` dedents by displaying end marks (`■`) commonly used in pseudocode and mathematics alike:

## literate.tex:49-50 · E037 · Suggested by Codex

- [ ] Kotlin already has a simplified syntax for trailing functional arguments: `a.map { println(it) }`
stands for `a.map({ println(it) })`. We propose a similar syntax for trailing `String` arguments (`AdditionalContext.()-> String<INTERPOLATION_STYLE>` in general), covering both rest-of-line and multiline literals. Trailing `~` followed by a space or a line break opens a literal stretching to the nearest line with an indentation level not exceeding that of the line `{++where ++}`the literal starts. Line breaks can be `\`-escaped. We propose `\{…}`-syntax for JSR 430-like type-based (e.g. `String<SQL>`) safe interpolation and `{~~formated~>formatted~~}` interpolation, while deprecating unsafe raw `$`-interpolation.

## literate.tex:66-66 · E038 · Suggested by Codex

- [ ] Apostrophes can be used without ambiguity for both character literals `'x'` and keyword literals when placed in front of an `{~~alpha-numeric~>alphanumeric~~}` string, e.g. `('usd, 'eur)`, `lang: 'en-US`.

## literate.tex:69-69 · E039 · Suggested by Codex

- [ ] We propose adding the type former `X -> Y` (in addition to extant `(Xs)-> Y`) for functions supporting `{~~functional style~>functional-style~~}` application, e.g. `sin x` for `sin(x)` and `f a b` for `( f(a) )(b)`. To get the best of both worlds, we propose allowing such functions and infix keyword operators to additionally have optional “subscript parameters” written as `log_(10) x`, `{~~that takes~>which take~~}` full advantage of the usual method invocation syntax with both positional and named arguments.

## literate.tex:89-89 · E040 · Suggested by Codex

- [ ] `{~~A combination of above features~>Combining the features above~~}` (together with type providers described elsewhere) enables an ergonomic and type-safe `SQL`{.text}-like integrated query notation:

## literate.tex:97-97 · E041 · Suggested by Codex

- [ ] We `{~~do not only aim at making Kotlin suitable for writing perfectly looking and perfectly readable code snippets, but also for literate programming, the only known technique to produce genuinely maintainable and thoroughly auditable software~>aim to support both polished code examples and literate programming, the only technique we know for producing software that is maintainable and thoroughly auditable~~}`. Literate programming — introduced by Donald Knuth in 1984 — is a practice of working not just on the source code but on a well-written and well-structured expository paper from which the source code can be extracted. The `{~~ultimate result should be the expository paper, which carefully walks through all the subtleties of the source code, explaining the ideas, and documenting the reasoning behind certain decisions. It is, at the same time, both an essay interspersed with code snippets and a source code interleaved by accompanying text~>paper is the finished work. It combines the source code with a detailed account of the ideas and decisions behind it, so it can be read as either an essay or a program~~}`.

## literate.tex:103-103 · E042 · Suggested by Codex

- [ ] In this way, every code line either starts with an `@`, or is an indented line following a code line (with possibly one or more blank lines in between). Let us require the compiler to skim all the lines that do not meet this specification. These other lines can now be used for the accompanying text written “as is” without fencing. We suggest using a flavour of LaTeX-hybrid Markdown (`\usepackage[smartHybrid]{markdown}`{.text}): it has excellent readability while providing all the power of LaTeX, the `{~~golden~>gold~~}` standard for writing technical and scientific papers.

## literate.tex:120-120 · E043 · Suggested by Codex

- [ ] For `{~~envs like~>environments such as~~}` `theorem`{.text} and `table`{.text} that come in both numbered and unnumbered variants, titlecase (e.g. `Figure`{.text}) is used for the numbered and lowercase (e.g. `figure`{.text}) for the unnumbered one.

## literate.tex:134-135 · E044 · Suggested by Codex

- [ ] We have not yet implemented a Literate Kotlin → HTML processor, but we intend to translate
`{~~LaTeX-commands~>LaTeX commands~~}` and environments into HTML tags `<figure parameters="hb"><caption>Sample caption</caption><tikzpicture data="..."/></figure>` that can `{~~be then rendered by any of the respective~>then be rendered by~~}` frameworks like Vue.js, Riot.js, etc. It would not be possible to match TeX in typographical perfection because no web browser engine supports or even plans to support proper hyphenation, microtypography, tabbing, etc. in the foreseeable future. However, HTML has a different strength: the potential for interactivity. `{~~Eventually, we hope to develop a documentation generator that turns Literate Kotlin into interactive online documentation with interactive code snippets,~>We hope to generate online documentation with interactive code examples~~}` similar to the [Kotlin Tour](https://kotlinlang.org/docs/kotlin-tour-hello-world.html).

## literate.tex:139-139 · E045 · Suggested by Codex

- [ ] Jupyter-style notebooks can be seen as an interactive form of literate programming. The expository paper can and should contain runnable code samples to illustrate `{~~usages of the code being explained~>how to use the code~~}` and test cases for each non-trivial function. These should be optimally displayed as runnable, editable, debuggable blocks with rich (visual, animated, interactive) output. That's precisely what the so-called cells in Jypyter-like notebooks are. Since we see such cells as an element of literate programming, we want to provide plain text syntax for them:

## literate.tex:139-139 · E046 · Suggested by Codex

- [ ] Jupyter-style notebooks can be seen as an interactive form of literate programming. The expository paper can and should contain runnable code samples to illustrate usages of the code being explained and test cases for each non-trivial function. These should be optimally displayed as runnable, editable, debuggable blocks with rich (visual, animated, interactive) output. That's precisely what the so-called cells in `{~~Jypyter~>Jupyter~~}`-like notebooks are. Since we see such cells as an element of literate programming, we want to provide plain text syntax for them:

## literate.tex:155-155 · E047 · Suggested by Codex

- [ ] `{~~We have outlined the vision and rationale behind Literate Kotlin, a variant of Kotlin tailored for literate programming, academic, and educational use. By addressing the limitations of Kotlin in its current form, we aim to bridge the gap between the language's inherent strengths and the specific needs of educational and research contexts~>Literate Kotlin adapts Kotlin for literate programming, research and teaching. Its syntax is intended to make examples easy to read in a paper or tutorial~~}`.

## literate.tex:157-157 · E048 · Suggested by Codex

- [ ] This `{~~memo is the first in a series dedicated to Literate Kotlin. The proposals presented here have been deliberately selected to maintain full bi-convertibility with the original Kotlin, and we believe they are sufficient to make it best suited for literate programming and a viable alternative for those who currently rely on pseudocode or other languages for illustrative purposes. We are confident that these efforts will not only benefit the academic community but also contribute to the broader Kotlin ecosystem by promoting a more versatile and expressive language~>is the first memo in a series on Literate Kotlin. We chose these changes to preserve conversion in both directions with ordinary Kotlin. We believe they make Kotlin suitable for literate programming and offer authors an alternative to pseudocode or other languages for illustrations. We expect this work to make Kotlin more versatile for researchers and the wider Kotlin community~~}`.

## academic.tex:11-15 · E049 · Suggested by Codex

- [ ] `{~~Modified~>A modified~~}` form of %href{http://akuklev.github.io/kotlin/kotlin_literate.pdf}{Literate Kotlin}
can be used for computer science papers and in mathematics as a language for constructions and proofs.
These applications require dedicated extensions, `{~~we'll~>which we~~}` outline in this memo.
`{~~High abuse potential makes some of them undesirable for a general-purpose programming~>Some extensions could easily be misused in a general-purpose~~}` language,
so we propose introducing a separate dialect: Academic Kotlin.

## academic.tex:19-25 · E050 · Suggested by Codex

- [ ] In academic `{~~applications, the signatures of functions and polymorphic types get quite convoluted.
For reasonable readability, it is essential to keep them as short as possible.~>work, function and polymorphic type signatures can be hard to read.
We keep them short~~}`
`{~~Significant improvements can be achieved with space-separated lists of variables sharing the same type~>by listing variables of the same type together, separated by spaces,~~}`
```literate-kotlin
def plus(x y : Int) : Int
```
and `{~~name-based default type~>by assigning default types according to naming~~}` conventions:

## academic.tex:29-34 · E051 · Suggested by Codex

- [ ] With this declaration, `{~~all identifiers reading~>identifiers spelled~~}` `m` (and also indexed ones, like `m2`),
and multipart identifiers with the first part `n` or the last part
`count` (e.g. `nUsers` and `pointCount`) are assumed `Int` by default.
[Dependent default type
conventions](http://agda.readthedocs.io/en/v2.7.0/language/generalization-of-declared-variables.html)
facilitate concise polymorphic signatures.

## academic.tex:70-74 · E052 · Suggested by Codex

- [ ] `{~~Note that operators can have parameters,
e.g.~>Operators can have parameters. For
example,~~}` the indexed access operator `arr[i]` is a postfix operator with parameter `( [_])`.
In mathematics, many binary operators, such as tensor and semidirect products,
may have optional parameters represented as subscripts or superscripts.
Parsing techniques developed for `{~~the Agda programming language allow handling such~>Agda can handle these~~}` operators.

## academic.tex:90-95 · E053 · Suggested by Codex

- [ ] We propose `{~~to specify the tightness of operators by annotations extending~>specifying operator tightness with annotations that extend~~}` the `OperatorCategory` interface.
Unlike numbers, operator categories are merely required to form a directed acyclic graph
and do not have to be pairwise comparable, which is a good thing:
non-obvious expressions should not be given arbitrary meanings.
Furthermore, operator categories can specify custom interpretations for chains of operators belonging to that category:
The category `@EqRel` of comparison operators resolves their chains `a < b ≤ c` into conjunctions `(a < b and b ≤ c)`.

## academic.tex:119-122 · E054 · Suggested by Codex

- [ ] Implicit definitions enable declarative programming whenever objectives can be `{~~described by~>expressed as~~}` conditions.
They are ubiquitous in mathematical texts,
so `{~~supporting the widest possible class of them is highly desirable for a language used in academia~>an academic language should support as many of them as possible~~}`.
We propose the following notation:

## academic.tex:146-150 · E055 · Suggested by Codex

- [ ] Academic applications require typeclasses we [introduce elsewhere](http://akuklev.github.io/kotlin_typeclasses.pdf).
We propose modeling type class inheritance and nominal subtyping after the
[Arend](http://arend-lang.github.io/assets/lang-paper.pdf) language.
Type class subtyping should soundly represent hierarchies of algebraic structures,
`{~~which leads to quite intricate cases, which can be illustrated on the rig (semiring, ring without negation) example~>as the example of a rig (a semiring, or ring without negation) illustrates~~}`:

## academic.tex:158-159 · E056 · Suggested by Codex

- [ ] Circularity
: We can define the class of modules over a `{~~given rig, and~>rig and then~~}` define (unital associative) algebras over a given rig as a monoidal object in modules over that ring. Ultimately, we observe that a rig can be seen as an algebra over `ℕ` (ring as an algebra over `ℤ`, abelian group as a module over `ℤ`, etc), which should `{~~be ideally~>ideally be~~}` reflected by subtyping. This issue can be addressed by allowing nominal (bi-)convertibility to be established retroactively:

## academic.tex:175-176 · E057 · Suggested by Codex

- [ ] Academic Kotlin should follow the `{~~mathematic~>mathematical~~}` convention of “putting” invisible ($⋅$)-operators between
consecutive uppercase and mathematical cursive (`U+1D44E`{.text}..`U+1D467`{.text}) letters:

## academic.tex:181-182 · E058 · Suggested by Codex

- [ ] Digits and apostrophes should `{~~be still~>still be~~}` treated as part of the preceding identifier with digits rendered as indices.
Backticks can be used to access multi-letter uppercase identifiers: `` `ABC` ``.

## families.tex:15-16 · E059 · Suggested by Codex

- [ ] Let us use`{++ the++}` `data` keyword without `class` to define records, i.e. data classes with value semantics. All their fields have to be immutable (`{~~hence,~>so the~~}` `val` keyword can be omitted) and have value types.
`{~~As opposed to usual~>Unlike ordinary~~}` data classes, records can be extended, but only by subrecords declared inside their definitions just as in enums. This way we obtain algebraic data types:

## families.tex:52-55 · E060 · Suggested by Codex

- [ ] This way we naturally obtain both the type `Nat` of natural numbers
and its subtype `PosInt` of positive integers. `{~~Presently, we only can~>At present, we can only~~}` define subtypes
of existing types, but not supertypes. `{~~For the definition of integers~>To define integers,~~}` we need to allow
supertype definitions:

## families.tex:60-61 · E061 · Suggested by Codex

- [ ] It says that an `Int` is either a `Nat` or a `NegInt`. `{~~All in all, with only two definitions~>With only two definitions,~~}`
we obtain four `{++types ++}`with proper definitional subtyping relations:

## indexed.tex:14-15 · E062 · Suggested by Codex

- [ ] There is a `{~~fine difference~>subtle distinction~~}` between defining or postulating `p`$_i$ `{~~something “for each i : T” and~>“for each i : T” and doing so~~}` “for all i : T”. In the former case, we have to instantiate `p` for a fixed `i` to obtain an
object, while in the latter case`{-- we have an object--}` `p` itself`{++ is an object++}`. The crucial difference is the availability of diagonalization. If we have `p` we can construct a term `p`$_r$, where `r` is an expression containing `p`.

## indexed.tex:14-15 · E063 · Suggested by Codex

- [ ] There is a fine difference between defining or postulating `p`$_i$ something “for each i : T” and “for all i : T”. In the former case, we have to instantiate `p` for a fixed `i` to obtain an
object, while in the latter case we have an object `p` itself. The crucial difference is the availability of diagonalization. If we have `p`

  `{++,++}` we can construct a term `p`$_r$, where `r` is an expression containing `p`.

## indexed.tex:17-17 · E064 · Suggested by Codex

- [ ] `{~~external quantification (for each/every) and internal quantification (for all)~>The former is external quantification (“for each” or “for every”). The latter is internal quantification (“for all”).~~}`

## indexed.tex:20-20 · E065 · Suggested by Codex

- [ ] `{~~generic definition = parametrically polymorphic definition~>A generic definition is a parametrically polymorphic definition.~~}`

## distributed.tex:15-15 · E066 · Suggested by Codex

- [ ] Having developed an approach to staged objects, we propose to expand the capabilities of coroutines accordingly. We suggest using labeled blocks (`name@ { code }`) in coroutines as runtime-introspectable execution stages. If the job `j` is currently running inside of the labeled block `EstablishingConnection@`, we want `(j.status is EstablishingConnection)` to hold. The hierarchy of nested block labels `{~~autogenerate~>automatically generates~~}` a corresponding interface hierarchy. Stages may also carry additional data:

## distributed.tex:56-56 · E067 · Suggested by Codex

- [ ] Inside coroutines`{++,++}` we want to allow joins of coroutine invocations `anyOf(foo(), bar())` which evaluate to whichever returns first, `foo()` or `bar()`. Let's also introduce block joins:

## distributed.tex:64-64 · E068 · Suggested by Codex

- [ ] Assume a pure function `baz(n : Int)` terminates if applied to 5 and stalls if applied to 8. If `foo()` returns first yielding 8, while `bar()` takes more time but eventually returns 5, the expression `baz(anyOf(foo(), bar()))` ⇝ `baz(8)` would never terminate. `{~~For best termination chances and~>To improve the chances of termination and get the~~}` best performance, pure functions and queries^[see <https://akuklev.github.io/kotlin_declarative.pdf>] `baz()` should expand over joins: `baz(anyOf(foo(), bar()))` ⇝ `anyOf(baz(foo()), baz(bar()))` ⇝ `anyOf(baz(5), baz(8))`, which `{~~is terminating~>terminates~~}`.

## distributed.tex:175-175 · E069 · Suggested by Codex

- [ ] > `{~~Async~>Asynchronous~~}` methods return immediately, passing the respective message. If necessary, their execution can be awaited.

## declarative.tex:11-11 · E070 · Suggested by Codex

- [ ] Declarative programming is an approach striving to enable describing what you want to get rather than how to get it. It facilitates concise, transparent, straight-to-the-point code and is an indispensable tool for tackling inherent complexity. Here, we outline how to introduce declarative programming capabilities into `{~~Literage~>Literate~~}` Kotlin, a language with great support for declarative `DSL`{.text}s including an `SQL`{.text}-like reactive query language. Full-scale implementation of our proposals brings the full power of functional logic programming (roughly “Haskell + Prolog”), while already limited support extends the query language with an accessible form of Datalog.

## declarative.tex:11-11 · E071 · Suggested by Codex

- [ ] Declarative programming is an approach striving to enable describing what you want to get rather than how to get it. It facilitates concise, transparent, straight-to-the-point code and is an indispensable tool for tackling inherent complexity. Here, we outline how to introduce declarative programming capabilities into Literage Kotlin, a language with great support for declarative `DSL`{.text}s including an `SQL`{.text}-like reactive query language. Full-scale implementation of our proposals brings the full power of functional logic programming (roughly “Haskell + Prolog”), while `{~~already~>even~~}` limited support extends the query language with an accessible form of Datalog.

## declarative.tex:15-15 · E072 · Suggested by Codex

- [ ] Implicit definitions enable declarative programming whenever objectives can be `{~~described by~>expressed as~~}` conditions. They are ubiquitous in mathematical texts, so supporting the widest possible class of them is highly desirable for a language used in academia. We propose the following notation:

## declarative.tex:32-32 · E073 · Suggested by Codex

- [ ] The expressivity of conditions, not only in `let` blocks but also in ordinary conditionals and filters, can be greatly improved with `{++a ++}`first-class notion of queries. While functions compute _the_ value for given arguments, queries describe `{~~what's~>what counts as~~}` _a_ value for `{~~given~>those~~}` arguments:

## declarative.tex:55-56 · E074 · Suggested by Codex

- [ ] It is valid because one can brute-force a stream of solutions by successively applying `f` to all possible pairs of integers (0, ±1, ±2,`{~~..~> …~~}`) until the result turns out to be equal to the constant `c`.
[Verse calculus](https://simon.peytonjones.org/assets/pdfs/verse-icfp23.pdf), a novel approach based on introspectable queries, provides a reasonably effective alternative to brute-forcing, which also supports any computationally verifiable conditions instead of `(= c)`, a query `f` instead of a function, any surveyable^[Separable with respect to the same topology as above. Includes enumerable types and Polish spaces like $ℝ$.] data type `T` instead of `Int`.

## declarative.tex:60-60 · E075 · Suggested by Codex

- [ ] Owing to an extensive body of research on Answer Set Programming, Prolog, and Datalog, queries applied to finitary data such as databases and `{~~-~>data ~~}`streams can be made very efficient, but it's not the performance which matters most. The prime purpose of declarative programming is to provide self-evident reference definitions instead of error-prone intricate ones. Reference definitions can be optimized by hand, if necessary, provided they exist in the first place.

## declarative.tex:64-64 · E076 · Suggested by Codex

- [ ] `{~~By leveraging declarative programming, we can substantially improve the expressivity of Kotlin and extend its capabilities to a whole new level~>Declarative programming can make Kotlin considerably more expressive~~}`. These extensions make it a superior choice not only for literate programming and illustrating ideas in teaching and research, but also for a variety of real-world applications where the taming of inherent complexity is urgently needed.

## declarative.tex:66-66 · E077 · Suggested by Codex

- [ ] Indeterminate functions in queries virtually eliminate the need for subqueries and `{~~dramatically reduce the code in size and complexity~>greatly reduce the size and complexity of the code~~}`, making it easier to understand and less error-prone. Functional logic programming provides a tractable approach to dealing with vast combinatorial complexity, e.g. in conflict resolution for interacting software systems and constraint satisfaction.

## lifecycle-safety.tex:113-113 · E078 · Suggested by Codex

- [ ] Both methods are transition methods`{~~, that is~>. In other words,~~}` they `@finish` their respective stages. In the case of `head()`, we encounter a parameterized annotation `@finish<ExpectingBody>`, which means that the method `{~~does not only finish the stage it belongs to, but also~>finishes its current stage and~~}` transitions to the stage `ExpectingBody` after execution, while `body()` finishes the stage it belongs to and transitions to the default (empty and therefore terminal) stage `Finished`. This stage provides no stage-specific members, but `{--the non-stage specific --}`members inherited from `Tag` `{++that are not stage-specific ++}`remain available.

## lifecycle-safety.tex:132-132 · E079 · Suggested by Codex

- [ ] `{~~Finally, it is important to briefly explain how the proposed notation interacts with the preexisting~>The proposed notation also interacts with existing~~}` modifiers. Staged classes can also be declared abstract, open, or sealed, with inheritance working properly. We leave details outside of the scope of the present memo^[Proper state inheritance would require mixins mentioned above, and would greatly profit from abstract type members which should be implemented as a syntactic sugar for type parameters, as described in <https://people.mpi-sws.org/~rossberg/1ml/1ml-extended.pdf>]. However, we wanted to highlight that non-abstract staged classes are allowed to have abstract members if they are implemented in all stages. The stages in their own right are also allowed to have abstract members. Methods and constructors finishing at such stages must provide their implementations using `init<SomeStage> { … }`-blocks shown in more detail in the Heap example in section 2.3 below.

## lifecycle-safety.tex:148-148 · E080 · Suggested by Codex

- [ ] In all of these cases`{++,++}` including the `@unsafe` `{~~one~>case~~}`, the reference being passed has to be effectively unique and is passed as a local object.

## lifecycle-safety.tex:154-154 · E081 · Suggested by Codex

- [ ] `{~~The key feature generalize inner classes to type members, allow~>This feature generalizes inner classes to type members and allows~~}` inner classes, interfaces and objects in any scope. Then

## lifecycle-safety.tex:157-157 · E082 · Suggested by Codex

- [ ] `{~~The starting point of our~>Our~~}` approach `{~~is~>begins with~~}` the observation that Korlin readily provides a mechanism for confining things inside of a particular scope with inner types of anonymous objects:

## lifecycle-safety.tex:157-157 · E083 · Suggested by Codex

- [ ] The starting point of our approach is the observation that `{~~Korlin~>Kotlin~~}` readily provides a mechanism for confining things inside of a particular scope with inner types of anonymous objects:

## lifecycle-safety.tex:166-166 · E084 · Suggested by Codex

- [ ] The field `p` of `x` is not accessible without reflection: it is not a member of `Any` and we `{--also --}`cannot cast `x` to `Foo` as it is an inner type of an unnamed object. With a minor modification, inner classes, interfaces, and objects can be allowed in arbitrary scopes:

## lifecycle-safety.tex:351-351 · E085 · Suggested by Codex

- [ ] **`TODO:`{.text}** `{~~tell what we achieved wrt staged objects and stage-aware references: now we can do bla, bla, and bla~>Summarize what staged objects and stage-aware references allow the programmer to do.~~}`

## lifecycle-safety.tex:365-365 · E086 · Suggested by Codex

- [ ] Global singletons `{~~are visible to each other and initialized when first used, so no dependency injection is required. While this approach is unbeatably concise, it has serious~>see one another and are initialized on first use without dependency injection. This concise approach has three~~}` drawbacks:

## lifecycle-safety.tex:370-370 · E087 · Suggested by Codex

- [ ] `{~~These issues are solved by introducing the application class which initialises necessary singletons in the right order according to their dependencies (which may include simultaneous initialisation) and interconnects them. We believe that the language should provide a specialised syntax to make this approach a drop-in replacement for the naïve one with no syntactic penalty, e.g.~>An application class can initialise and connect the singletons in dependency order, initialising independent ones together. We propose a syntax that makes this approach as concise as the naïve one:~~}`

## lifecycle-safety.tex:409-409 · E088 · Suggested by Codex

- [ ] We also `{~~want to allow declaring a constructor of an application class~>propose allowing an application constructor to serve~~}` as `main()`:

## lifecycles.tex:42-42 · E089 · Suggested by Codex

- [ ]     \item<2-> a mechanism `{++that confines references ++}`to `{--confine references inside --}`the receiving scope

## lifecycles.tex:64-64 · E090 · Suggested by Codex

- [ ] \begin{frame}[fragile]{Example 2`{~~.~>:~~}` Mutual exclusion of conflicting actions using modal methods}

## lifecycles.tex:132-132 · E091 · Suggested by Codex

- [ ] Kotlin already provides a contract called \texttt{CallsInPlace} which `{~~allows declaring that a parameter lambda is invoked~>lets a function declare that it invokes a lambda parameter~~}` in place.

## lifecycles.tex:148-148 · E092 · Suggested by Codex

- [ ] \texttt{CallsInPlace} also provides a function-specific feature: `{~~limiting~>a limit on~~}` invocation multiplicity.

## lifecycles.tex:151-151 · E093 · Suggested by Codex

- [ ] `{~~Being essential for lifecycle-safety checking, it also belongs to the signature:~>This limit matters for lifecycle-safety checking, so it also belongs in the signature.~~}`

## lifecycles.tex:179-179 · E094 · Suggested by Codex

- [ ]     `{~~In fact, inplace arguments can be only~>Inplace arguments can only be~~}`

## lifecycles.tex:225-225 · E095 · Suggested by Codex

- [ ] Here, we acquire a \texttt{PrintWriter}, launch 99 jobs `{~~populating it by~>that write~~}` \texttt{"\$\{i.th\} asynchronous bottle of beer"} `{++to it ++}`after a random delay, and add \texttt{"No more bottles of beer!"} when `{~~they're all done~>all the jobs have finished~~}`.

## lifecycles.tex:342-342 · E096 · Suggested by Codex

- [ ] \texttt{cs} is an erasable compile-time parameter used solely for type checking`{~~ and it can only be used~>. It can only appear~~}` in type annotations, but not in expressions: \texttt{join} cannot invoke \texttt{cs.launch}.

## lifecycles.tex:377-377 · E097 · Suggested by Codex

- [ ] `{~~Type members were first introduced into mainstream programming by Scala, and had a pretty bad~>Scala introduced type members into mainstream programming, and they have had a poor~~}` reputation ever since. In Scala, abstract type members can be used to express both nominal and structural subtyping, as well as bounded parametric polymorphism, but lead to undecidable subtyping and exhibit very tricky behavior. While attractive regarding the economy of concepts, they are quite the opposite regarding the principle of least astonishment.

## lifecycles.tex:388-388 · E098 · Suggested by Codex

- [ ] `{~~It does not only reduce the mental burden, but is also~>This restriction reduces the mental burden and makes the design~~}` more future-proof: As opposed to abstract type members in Scala, parametric polymorphism in Java (and Kotlin) features transitive decidable subtyping assuming material-shape separation.

## common-syntax.tex:7-7 · E099 · Suggested by Codex

- [ ] - treating text and code on `{~~par by making use of~>a par by using~~}` keyword sigils and significant indentation;

## common-syntax.tex:9-9 · E100 · Suggested by Codex

- [ ] - sigils for fresh variables: backslash is the keyword sigil in TeX and Arend, but we propose it as `{++a ++}`freshness sigil to retain the notation `\`$x ↦ f(x)$ for closures, and use hash `#` for keywords.

## common-syntax.tex:11-11 · E101 · Suggested by Grazie

- [ ] Mathematicians love the richness of mathematical notation in Fortress, yet prefer monospaced fonts (albeit with ligatures and `{~~unicode~>Unicode~~}` math characters, greek, etc) classical to programming whenever nested blocks appear. Most mathematicians appreciate some not entirely linear pretty-printing directly in the editor, namely displaying

## common-syntax.tex:11-11 · E102 · Suggested by Codex

- [ ] Mathematicians love the richness of mathematical notation in Fortress, yet prefer monospaced fonts (albeit with ligatures and unicode math characters, `{~~greek~>Greek~~}`, etc) classical to programming whenever nested blocks appear. Most mathematicians appreciate some not entirely linear pretty-printing directly in the editor, namely displaying

## common-syntax.tex:15-16 · E103 · Suggested by Codex

- [ ] | `x~n~` | as | $xₙ$ (Markdown `{~~sub-~>subscript~~}`), |
| `x^n^` | as | $x^n$ (`{~~and~>Markdown~~}` superscript), |

## common-syntax.tex:20-20 · E104 · Suggested by Codex

- [ ] as well as `{~~using italics for~>italicizing~~}` single-letter identifiers and removing `{~~whitespaces between them whenever multiplication is meant~>the spaces between them when they denote multiplication~~}` (`2b x + c` as $2bx + c$). They also tend to appreciate the block structure in Coq and Lean and prefer it to `where`-blocks of Agda, and enjoy extensive use of Agda-esque mixfix operators with extensive use of unicode, while disliking too restrictive whitespace handling.

## common-syntax.tex:20-20 · E105 · Suggested by Grazie

- [ ] as well as using italics for single-letter identifiers and removing whitespaces between them whenever multiplication is meant (`2b x + c` as $2bx + c$). They also tend to appreciate the block structure in Coq and Lean and prefer it to `where`-blocks of Agda, and enjoy extensive use of Agda-esque mixfix operators with extensive use of `{~~unicode~>Unicode~~}`, while disliking too restrictive whitespace handling.

## common-syntax.tex:22-22 · E106 · Suggested by Codex

- [ ] # Treating Text and Code on `{~~par~>a Par~~}`

## common-syntax.tex:24-24 · E107 · Suggested by Codex

- [ ] Utilizing GitHub even for one-man projects has become a major trend in the mathematical community over the past few years. `{~~Sources became public, rising~>Public sources created~~}` an incentive to keep them nice and clean. Amenability to diffing and merging also required reducing clutter. Thus, while most quality articles still rely on (La)TeX for rendering, their sources are increasingly often written using unicode-rich Markdown \[RFC7763\], in particular dialects like Pandoc well suited both for web-based documentation and academic papers utilizing the full strength of TeX. If we want mathematicians to provide formal statements and proofs, those have to be seamlessly embeddable.

## common-syntax.tex:24-24 · E108 · Suggested by Codex

- [ ] Utilizing GitHub even for one-man projects has become a major trend in the mathematical community over the past few years. Sources became public, rising an incentive to keep them nice and clean. Amenability to diffing and merging also required reducing clutter. Thus, while most quality articles still rely on (La)TeX for rendering, their sources are increasingly often written using `{~~unicode~>Unicode~~}`-rich Markdown \[RFC7763\], in particular dialects like Pandoc well suited both for web-based documentation and academic papers utilizing the full strength of TeX. If we want mathematicians to provide formal statements and proofs, those have to be seamlessly embeddable.

## common-syntax.tex:26-26 · E109 · Suggested by Codex

- [ ] In most if not all established programming languages, accompanying text is a second-class citizen in source files; it has to be painstakingly fenced and usually has `{++to ++}`adhere to various rather burdensome limitations. When writing math papers with formalized definitions, statements and proofs and in literate programming things are turned upside down: one writes a text with code snippets comprising a valid source of program or a library when extracted, i.e. the code is second-class.

## common-syntax.tex:94-94 · E110 · Suggested by Codex

- [ ] `{~~Off-side rule (also known as significant indentation) used as~>The off-side rule (also known as significant indentation), as used~~}` in Python, Haskell, Scala 3 and many other languages`{~~ allows structuring code blocks~>, allows code blocks to be structured~~}` with minimal visual clutter. It is often overlooked that `{++the ++}`off-side rule also allows embedding multiline literals and foreign code without any fencing. We propose to use a variant of `{~~off-side rule that (1) explicitly allows such possibility~>the off-side rule that (1) explicitly allows such embedding~~}`, (2) prohibits visually misguiding use cases, and (3) does not prevent fancy alignment in multiline formulas, etc.

## common-syntax.tex:100-101 · E111 · Suggested by Codex

- [ ] - A block can contain nested blocks. `{~~Nested block is a sequence of lines with~>A nested block is a sequence of lines with an~~}` indentation base strictly longer than that of the parent block, such that the lines immediately above and below the nested block have an equal and shorter indentation base (nested blocks are thus visually well-enclosed).\
  Empty lines above a block belong to `{~~the block, empty lines below don't~>it. Empty lines below it do not~~}`.

## common-syntax.tex:118-119 · E112 · Suggested by Codex

- [ ] - When the tokenizer encounters a nested block, it should strip its content of its indentation base and box it as a single token: a "block literal". Further processing of the "block literal" should be performed in the parsing phase, when the parser gets to know what kind of entity is expected there (a normal code block, or a multi-line literal/foreign code block) and passes the "block literal" to `{~~subordinate handler accordingly~>the appropriate subordinate handler~~}`.\
  In the case of multiline literal, inner indents of the nested block are the concern of the respective handler, but nested blocks containing Level II-compliant code have to keep their inner blocks well-enclosed.

## common-syntax.tex:136-136 · E113 · Suggested by Codex

- [ ] - Proportional (non-monospaced) fonts make fancy alignment and Haskell-style indentation with whitespaces impossible. However, IDEs and typesetting software can implement `{++the ++}`elastic tabstop algorithm to enable complex (in particular, Haskell-style) indentation and fancy alignment with tabs only.

## common-syntax.tex:140-140 · E114 · Suggested by Codex

- [ ] `{~~Lexical~>The lexical~~}` structure of a language defines how to split a stream of characters into a stream of tokens to be parsed. Tokenization can be seen as a part of the parsing process, yet it has to be isolated for languages that support user-defined operators and notations, i.e. extend and override their parsing rules on the fly. Our approach can be largely described as "Agda with better (Fortress-inspired) whitespace handling and fancy literals".

## common-syntax.tex:148-148 · E115 · Suggested by Grazie

- [ ] - With the same exceptions, the stream of characters is split into tokens by whitespaces (one or more characters with `{~~unicode~>Unicode~~}` property `WSpace=Y`) and token boundaries (see below).

## common-syntax.tex:150-150 · E116 · Suggested by Codex

- [ ] - There is a list of suffix characters: all brackets except '`(`', `!:;,.•`, etc. If such character follows a closing bracket or an alphanumeric character, a token boundary is introduced immediately before this character, and the token is tagged *suffix*, unless the character is irrelevantly suffix (`;,.•`). This rule makes the correct `{~~tokenizaion~>tokenization~~}` of `m, n!` possible.

## common-syntax.tex:177-181 · E117 · Suggested by Codex

- [ ] A common syntax framework should strive for maximal flexibility, so we'll take guidance from Agda. Like many languages, besides closed identifiers, Agda supports user-defined prefix (`-n`), postfix (`n!`) and infix (`n + m`) operators with flexible precedence relations (arbitrary DAGs). The `{~~novelity~>novelty~~}` of Agda is to allow them to have inner argument "places": one can define the floor function `⌊_⌋`, the "prefix" operator `if_then_else_`, the "postfix" sequence subscripting operator: `__⌊__⌋` and the infix typing relation `_⊢_:_`. This approach can still be extended by allowing "infix" operators to have distinct left and right precedence, and by allowing user-specified composition schemes for same-precedence infix operator chain like $(a ⩽ b < c) ⇝ ((a ⩽ b) \text{ ‹and› } (b < c))$. This approach easily manages even the notoriously complex METAFONT-like notation for curves:\
`a -- b` --- Defines a line\
`a -- b -- c --@` --- Defines a triangle\
`a ~~ b ~~ c ~~@` --- Defines a circle through a, b and c\
With this extensions and inherent support for multiline, end-of-line and inline literals, the Agdaesque approach to parsing (see "Parsing Mixfix Operators" by Nils Anders Danielsson and Ulf Norell) seems to cover the needs of most sophisticated linear mathematical notations and all computer-processed languages known to the authors, even the most obscure ones[^2].

## common-syntax.tex:183-183 · E118 · Suggested by Codex

- [ ] `{~~Note that such~>Such a~~}` flexible approach to syntax means that an expression can `{~~be often~>often be~~}` parsed ambiguously despite operators having specified precedences. In order to deal with ambiguity, the operators are defined together with their signatures: this is a desirable effect allowing operator overloading. `{~~All possible interpretations of the expression undergo a typechecking attempt, and only those that do survive~>The typechecker tries every interpretation and retains those that typecheck~~}`. If there are still multiple nonequivalent interpretations, parsing fails `{~~providing the user with information about ambiguities which the user has to eliminate~>and reports the ambiguities the user must resolve~~}`. It is still possible to have a dynamically typed language`{++,++}` though: a dynamically typed language is essentially just a single-typed language, one where all terms have the same type.

## common-syntax.tex:185-185 · E119 · Suggested by Codex

- [ ] `{~~In order to~>To~~}` make notations predictable, composable and extendible, we need to `{~~fix~>establish~~}` some `{~~standard~>standards~~}` and naming conventions.

## common-syntax.tex:187-187 · E120 · Suggested by Codex

- [ ] - `{~~Context~>The context~~}` of a scope is the list of defined operators together with their signatures and their precedence graph.

## common-syntax.tex:189-189 · E121 · Suggested by Codex

- [ ] - Every context contains the operator `(_)` (standalone parentheses) acting `{~~like~>as the~~}` identity. Note that the opening parenthesis is not a suffix token, so `foo(_)` and `foo (_)` do not have to be equivalent. Many existing languages and common mathematical notation already make this distinction: standalone parentheses are used for grouping while "postfix parentheses" are used for evaluation-at-a-point.

## common-syntax.tex:191-191 · E122 · Suggested by Codex

- [ ] - The `{~~most simple kind of operators are nullary closed operators, they are~>simplest operators are nullary closed operators,~~}` also called simple identifiers. A `{~~space separated sequence of identifiers is called~>space-separated sequence of identifiers is called an~~}` application chain and gathers to the left. If f, x and y are simple identifiers, `f x y ≡ (f x) y`.

## common-syntax.tex:193-193 · E123 · Suggested by Codex

- [ ]   Note that operators may bind `{~~tighter than application, in particular~>more tightly than application. In particular,~~}` the (right-gathering) logarithm `log log n ≡ log (log n)` can be defined.

## common-syntax.tex:195-195 · E124 · Suggested by Codex

- [ ] - Naming conventions should provide visual distinctions between such cases and simple identifiers. We propose using `a ‹max› b` for word-like binary infix operators, `n --is-even` for word-like unary postfix operators and `#if b #then a #else b` for all other word-like operators. `{~~(Should be rendered boldface without the hash sigil)~>These should be rendered in boldface without the hash sigil~~}`.

## common-syntax.tex:197-197 · E125 · Suggested by Codex

- [ ] - The underscore is a special "placeholder" character, which can be used to turn `{~~every operator into identifier, allowing to write any expression as~>any operator into an identifier, so any expression can be written as an~~}` application chain (S-expression): `if(n --is-even?) a + b else 0 ≡ (if(_)_else_\ (_--is-even n)\ (_+_ a b) 0)`. Consider our endeavour to be a pursuit for M-expressions that were never really defined in LISP.

## common-syntax.tex:199-199 · E126 · Suggested by Codex

- [ ] - The comma operator `_,_` should `{~~be work as follows:~>work as follows.~~}` Whenever the type of the resulting expression can be inferred and is an inductive type with `{++a ++}`single constructor of $n$ arguments, `a₁, a₁, …, aₙ` should be interpreted as `{++an ++}`application of the constructor without naming it. If the list of comma-separated values is longer than $n$, right associativity is applied. In particular, if the resulting type is $A × B × C × D$, the expression `a, b, c, d` is parsed as `(MkPair (MkPair (MkPair a b)\ c)\ d)`. Empty parentheses `()` should work analogously for types with a single nullary constructor.

## common-syntax.tex:201-201 · E127 · Suggested by Codex

- [ ] - We propose the following solution to the currying syntax problem: whenever simple identifiers denoting non-nullary constructors and functions are defined, the annotation `def` should additionally define a closed operator for the maximally tupled form`{-- should be introduced--}`: the definition

## common-syntax.tex:207-207 · E128 · Suggested by Codex

- [ ]   should define both `f : A → B →⋯ C → D` and `f(_) : A × B × ⋯ C → R` (note the absence of whitespace between `{~~name and~>the name and the~~}` opening parenthesis). In particular`{++,++}` the pair constructor can be written either as `(MkPair x y)` or as `MkPair(x, y)`. The price to pay is that $f(x)$ and $f (x)$ are in general (i.e. whenever $f$ is a function of at least two arguments) not the same.

## common-syntax.tex:209-209 · E129 · Suggested by Codex

- [ ] - Likewise, whenever a word-like binary infix operator is defined, a parallel curried function should be defined. Consider the usage of `n ‹mod› n` for the equality-modulo-function `{~~relaton~>relation~~}` `5 =(mod 4)= 1`.

## common-syntax.tex:211-211 · E130 · Suggested by Codex

- [ ] - `{~~Operator~>An operator~~}` signature can provide additional constants (not only identifiers but also arbitrary operators) for the context of its operands facilitating DSLs (domain-specific languages) for building complex hierarchical object structures in a semi-declarative way, e.g.

## common-syntax.tex:238-238 · E131 · Suggested by Codex

- [ ]   The closure operator extends context of its operand by a new symbol, the underscore, it has no definition yet, just a signature. To evaluate the staged expression one would need to perform an operation on the staged expression, namely the substitution. Generalized operations can be used for metaprogramming (aka syntactic sugar): by introducing some operators and metaoperators into their scope, they can extend the ambient language with control structures, e.g. loops or async/await-notation for any suitable monad (depending on monad it can be try/catch, stage/evaluate, reify/interpret, box/unbox and lots more). In contrast to usual operators, generalized operators are also allowed `{++to ++}`limit the context of their arguments and to shadow the meaning of application (the only requirement being that composition still forms a category). It is a special case of accepting an expression of a syntactically compatible, yet a different language: the expressions may be given a completely fresh scope, a completely different typing discipline (within `{~~possibilities of~>the limits of the~~}` ambient typechecker) and implementation of application/composition. This allows `{~~to embed really special DSL such as language~>us to embed specialized languages~~}` for FGPA programming (cf. VHDL), specialized quantum computations, production line definition language, a lightweight language for euclidean geometry, etc. Note that in this case, expression literals must support interpolation, so that `{~~value~>values~~}` from the outside world can be injected and/or used to generate code.

## common-syntax.tex:238-238 · E132 · Suggested by Codex

- [ ]   The closure operator extends context of its operand by a new symbol, the underscore, it has no definition yet, just a signature. To evaluate the staged expression one would need to perform an operation on the staged expression, namely the substitution. Generalized operations can be used for metaprogramming (aka syntactic sugar): by introducing some operators and metaoperators into their scope, they can extend the ambient language with control structures, e.g. loops or async/await-notation for any suitable monad (depending on monad it can be try/catch, stage/evaluate, reify/interpret, box/unbox and lots more). In contrast to usual operators, generalized operators are also allowed limit the context of their arguments and to shadow the meaning of application (the only requirement being that composition still forms a category). It is a special case of accepting an expression of a syntactically compatible, yet a different language: the expressions may be given a completely fresh scope, a completely different typing discipline (within possibilities of ambient typechecker) and implementation of application/composition. This allows to embed really special DSL such as language for `{~~FGPA~>FPGA~~}` programming (cf. VHDL), specialized quantum computations, production line definition language, a lightweight language for euclidean geometry, etc. Note that in this case, expression literals must support interpolation, so that value from the outside world can be injected and/or used to generate code.

## common-syntax.tex:238-238 · E133 · Suggested by Grazie

- [ ]   The closure operator extends context of its operand by a new symbol, the underscore, it has no definition yet, just a signature. To evaluate the staged expression one would need to perform an operation on the staged expression, namely the substitution. Generalized operations can be used for metaprogramming (aka syntactic sugar): by introducing some operators and metaoperators into their scope, they can extend the ambient language with control structures, e.g. loops or async/await-notation for any suitable monad (depending on monad it can be try/catch, stage/evaluate, reify/interpret, box/unbox and lots more). In contrast to usual operators, generalized operators are also allowed limit the context of their arguments and to shadow the meaning of application (the only requirement being that composition still forms a category). It is a special case of accepting an expression of a syntactically compatible, yet a different language: the expressions may be given a completely fresh scope, a completely different typing discipline (within possibilities of ambient typechecker) and implementation of application/composition. This allows to embed really special DSL such as language for FGPA programming (cf. VHDL), specialized quantum computations, production line definition language, a lightweight language for `{~~euclidean~>Euclidean~~}` geometry, etc. Note that in this case, expression literals must support interpolation, so that value from the outside world can be injected and/or used to generate code.

## common-syntax.tex:244-244 · E134 · Suggested by Codex

- [ ]   Some literals can `{~~be also made into~>also serve as~~}` patterns. To distinguish between interpolation and named holes, a fresh-local-variable-declaration sigil `\` has to be used. In patterns, the formatter goes on the right analogously to type annotations.

## common-syntax.tex:257-257 · E135 · Suggested by Codex

- [ ]   `{~~Freshness~>The freshness~~}` sigil should be rendered as `{~~underlining~>an underline~~}` by typesetting software: `\a ≡ a̲`.

## common-syntax.tex:259-259 · E136 · Suggested by Codex

- [ ]   `{~~A special type of patterns are the~>One special class of patterns consists of~~}` tupple patterns (aka argument lists). They can be untyped, typed or mixed. Untyped ones are written as whitespace separated placeholders surrounded by parentheses: `(n̲ m̲ k̲)`; typed ones as comma separated lists of interfix colon separated variable-type pairs: `(n̲ : ℕ, m̲ : ℕ, k̲ : ℤ)`; mixed ones group consequent variables of the same type and consequent untyped variables into whitespace-separated blocks, which are themselves comma separated: `(n̲ m̲ : ℕ, k̲)`. Types of the untyped variables are assumed to be derivable from the context or known by convention (in a `Variables`-block one may proclaim identifiers matching a certain pattern to have a certain type till the end of the scope). Unknown types themselves may also be matched. Fresh variables become a part of the context after a comma and may be used in typing annotations of the following variables: `(n̲ : ℕ, e̲l̲ : T̲, l̲i̲s̲t̲ : SizedList{T, n})`.

## common-syntax.tex:259-259 · E137 · Suggested by Codex

- [ ]   A special type of patterns are the `{~~tupple~>tuple~~}` patterns (aka argument lists). They can be untyped, typed or mixed. Untyped ones are written as whitespace separated placeholders surrounded by parentheses: `(n̲ m̲ k̲)`; typed ones as comma separated lists of interfix colon separated variable-type pairs: `(n̲ : ℕ, m̲ : ℕ, k̲ : ℤ)`; mixed ones group consequent variables of the same type and consequent untyped variables into whitespace-separated blocks, which are themselves comma separated: `(n̲ m̲ : ℕ, k̲)`. Types of the untyped variables are assumed to be derivable from the context or known by convention (in a `Variables`-block one may proclaim identifiers matching a certain pattern to have a certain type till the end of the scope). Unknown types themselves may also be matched. Fresh variables become a part of the context after a comma and may be used in typing annotations of the following variables: `(n̲ : ℕ, e̲l̲ : T̲, l̲i̲s̲t̲ : SizedList{T, n})`.

## common-syntax.tex:275-275 · E138 · Suggested by Codex

- [ ]   Note`{--,--}` that binders automatically respect alpha-conversions, i.e. simultaneous renamings of variables in the pattern where they were introduced and in all scopes `{++where ++}`they are used. In particular, names of local variables cannot be exported or otherwise nominally used.

## common-syntax.tex:277-277 · E139 · Suggested by Codex

- [ ] - For special mathematical notations`{~~ arglist~>, the argument list~~}` can `{--be --}`contain a single variable of known type, in which case it is known as `ArgName{T}`. It enables the differential `∂₍x̲₎ expr` and the integral notation `∫₍[R]₎ expr 𝒅(x̲)`.[^3] A form of Summation Notation `∑₍[n̲ < m̲ < 5]₎ expr` requires an additional pattern type: constraint-based implicit parameter list. It's a boolean expression containing one or more fresh variables, `{~~types of which~>whose types~~}` are known in advance.

## common-syntax.tex:277-277 · E140 · Suggested by Codex

- [ ] - For special mathematical notations arglist can be contain a single variable of known type, in which case it is known as `ArgName{T}`. It enables the differential `∂₍x̲₎ expr` and the integral notation `∫₍[R]₎ expr 𝒅(x̲)`.[^3] A form of Summation Notation `∑₍[n̲ < m̲ < 5]₎ expr` requires an additional pattern type: constraint-based implicit parameter list. It's a `{~~boolean~>Boolean~~}` expression containing one or more fresh variables, types of which are known in advance.

## common-syntax.tex:279-279 · E141 · Suggested by Codex

- [ ] - The dot operator (a non-postfix token, i.e. either `Math.sin` or `Math .sin`) is a scoped namespace export operator. `{~~It means~>This means that the~~}` expression `Math.(expr)` is executed in a context extended by `{++the ++}`namespace `Math`. If expr is a simply named operator, parentheses can be omitted. For infix operators`{++,++}` there is a special notation `a ‹Math.min› b ≡ Math.(a ‹min› b)` which can be used for generic infix operators in the form `‹Math._∘_›`. `{~~In the case, the namespace was already~>If the namespace has already been~~}` imported in the local scope, `Math.` can be used as `{++a ++}`prefix with textual prefix and closed operators for disambiguation (without exporting anything into the scopes of their arguments). TODO: Records, anon projections, dynamic typing, type providers, inline records.

## common-syntax.tex:281-281 · E142 · Suggested by Codex

- [ ] - Standalone square brackets are used to supply optional arguments to operators. There are four different reasons why an argument might be optional: - It can be uniquely inferred from the context by signature unification (type parameters are a major example). - It has a default value (either explicit or to be synthesized by a specified tactic). - It has to be inferred by type class resolution and/or defaults resolution. - `{~~It's~>Its~~}` instantiation can be postponed (instead of l : `List{T}` one can use `l : List`, and `l.T` afterwards).

## common-syntax.tex:283-283 · E143 · Suggested by Codex

- [ ]   Optional arguments can have either `{~~eager or~>an eager or a~~}` weak `{~~insertment~>insertion~~}` strategy.

## common-syntax.tex:289-289 · E144 · Suggested by Codex

- [ ] We propose an alternate syntax for `{++the ++}`Arend language[^4] based on our design. The proposed syntax is `{~~indeed just restatement of~>a restatement of the~~}` existing syntax with our notational approaches. To give an example, Arend' native

## common-syntax.tex:289-289 · E145 · Suggested by Codex

- [ ] We propose an alternate syntax for Arend language[^4] based on our design. The proposed syntax is indeed just restatement of existing syntax with our notational approaches. To give an example, `{~~Arend'~>Arend’s~~}` native

## common-syntax.tex:322-322 · E146 · Suggested by Codex

- [ ] without indentation if the first line of the above listing happens to be the first line of the file `{~~and thus the whole file the content of the given~>so that the whole file is the body of the~~}` module. The `where` blocks for local definitions, `open` and `import` remain untouched modulo using hash instead of backslash for keywords. The syntax for parameters also remains untouched modulo freshness sigils for fresh variables and autocurrying. There is no need for the explicit `\lam` keyword because of the notation `\`$x ↦ f(x)$. To illustrate, let's just repeat a section of the Arend documentation with our alternate syntax:

## common-syntax.tex:397-397 · E147 · Suggested by Codex

- [ ] Note`{~~ however, that due to~>, however, that due to the~~}` availability of induction-induction, induction-recursion and interval type, `{~~large fraction of (maybe~>a large fraction of (perhaps~~}` even all) indexed inductive type families can be represented, so they might be added as a form of syntactic sugar later.

## common-syntax.tex:399-399 · E148 · Suggested by Codex

- [ ] `{~~The novelity of Arend are~>Arend’s novelty lies in its~~}` conditions for constructors which allow definitions of higher inductive types. Conditions are introduced by `with` keyword with `{++an ++}`optional argument listing the parameters of the constructor which are to be pattern matched:

## common-syntax.tex:425-425 · E149 · Suggested by Codex

- [ ] We propose to use the keyword `Structure` for both records and classes, the difference being that classes have a field marked by `{~~annotaton~>annotation~~}` `@on`, the so called classifying field. Some of the fields may be annotated by `@property` meaning they are never actually evaluated. Both structures and families support the `@Truncated`.

## common-syntax.tex:425-425 · E150 · Suggested by Codex

- [ ] We propose to use the keyword `Structure` for both records and classes, the difference being that classes have a field marked by annotaton `@on`, the `{~~so called~>so-called~~}` classifying field. Some of the fields may be annotated by `@property` meaning they are never actually evaluated. Both structures and families support the `@Truncated`.

## common-syntax.tex:427-427 · E151 · Suggested by Codex

- [ ] `{~~For instance definitions we propose to use the name of the class~>In an instance definition, we propose using the class name~~}` as the keyword:

## common-syntax.tex:437-437 · E152 · Suggested by Codex

- [ ] `{~~Syntax~>The syntax~~}` for coersions, level enforcement and `{~~syntax for expressions remain the same~>expressions remains the same,~~}` mutatis mutandis.

## common-syntax.tex:437-437 · E153 · Suggested by Codex

- [ ] Syntax for `{~~coersions~>coercions~~}`, level enforcement and syntax for expressions remain the same mutatis mutandis.

## common-syntax.tex:439-439 · E154 · Suggested by Codex

- [ ] We propose `{++a ++}`new definitional keyword `Property` for classes with no evaluatable fields (except for classifying field) and exactly one property field which has to have the same name as the property being defined, e.g.

## common-syntax.tex:446-446 · E155 · Suggested by Codex

- [ ] Properties automatically come with definitional `{~~coersions~>coercions~~}` to the base type and, conditionally, from the base type (given, the proof of the property can be derived for the variable in question from the context).

## common-syntax.tex:458-458 · E156 · Suggested by Codex

- [ ] [^3]: Unicode `{~~subscripts~>subscript~~}` parentheses can enclose any argument hole of an operator. They should not be visibly rendered by typesetting software, but delimit parts to be rendered as subscripts. Like the normal-size opening parenthesis, `{~~subscript one~>the subscript opening parenthesis~~}` is not a suffix operator.

## deps.tex:11-11 · E157 · Suggested by Codex

- [ ] `{~~External services and components can be framed global singletons like this:~>Global singletons can represent external services and components.~~}`

## deps.tex:17-19 · E158 · Suggested by Codex

- [ ] Global singletons are visible to one another and created on demand when first used, so no
dependency injection is necessary. `{~~With this approach we have no boilerplate code whatsoever,
but it has many~>This approach eliminates boilerplate,
but it has several~~}` drawbacks:

## deps.tex:21-21 · E159 · Suggested by Codex

- [ ] - it is not possible to read configuration from files and/or `{~~command line~>command-line~~}` arguments,

## deps.tex:25-29 · E160 · Suggested by Codex

- [ ] These issues are solved by introducing the application class which initialises `{++the ++}`necessary singletons
in the right order according to their dependencies (which may include parallel initialisation
for independent ones) and interconnects them. We believe that the language should provide
a specialised syntax to make this approach a drop-in replacement for the naïve one with no
syntactic penalty. We propose the following one:

## deps.tex:84-84 · E161 · Suggested by Codex

- [ ] `{~~// Inspired by~>The syntax draws on~~}` Resource::Silo by <https://github.com/dallaylaen>

## confinement.tex:95-95 · E162 · Suggested by Codex

- [ ] ## Path-dependent and path-`{~~polymoprhic~>polymorphic~~}` functions

## confinement.tex:103-105 · E163 · Suggested by Codex

- [ ] To deal with inner deferred types `cs.Deferred<T>`, the host coroutine scope `cs` must be `{~~required~>specified~~}`
either as an additional argument or as a compile-time parameter. We propose the following
notation:

## confinement.tex:145-146 · E164 · Suggested by Codex

- [ ] We make `clear()` and `iterate()` borrow their host object to rule out clearing while iterating.
Borrowing methods are statically checked overhead-free `{~~analogs of Java~>counterparts of Java’s~~}` synchronized methods.

## confinement.tex:289-293 · E165 · Suggested by Codex

- [ ] Both methods are transition methods`{~~, that is~>. In other words,~~}` they `finish` their respective stages. In the case
of `head()`, we encounter a parameterized annotation `finish<AwaitsBody>`, which means that
the method `{~~does not only finish the stage it belongs to, but also~>finishes its current stage and~~}` substitutes `{--it by --}`the stage
`AwaitsBody` `{++for it ++}`after execution, while `body()` `{~~simply finishes the stage it belongs to~>finishes its current stage,~~}` leaving the bare
`Html` object `{~~which only provides non-stage specific~>with only those~~}` members inherited from `Tag`

  `{++ that are not stage-specific++}`.

## confinement.tex:309-313 · E166 · Suggested by Codex

- [ ] Parametrized `finish<NextStage>` modifier can `{~~be also~>also be~~}` used for arguments and contexts, requiring
the function to transition its argument to the specified stage. A special form `finish<*>` allows
the function to finish the object, perform any stage transitions, or just leave it as it is. After
calling a `finish<NextStage>`-function, the primary reference should be smart-cast to `NextStage`,
and in case of `finish<*>` manual casts are required.

## confinement.tex:369-371 · E167 · Suggested by Codex

- [ ] The behavior of principal and non-principal references to `Var`s precisely replicates that of
mutable and read-only references in Rust. With a `{~~bit~>little~~}` more `{~~hustle~>effort~~}`, we can extend our heap to
allow reference-valued variables, which can contain references to the variables inside this heap:

## objects-nominal.tex:92-94 · E168 · Suggested by Codex

- [ ] Kotlin `{~~already provides a contract called~>provides the contract~~}` `CallsInPlace` which `{~~allows declaring that a parameter
lambda is invoked~>lets a function declare that it
invokes a lambda parameter~~}` in place. To enforce confinement, we have to generalize this contract to
arbitrary types. We propose using `inner` modifier in argument types for inplace arguments:

## objects-nominal.tex:110-114 · E169 · Suggested by Codex

- [ ] Just like the structural jumps (`return`, `break`, `continue`, and their qualified forms), inplace
arguments cannot be stored (`someVar = action`) or captured, except by function literals that are
themselves used as inplace arguments. `{~~In fact, inplace arguments can be used~>We can use inplace arguments~~}` only for method
invocations (like `it.println()`, or `action()`) or `{~~passed on as inplace arguments. We rule~>pass them on as inplace arguments. This rules~~}` out
the assignment `rogueWriter = it` as `{~~desired, but unfortunately, we also rule~>intended, but also rules~~}` out concurrency:

## objects-nominal.tex:131-133 · E170 · Suggested by Codex

- [ ] We attempt to invoke `it.println(…)` inside a function literal that outlives the invocation of the
`launch` function we pass it to. The `{~~invocation~>call to~~}` `it.println(…)` is `{~~still safe because it does not
outlive~>safe because the literal stays within~~}` the enclosing `coroutineScope`. `{~~But how can we make the compiler see this fact~>How can the compiler check this~~}`?

## objects-nominal.tex:135-139 · E171 · Suggested by Codex

- [ ] `{~~This form of confinement can be expressed using member classes and interfaces. Kotlin features
their half-hearted form, the inner classes~>Member classes and interfaces can express this confinement. Kotlin’s inner classes provide
partial support~~}`. Their constructors `val x = obj.Foo(…)` are members
of the host object, but the classes themselves are not `x : obj.Foo`, but rather `x : HostType.Foo`.
If we correct this and limit type inference and smart casts to reachable types, expressions of
the type `obj.Foo` can never appear outside of the scope where `obj` is available.

## objects-nominal.tex:141-146 · E172 · Suggested by Codex

- [ ] Now`{++,++}` if `obj` is an inplace argument, it is impossible to expose an object `x : obj.Foo` beyond
that scope without upcasting to an external base type such as `Any`. This way, `obj.Foo`-specific
members that are not exposed via overridden external base type members are unreachable beyond
that scope. Thus, we can safely allow such members to store or capture the inplace arguments
of any parent scope. Crucially, objects capturing inplace arguments can be safely stored inside
properties and containers such as `List<obj.Foo>`: typability guarantees confinement.

## objects-nominal.tex:150-150 · E173 · Suggested by Codex

- [ ] Now let us refine the definition of`{-- the--}` `CoroutineScope` taking advantage of member interfaces:

## objects-nominal.tex:185-187 · E174 · Suggested by Codex

- [ ] Here, `cs` is an erasable compile-time parameter used solely for type checking`{~~ and it can only be
used~>. It can only
appear~~}` in type annotations,^[Which can be seen as `zero` runtime multiplicity, complementing `once?`, `once`, `once+`, and ordinary arguments.] but not in expressions: `join` cannot invoke `cs.launch`. To make it
accessible inside the function, `reified` modifier can be used:

## objects-nominal.tex:203-207 · E175 · Suggested by Codex

- [ ] `{~~Type members were first introduced into mainstream programming by Scala, and had a pretty
bad ~>Scala introduced type members into mainstream programming, and they have had a poor
~~}`reputation ever since. In Scala, abstract type members can be used to express both nominal
and structural subtyping, as well as bounded parametric polymorphism, but lead to undecidable
subtyping and exhibit very tricky behavior. While attractive regarding the economy of concepts,
they are quite the opposite regarding the principle of least astonishment.

## objects-nominal.tex:209-214 · E176 · Suggested by Codex

- [ ] Unlike Scala, we only propose to introduce nominal type members^[as introduced in <https://dl.acm.org/doi/pdf/10.1145/3371134>, 3.4.3] (classes and interfaces),
which behave in a fairly predictable way and coexist with type parameters (like in `List<T>`)
rather than replacing them. `{~~It does not only reduce the mental burden, but is also more
~>This restriction reduces the mental burden and makes the
design more ~~}`future-proof: As opposed to abstract type members in Scala, parametric polymorphism in
Java (and Kotlin) features transitive decidable subtyping, and does so even in the presence of
typeclass bounds, higher kinds, and dependent types, assuming material-shape separation.^[<https://www.cs.cornell.edu/~blg59/resources/doc/effing-bound-polymorphism.pdf>]

## objects-nominal.tex:538-538 · E177 · Suggested by Codex

- [ ] Join blocks can `{~~be also~>also be~~}` used to define methods in multi-modal objects, e.g.
