# Wording suggestions

Each unchecked passage is pending the author’s approval. Read the proposed changes together within each passage.

[CriticMarkup](https://fletcher.github.io/MultiMarkdown-6/syntax/critic.html) · [Coverage and applied spelling corrections](verification/prose-review.md)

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
