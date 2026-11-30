# The 301 withdrawn edits

The first service checklist grouped 134 changes into 52 checkboxes and represented 47 of the 301 withdrawn edits. The current checklist also covers the other 254. Every entry below links to its current approval checkbox and preserves the exact previous replacement. [Current wording checklist](../WORDING_SUGGESTIONS.md) · [Original edit ledger](prose-edits.json)

| How the withdrawn edit related to the original 52 service entries | Edits |
| --- | ---: |
| Same replacement at the same location | 37 |
| Same deletion, with one adjacent space also removed in the checklist | 8 |
| Replacement phrase appears inside a larger rewrite | 2 |
| A different change was proposed within the same passage | 12 |
| The edited passage has no checklist entry | 242 |
| **Total** | **301** |

Of the 12 different changes within reviewed passages, five overlap the previously edited words and seven address other words in the same passage. One DeepL Write checkbox in *Literate Kotlin* contains four earlier edits. A *Startup* checkbox changes “happens” to “occurs”. The earlier edit made a claim about initialization order. [Four edits in W012](#r049) · [Startup, R022](#r022)

## Where the old changes came from

| Origin of the earlier edit | All withdrawn | In the original 52 entries | Added in the editorial review |
| --- | ---: | ---: | ---: |
| Editorial wording supplied by Codex | 206 | 3 | 203 |
| Fragments selected from DeepL Write responses | 61 | 41 | 20 |
| Wording supplied by Codex after a DeepL Write response | 2 | 0 | 2 |
| Changes prompted by a Grazie finding at the edited location | 31 | 3 | 28 |
| Capitalization extended by Codex to another occurrence | 1 | 0 | 1 |
| **Total** | **301** | **47** | **254** |

The 28 later-added changes with a Grazie finding at the edited location comprise 14 spelling findings and 14 grammar findings. Some inspections explicitly supplied a replacement. Others flagged a word, and Codex chose how to rewrite it. One further edit extended “Unicode” to an occurrence beyond the three flagged by Grazie. Each earlier DeepL Write fragment was checked against the saved response and the first pass’s source offsets.

## Find a manuscript

The counts link to the first edit in each group. An R-number identifies one withdrawn edit. E-numbers and W-numbers link to the current approval choices. Locations refer to the current UTF-8 manuscripts and use one-based character columns.

| Manuscript | Added in the editorial review | In the original service entries |
| --- | ---: | ---: |
| [purity.tex](../purity.tex) | [8](#r001) | 0 |
| [objects.tex](../objects.tex) | [9](#r009) | [3](#r016) |
| [startup.tex](../startup.tex) | [3](#r021) | 0 |
| [meta.tex](../meta.tex) | [6](#r024) | [1](#r027) |
| [verse.tex](../verse.tex) | [3](#r031) | 0 |
| [typeclasses.tex](../typeclasses.tex) | [10](#r034) | [3](#r040) |
| [literate.tex](../literate.tex) | [22](#r047) | [8](#r049) |
| [academic.tex](../academic.tex) | [17](#r077) | 0 |
| [families.tex](../families.tex) | [7](#r094) | [2](#r097) |
| [indexed.tex](../indexed.tex) | [6](#r103) | 0 |
| [distributed.tex](../distributed.tex) | [5](#r110) | [7](#r109) |
| [declarative.tex](../declarative.tex) | [9](#r121) | 0 |
| [lifecycle-safety.tex](../lifecycle-safety.tex) | [15](#r136) | [13](#r130) |
| [lifecycles.tex](../lifecycles.tex) | [13](#r158) | [2](#r161) |
| [common-syntax.tex](../common-syntax.tex) | [91](#r173) | [2](#r197) |
| [deps.tex](../deps.tex) | [5](#r266) | 0 |
| [confinement.tex](../confinement.tex) | [12](#r271) | 0 |
| [objects-nominal.tex](../objects-nominal.tex) | [13](#r284) | [6](#r283) |

In each diff, `-` marks the restored source and `+` marks the withdrawn replacement. An insertion has a single `+` side and a deletion has a single `-` side. The blocks preserve line breaks. `␠` marks an ordinary space at a line boundary and `⇥` marks a tab.

<a id="edits-omitted-from-the-checklist"></a>

## Edits added in the editorial review

### purity.tex

#### R001

[purity.tex, line 14, column 1](../purity.tex#L14) · Codex editorial edit. Review [E001](../WORDING_SUGGESTIONS.md#puritytex11-24--e001--suggested-by-codex).

~~~diff
-We propose a Kotlin extension properly introducing such objects into the language.
+We propose extending Kotlin with such objects.
~~~

#### R002

[purity.tex, line 26, column 14](../purity.tex#L26) · Codex editorial edit. Review [E002](../WORDING_SUGGESTIONS.md#puritytex26-31--e002--suggested-by-codex).

~~~diff
-function purity on the type level
+function purity at the type level
~~~

#### R003

[purity.tex, line 29, column 1](../purity.tex#L29) · Codex editorial edit. Review [E002](../WORDING_SUGGESTIONS.md#puritytex26-31--e002--suggested-by-codex).

~~~diff
-We also may optimize performance
+We may also optimize performance
~~~

#### R004

[purity.tex, line 34, column 5](../purity.tex#L34) · Codex editorial edit. Review [E003](../WORDING_SUGGESTIONS.md#puritytex33-38--e003--suggested-by-codex).

~~~diff
-self-contained functions always can be executed
+self-contained functions can always be executed
~~~

#### R005

[purity.tex, line 38, column 1](../purity.tex#L38) · Codex editorial edit. Review [E003](../WORDING_SUGGESTIONS.md#puritytex33-38--e003--suggested-by-codex).

~~~diff
-implemented by Ivan Kylchik and Florian Freitag].
+implemented by Ivan Kylchik and Florian Freitag.]
~~~

#### R006

[purity.tex, line 42, column 1](../purity.tex#L42) · Codex editorial edit. Review [E004](../WORDING_SUGGESTIONS.md#puritytex42-46--e004--suggested-by-codex).

~~~diff
-Let us use `data` keyword
+Let us use the `data` keyword
~~~

#### R007

[purity.tex, line 43, column 39](../purity.tex#L43) · Codex editorial edit. Review [E004](../WORDING_SUGGESTIONS.md#puritytex42-46--e004--suggested-by-codex).

~~~diff
-(hence, `val` keyword can be omitted)
+(so the `val` keyword can be omitted)
~~~

#### R008

[purity.tex, line 44, column 1](../purity.tex#L44) · Codex editorial edit. Review [E004](../WORDING_SUGGESTIONS.md#puritytex42-46--e004--suggested-by-codex).

~~~diff
-As opposed to usual data classes,
+Unlike ordinary data classes,
~~~

### objects.tex

#### R009

[objects.tex, line 13, column 1](../objects.tex#L13) · Codex editorial edit. Review [E005](../WORDING_SUGGESTIONS.md#objectstex11-15--e005--suggested-by-codex).

~~~diff
-We devise a mechanism addressing these issues in a manner compatible with and inspired by structured concurrency.
+We address these issues with a mechanism inspired by structured concurrency and compatible with it.
~~~

#### R010

[objects.tex, line 15, column 1](../objects.tex#L15) · Codex editorial edit. Review [E005](../WORDING_SUGGESTIONS.md#objectstex11-15--e005--suggested-by-codex).

~~~diff
-but lays more focus on shifting the burden
+but places greater emphasis on shifting the burden
~~~

#### R011

[objects.tex, line 20, column 1](../objects.tex#L20) · Selected from a DeepL Write response. Review [E006](../WORDING_SUGGESTIONS.md#objectstex19-21--e006--suggested-by-codex).

~~~diff
-providing
+that provides
~~~

#### R012

[objects.tex, lines 71–72, column 101](../objects.tex#L71) · Codex editorial edit. Review [E007](../WORDING_SUGGESTIONS.md#objectstex71-77--e007--suggested-by-codex).

~~~diff
-inside
-without ever leaking it outside.
+locally and
+never let it escape.
~~~

#### R013

[objects.tex, line 107, column 1](../objects.tex#L107) · Codex editorial edit. Review [E008](../WORDING_SUGGESTIONS.md#objectstex107-110--e008--suggested-by-codex).

~~~diff
-Knowing if a parameter leaks the receiving scope is crucial not only for parameters
+Knowing whether a parameter escapes the receiving scope matters for more than just parameters
~~~

#### R014

[objects.tex, line 158, column 53](../objects.tex#L158) · Codex editorial edit. Review [E009](../WORDING_SUGGESTIONS.md#objectstex158-158--e009--suggested-by-codex).

[W002](../WORDING_SUGGESTIONS.md#objectstex158-158--w002--suggested-by-deepl-write) uses “within newly created objects”. The earlier phrase began “in newly created objects”.

~~~diff
-inside freshly created objects
+in newly created objects
~~~

#### R015

[objects.tex, line 175, column 1](../objects.tex#L175) · Codex editorial edit. Review [E010](../WORDING_SUGGESTIONS.md#objectstex171-177--e010--suggested-by-codex).

~~~diff
-We still want to be able to return such an object, yet stripped of lazily loaded properties.
+We still want to return such an object with its lazily loaded properties removed.
~~~

#### R017

[objects.tex, line 235, column 1](../objects.tex#L235) · Codex editorial edit. Review [E011](../WORDING_SUGGESTIONS.md#objectstex235-235--e011--suggested-by-codex).

~~~diff
-Whenever pass a modal object
+Whenever we pass a modal object
~~~

#### R020

[objects.tex, line 519, column 1](../objects.tex#L519) · Codex editorial edit. Review [E012](../WORDING_SUGGESTIONS.md#objectstex519-521--e012--suggested-by-codex).

~~~diff
-Practicality of our proposal has to be evaluated
+We need to evaluate the practicality of our proposal
~~~

### startup.tex

#### R021

[startup.tex, line 11, column 138](../startup.tex#L11) · Selected from a DeepL Write response. Review [E013](../WORDING_SUGGESTIONS.md#startuptex11-11--e013--suggested-by-codex).

~~~diff
-allows
+would allow
~~~

#### R022

[startup.tex, line 27, column 3](../startup.tex#L27) · Codex editorial edit. Review [E014](../WORDING_SUGGESTIONS.md#startuptex27-27--e014--suggested-by-codex).

[W006](../WORDING_SUGGESTIONS.md#startuptex27-27--w006--suggested-by-deepl-write) replaces “happens” with “occurs”. The earlier edit introduced the more specific claim about initialization order.

~~~diff
-initialization happens in an uncontrolled manner
+initialization order is uncontrolled
~~~

#### R023

[startup.tex, line 45, column 80](../startup.tex#L45) · Codex editorial edit. Review [E015](../WORDING_SUGGESTIONS.md#startuptex45-45--e015--suggested-by-codex).

~~~diff
-with default values which allows overriding them if necessary.
+with default values. Callers can override these defaults when necessary.
~~~

### meta.tex

#### R024

[meta.tex, line 25, column 1](../meta.tex#L25) · Codex editorial edit. Review [E016](../WORDING_SUGGESTIONS.md#metatex25-25--e016--suggested-by-codex).

~~~diff
-Redundancy of this kind is not only inconvenient, but also error-prone: the formats on both sides must be meticulously kept synchronized.
+Maintaining two descriptions is inconvenient and error-prone because they must stay synchronized.
~~~

#### R025

[meta.tex, line 27, column 61](../meta.tex#L27) · Codex editorial edit. Review [E017](../WORDING_SUGGESTIONS.md#metatex27-27--e017--suggested-by-codex).

~~~diff
-which is presently essentially untyped
+whose signature places almost no constraints on its arguments
~~~

#### R026

[meta.tex, line 32, column 1](../meta.tex#L32) · Codex editorial edit. Review [E018](../WORDING_SUGGESTIONS.md#metatex32-32--e018--suggested-by-codex).

~~~diff
-A better, type-provider based definition
+A definition using a type provider
~~~

#### R028

[meta.tex, line 79, column 1](../meta.tex#L79) · Codex editorial edit. Review [E019](../WORDING_SUGGESTIONS.md#metatex79-79--e019--suggested-by-codex).

~~~diff
-Besides this, another significant advantage is the ability to synthesize
+Another advantage is that we can synthesize
~~~

#### R029

[meta.tex, line 79, column 184](../meta.tex#L79) · Codex editorial edit. Review [E020](../WORDING_SUGGESTIONS.md#metatex79-79--e020--suggested-by-codex).

~~~diff
-We want to specially thank Oleg Babichev from Exposed team for valuable comments.
+We thank Oleg Babichev of the Exposed team for his valuable comments.
~~~

#### R030

[meta.tex, line 89, column 1](../meta.tex#L89) · Codex editorial edit. Review [E021](../WORDING_SUGGESTIONS.md#metatex89-89--e021--suggested-by-codex).

~~~diff
-Type providers facilitate significant boilerplate reduction and type safety improvements, as well as enable precomputed inlineable methods for optimal performance.
+Type providers reduce boilerplate and improve type safety. They also allow methods to be precomputed and inlined for performance.
~~~

### verse.tex

#### R031

[verse.tex, line 15, column 168](../verse.tex#L15) · Codex editorial edit. Review [E022](../WORDING_SUGGESTIONS.md#versetex15-15--e022--suggested-by-codex).

~~~diff
-queries describe what's _a_ value for given arguments
+queries describe what counts as _a_ value for those arguments
~~~

#### R032

[verse.tex, line 46, column 114](../verse.tex#L46) · Grazie flagged two consecutive dots. Codex supplied the spacing and ellipsis below. Review [E023](../WORDING_SUGGESTIONS.md#versetex46-47--e023--suggested-by-codex).

~~~diff
-(0, ±1, ±2,..)
+(0, ±1, ±2, …)
~~~

#### R033

[verse.tex, line 47, column 275](../verse.tex#L47) · Codex editorial edit. Review [E024](../WORDING_SUGGESTIONS.md#versetex46-47--e024--suggested-by-codex).

~~~diff
-databases and -streams
+databases and data streams
~~~

### typeclasses.tex

#### R034

[typeclasses.tex, line 15, column 1](../typeclasses.tex#L15) · Codex editorial edit. Review [E025](../WORDING_SUGGESTIONS.md#typeclassestex13-16--e025--suggested-by-codex).

~~~diff
-It works well if we only need functions that require only one argument of the said type.
+This works well when each function takes just one argument of that type.
~~~

#### R035

[typeclasses.tex, line 26, column 1](../typeclasses.tex#L26) · Codex editorial edit. Review [E026](../WORDING_SUGGESTIONS.md#typeclassestex26-31--e026--suggested-by-codex).

~~~diff
-We use somewhat problematic recursive inheritance for mimicking self-types and
+This uses recursive inheritance to mimic self-types. We also
~~~

#### R036

[typeclasses.tex, line 44, column 1](../typeclasses.tex#L44) · Codex editorial edit. Review [E027](../WORDING_SUGGESTIONS.md#typeclassestex42-44--e027--suggested-by-codex).

~~~diff
-We use the `this` to mark
+We use `this` to mark
~~~

#### R037

[typeclasses.tex, line 52, column 1](../typeclasses.tex#L52) · Codex editorial edit. Review [E028](../WORDING_SUGGESTIONS.md#typeclassestex52-52--e028--suggested-by-codex).

~~~diff
-Using this machinery we can
+With this machinery, we can
~~~

#### R038

[typeclasses.tex, line 64, column 1](../typeclasses.tex#L64) · Codex editorial edit. Review [E029](../WORDING_SUGGESTIONS.md#typeclassestex64-64--e029--suggested-by-codex).

~~~diff
-With higher-kinded parameters we can
+With higher-kinded parameters, we can
~~~

#### R039

[typeclasses.tex, line 75, column 1](../typeclasses.tex#L75) · Codex editorial edit. Review [E030](../WORDING_SUGGESTIONS.md#typeclassestex75-77--e030--suggested-by-codex).

~~~diff
-Kotlin approach to operators
+Kotlin’s approach to operators
~~~

#### R041

[typeclasses.tex, line 93, column 1](../typeclasses.tex#L93) · Codex editorial edit. Review [E031](../WORDING_SUGGESTIONS.md#typeclassestex93-94--e031--suggested-by-codex).

[W010](../WORDING_SUGGESTIONS.md#typeclassestex93-94--w010--suggested-by-deepl-write) uses “To provide better syntactic support for mathematical structures”.

~~~diff
-For better syntactical support of mathematical structures,
+To make the notation for mathematical structures easier to use,
~~~

#### R044

[typeclasses.tex, line 107, column 1](../typeclasses.tex#L107) · Selected from a DeepL Write response. The same response supplied [R045](#r045), [R046](#r046). Review [E033](../WORDING_SUGGESTIONS.md#typeclassestex107-107--e033--suggested-by-codex).

~~~diff
-Similar to
+As with
~~~

#### R045

[typeclasses.tex, line 107, column 16](../typeclasses.tex#L107) · Selected from a DeepL Write response. The same response supplied [R044](#r044), [R046](#r046). Review [E033](../WORDING_SUGGESTIONS.md#typeclassestex107-107--e033--suggested-by-codex).

~~~diff
-usage
+use
~~~

#### R046

[typeclasses.tex, line 107, column 49](../typeclasses.tex#L107) · Selected from a DeepL Write response. The same response supplied [R044](#r044), [R045](#r045). Review [E033](../WORDING_SUGGESTIONS.md#typeclassestex107-107--e033--suggested-by-codex).

~~~diff
-enable
+use
~~~

### literate.tex

#### R047

[literate.tex, line 13, column 1](../literate.tex#L13) · Codex editorial edit. Review [E034](../WORDING_SUGGESTIONS.md#literatetex13-14--e034--suggested-by-codex).

~~~diff
-These applications are very peculiar as they favor readability of carefully written code above everything else. When writing a research paper or an educational tutorial, it is quite common to spend days polishing code snippets for optimal readability, conciseness, and typographic perfection.
+In papers and tutorials, authors often spend days refining a few lines of code. Readability, concision and typography take priority.
~~~

#### R048

[literate.tex, lines 13–14, column 294](../literate.tex#L13) · Codex editorial edit. Review [E034](../WORDING_SUGGESTIONS.md#literatetex13-14--e034--suggested-by-codex).

~~~diff
-We propose a series of adjustments mostly limited to the syntax and default behavior
-to allow for perfectly polished code and seamless interleaving of code and text. Literate Kotlin, as we currently call it, can be seen as an alternative front-end to the same underlying language.
+Most of our changes concern syntax and defaults. They let authors interleave code
+and prose, using Literate Kotlin as an alternative front end to the same language.
~~~

#### R053

[literate.tex, line 27, column 1](../literate.tex#L27) · Codex editorial edit. Review [E035](../WORDING_SUGGESTIONS.md#literatetex27-27--e035--suggested-by-codex).

~~~diff
-We propose to fix the block indentation to two whitespaces once and for all,
+We propose fixing block indentation at two spaces,
~~~

#### R054

[literate.tex, line 27, column 78](../literate.tex#L27) · Codex editorial edit. Review [E035](../WORDING_SUGGESTIONS.md#literatetex27-27--e035--suggested-by-codex).

~~~diff
-while a line of any other positive indent
+while a line with any other positive indentation
~~~

#### R055

[literate.tex, line 37, column 32](../literate.tex#L37) · Codex editorial edit. Review [E036](../WORDING_SUGGESTIONS.md#literatetex37-37--e036--suggested-by-codex).

~~~diff
-visual reading aid for consequent dedents
+a visual aid for successive dedents
~~~

#### R056

[literate.tex, line 50, column 357](../literate.tex#L50) · Codex editorial edit. Review [E037](../WORDING_SUGGESTIONS.md#literatetex49-50--e037--suggested-by-codex).

~~~diff
-of the line the literal starts
+of the line where the literal starts
~~~

#### R057

[literate.tex, line 50, column 514](../literate.tex#L50) · Codex editorial edit. Review [E037](../WORDING_SUGGESTIONS.md#literatetex49-50--e037--suggested-by-codex).

~~~diff
-and formated interpolation
+and formatted interpolation
~~~

#### R058

[literate.tex, line 66, column 125](../literate.tex#L66) · Grazie described “alpha-numeric” as normally spelled as one word. Review [E038](../WORDING_SUGGESTIONS.md#literatetex66-66--e038--suggested-by-codex).

~~~diff
-alpha-numeric
+alphanumeric
~~~

#### R059

[literate.tex, line 69, column 104](../literate.tex#L69) · Codex editorial edit. Review [E039](../WORDING_SUGGESTIONS.md#literatetex69-69--e039--suggested-by-codex).

~~~diff
-functional style application
+functional-style application
~~~

#### R060

[literate.tex, line 69, column 364](../literate.tex#L69) · Codex editorial edit. Review [E039](../WORDING_SUGGESTIONS.md#literatetex69-69--e039--suggested-by-codex).

~~~diff
-that takes full advantage of the usual method invocation syntax
+which take full advantage of the usual method invocation syntax
~~~

#### R061

[literate.tex, line 89, column 1](../literate.tex#L89) · Codex editorial edit. Review [E040](../WORDING_SUGGESTIONS.md#literatetex89-89--e040--suggested-by-codex).

~~~diff
-A combination of above features
+Combining the features above
~~~

#### R062

[literate.tex, line 97, column 1](../literate.tex#L97) · Codex editorial edit. Review [E041](../WORDING_SUGGESTIONS.md#literatetex97-97--e041--suggested-by-codex).

~~~diff
-We do not only aim at making Kotlin suitable for writing perfectly looking and perfectly readable code snippets, but also for literate programming, the only known technique to produce genuinely maintainable and thoroughly auditable software.
+We aim to support both polished code examples and literate programming, the only technique we know for producing software that is maintainable and thoroughly auditable.
~~~

#### R063

[literate.tex, line 97, column 460](../literate.tex#L97) · Codex editorial edit. Review [E041](../WORDING_SUGGESTIONS.md#literatetex97-97--e041--suggested-by-codex).

~~~diff
-The ultimate result should be the expository paper, which carefully walks through all the subtleties of the source code, explaining the ideas, and documenting the reasoning behind certain decisions. It is, at the same time, both an essay interspersed with code snippets and a source code interleaved by accompanying text.
+The paper is the finished work. It combines the source code with a detailed account of the ideas and decisions behind it, so it can be read as either an essay or a program.
~~~

#### R064

[literate.tex, line 103, column 502](../literate.tex#L103) · Codex editorial edit. Review [E042](../WORDING_SUGGESTIONS.md#literatetex103-103--e042--suggested-by-codex).

~~~diff
-the golden standard for writing technical and scientific papers
+the gold standard for writing technical and scientific papers
~~~

#### R069

[literate.tex, line 120, column 1](../literate.tex#L120) · Codex editorial edit. Review [E043](../WORDING_SUGGESTIONS.md#literatetex120-120--e043--suggested-by-codex).

~~~diff
-For envs like
+For environments such as
~~~

#### R070

[literate.tex, line 135, column 1](../literate.tex#L135) · Codex editorial edit. Review [E044](../WORDING_SUGGESTIONS.md#literatetex134-135--e044--suggested-by-codex).

~~~diff
-LaTeX-commands and environments
+LaTeX commands and environments
~~~

#### R071

[literate.tex, line 135, column 142](../literate.tex#L135) · Codex editorial edit. Review [E044](../WORDING_SUGGESTIONS.md#literatetex134-135--e044--suggested-by-codex).

~~~diff
-that can be then rendered by any of the respective frameworks
+that can then be rendered by frameworks
~~~

#### R072

[literate.tex, line 135, column 512](../literate.tex#L135) · Codex editorial edit. Review [E044](../WORDING_SUGGESTIONS.md#literatetex134-135--e044--suggested-by-codex).

~~~diff
-Eventually, we hope to develop a documentation generator that turns Literate Kotlin into interactive online documentation with interactive code snippets, similar to the
+We hope to generate online documentation with interactive code examples similar to the
~~~

#### R073

[literate.tex, line 139, column 154](../literate.tex#L139) · Codex editorial edit. Review [E045](../WORDING_SUGGESTIONS.md#literatetex139-139--e045--suggested-by-codex).

~~~diff
-illustrate usages of the code being explained
+illustrate how to use the code
~~~

#### R074

[literate.tex, line 139, column 418](../literate.tex#L139) · Grazie flagged “Jypyter” as a spelling error. Codex supplied the replacement below. Review [E046](../WORDING_SUGGESTIONS.md#literatetex139-139--e046--suggested-by-codex).

~~~diff
-Jypyter
+Jupyter
~~~

#### R075

[literate.tex, line 155, column 1](../literate.tex#L155) · Codex editorial edit. Review [E047](../WORDING_SUGGESTIONS.md#literatetex155-155--e047--suggested-by-codex).

~~~diff
-We have outlined the vision and rationale behind Literate Kotlin, a variant of Kotlin tailored for literate programming, academic, and educational use. By addressing the limitations of Kotlin in its current form, we aim to bridge the gap between the language's inherent strengths and the specific needs of educational and research contexts.
+Literate Kotlin adapts Kotlin for literate programming, research and teaching. Its syntax is intended to make examples easy to read in a paper or tutorial.
~~~

#### R076

[literate.tex, line 157, column 1](../literate.tex#L157) · Codex editorial edit. Review [E048](../WORDING_SUGGESTIONS.md#literatetex157-157--e048--suggested-by-codex).

~~~diff
-This memo is the first in a series dedicated to Literate Kotlin. The proposals presented here have been deliberately selected to maintain full bi-convertibility with the original Kotlin, and we believe they are sufficient to make it best suited for literate programming and a viable alternative for those who currently rely on pseudocode or other languages for illustrative purposes. We are confident that these efforts will not only benefit the academic community but also contribute to the broader Kotlin ecosystem by promoting a more versatile and expressive language.
+This is the first memo in a series on Literate Kotlin. We chose these changes to preserve conversion in both directions with ordinary Kotlin. We believe they make Kotlin suitable for literate programming and offer authors an alternative to pseudocode or other languages for illustrations. We expect this work to make Kotlin more versatile for researchers and the wider Kotlin community.
~~~

### academic.tex

#### R077

[academic.tex, line 11, column 1](../academic.tex#L11) · Codex editorial edit. Review [E049](../WORDING_SUGGESTIONS.md#academictex11-15--e049--suggested-by-codex).

~~~diff
-Modified form of
+A modified form of
~~~

#### R078

[academic.tex, line 13, column 1](../academic.tex#L13) · Codex editorial edit. Review [E049](../WORDING_SUGGESTIONS.md#academictex11-15--e049--suggested-by-codex).

~~~diff
-These applications require dedicated extensions, we'll outline in this memo.
+These applications require dedicated extensions, which we outline in this memo.
~~~

#### R079

[academic.tex, line 14, column 1](../academic.tex#L14) · Codex editorial edit. Review [E049](../WORDING_SUGGESTIONS.md#academictex11-15--e049--suggested-by-codex).

~~~diff
-High abuse potential makes some of them undesirable for a general-purpose programming language,
+Some extensions could easily be misused in a general-purpose language,
~~~

#### R080

[academic.tex, lines 19–20, column 1](../academic.tex#L19) · Codex editorial edit. Review [E050](../WORDING_SUGGESTIONS.md#academictex19-25--e050--suggested-by-codex).

~~~diff
-In academic applications, the signatures of functions and polymorphic types get quite convoluted.
-For reasonable readability, it is essential to keep them as short as possible.
+In academic work, function and polymorphic type signatures can be hard to read.
+We keep them short
~~~

#### R081

[academic.tex, line 21, column 1](../academic.tex#L21) · Codex editorial edit. Review [E050](../WORDING_SUGGESTIONS.md#academictex19-25--e050--suggested-by-codex).

~~~diff
-Significant improvements can be achieved with space-separated lists of variables sharing the same type
+by listing variables of the same type together, separated by spaces,
~~~

#### R082

[academic.tex, line 25, column 1](../academic.tex#L25) · Codex editorial edit. Review [E050](../WORDING_SUGGESTIONS.md#academictex19-25--e050--suggested-by-codex).

~~~diff
-and name-based default type conventions:
+and by assigning default types according to naming conventions:
~~~

#### R083

[academic.tex, line 29, column 1](../academic.tex#L29) · Codex editorial edit. Review [E051](../WORDING_SUGGESTIONS.md#academictex29-34--e051--suggested-by-codex).

~~~diff
-With this declaration, all identifiers reading
+With this declaration, identifiers spelled
~~~

#### R084

[academic.tex, lines 70–71, column 1](../academic.tex#L70) · Codex editorial edit. Review [E052](../WORDING_SUGGESTIONS.md#academictex70-74--e052--suggested-by-codex).

~~~diff
-Note that operators can have parameters,
-e.g. the indexed access operator
+Operators can have parameters. For
+example, the indexed access operator
~~~

#### R085

[academic.tex, line 74, column 1](../academic.tex#L74) · Codex editorial edit. Review [E052](../WORDING_SUGGESTIONS.md#academictex70-74--e052--suggested-by-codex).

~~~diff
-Parsing techniques developed for the Agda programming language allow handling such operators.
+Parsing techniques developed for Agda can handle these operators.
~~~

#### R086

[academic.tex, line 90, column 1](../academic.tex#L90) · Codex editorial edit. Review [E053](../WORDING_SUGGESTIONS.md#academictex90-95--e053--suggested-by-codex).

~~~diff
-We propose to specify the tightness of operators by annotations extending the
+We propose specifying operator tightness with annotations that extend the
~~~

#### R087

[academic.tex, line 119, column 80](../academic.tex#L119) · Selected from a DeepL Write response. Review [E054](../WORDING_SUGGESTIONS.md#academictex119-122--e054--suggested-by-codex).

~~~diff
-described by
+expressed as
~~~

#### R088

[academic.tex, line 121, column 1](../academic.tex#L121) · Codex editorial edit. Review [E054](../WORDING_SUGGESTIONS.md#academictex119-122--e054--suggested-by-codex).

~~~diff
-so supporting the widest possible class of them is highly desirable for a language used in academia.
+so an academic language should support as many of them as possible.
~~~

#### R089

[academic.tex, line 150, column 1](../academic.tex#L150) · Codex editorial edit. Review [E055](../WORDING_SUGGESTIONS.md#academictex146-150--e055--suggested-by-codex).

~~~diff
-which leads to quite intricate cases, which can be illustrated on the rig (semiring, ring without negation) example:
+as the example of a rig (a semiring, or ring without negation) illustrates:
~~~

#### R090

[academic.tex, line 159, column 3](../academic.tex#L159) · Codex editorial edit. Review [E056](../WORDING_SUGGESTIONS.md#academictex158-159--e056--suggested-by-codex).

~~~diff
-We can define the class of modules over a given rig, and define
+We can define the class of modules over a rig and then define
~~~

#### R091

[academic.tex, line 159, column 309](../academic.tex#L159) · Codex editorial edit. Review [E056](../WORDING_SUGGESTIONS.md#academictex158-159--e056--suggested-by-codex).

~~~diff
-should be ideally reflected by subtyping
+should ideally be reflected by subtyping
~~~

#### R092

[academic.tex, line 175, column 31](../academic.tex#L175) · Grazie flagged “mathematic” as a spelling error. Codex supplied the replacement below. Review [E057](../WORDING_SUGGESTIONS.md#academictex175-176--e057--suggested-by-codex).

~~~diff
-the mathematic convention
+the mathematical convention
~~~

#### R093

[academic.tex, line 181, column 24](../academic.tex#L181) · Codex editorial edit. Review [E058](../WORDING_SUGGESTIONS.md#academictex181-182--e058--suggested-by-codex).

~~~diff
-should be still treated as part of
+should still be treated as part of
~~~

### families.tex

#### R094

[families.tex, line 15, column 1](../families.tex#L15) · Codex editorial edit. Review [E059](../WORDING_SUGGESTIONS.md#familiestex15-16--e059--suggested-by-codex).

~~~diff
-Let us use `data` keyword
+Let us use the `data` keyword
~~~

#### R095

[families.tex, line 15, column 140](../families.tex#L15) · Codex editorial edit. Review [E059](../WORDING_SUGGESTIONS.md#familiestex15-16--e059--suggested-by-codex).

~~~diff
-(hence, `val` keyword can be omitted)
+(so the `val` keyword can be omitted)
~~~

#### R096

[families.tex, line 16, column 1](../families.tex#L16) · Codex editorial edit. Review [E059](../WORDING_SUGGESTIONS.md#familiestex15-16--e059--suggested-by-codex).

~~~diff
-As opposed to usual data classes,
+Unlike ordinary data classes,
~~~

#### R099

[families.tex, line 53, column 48](../families.tex#L53) · Codex editorial edit. Review [E060](../WORDING_SUGGESTIONS.md#familiestex52-55--e060--suggested-by-codex).

~~~diff
-Presently, we only can define
+At present, we can only define
~~~

#### R100

[families.tex, line 54, column 40](../families.tex#L54) · Codex editorial edit. Review [E060](../WORDING_SUGGESTIONS.md#familiestex52-55--e060--suggested-by-codex).

~~~diff
-For the definition of integers we need to allow
+To define integers, we need to allow
~~~

#### R101

[families.tex, line 60, column 56](../families.tex#L60) · Codex editorial edit. Review [E061](../WORDING_SUGGESTIONS.md#familiestex60-61--e061--suggested-by-codex).

~~~diff
-All in all, with only two definitions
+With only two definitions,
~~~

#### R102

[families.tex, line 61, column 1](../families.tex#L61) · Codex editorial edit. Review [E061](../WORDING_SUGGESTIONS.md#familiestex60-61--e061--suggested-by-codex).

~~~diff
-we obtain four with proper definitional subtyping relations
+we obtain four types with proper definitional subtyping relations
~~~

### indexed.tex

#### R103

[indexed.tex, line 14, column 1](../indexed.tex#L14) · Codex editorial edit. Review [E062](../WORDING_SUGGESTIONS.md#indexedtex14-15--e062--suggested-by-codex).

~~~diff
-There is a fine difference
+There is a subtle distinction
~~~

#### R104

[indexed.tex, line 14, column 63](../indexed.tex#L14) · Codex editorial edit. Review [E062](../WORDING_SUGGESTIONS.md#indexedtex14-15--e062--suggested-by-codex).

~~~diff
-$_i$ something “for each i : T” and “for all i : T”
+$_i$ “for each i : T” and doing so “for all i : T”
~~~

#### R105

[indexed.tex, line 15, column 9](../indexed.tex#L15) · Codex editorial edit. Review [E062](../WORDING_SUGGESTIONS.md#indexedtex14-15--e062--suggested-by-codex).

~~~diff
-while in the latter case we have an object `p` itself
+while in the latter case `p` itself is an object
~~~

#### R106

[indexed.tex, line 15, column 127](../indexed.tex#L15) · Codex editorial edit. Review [E063](../WORDING_SUGGESTIONS.md#indexedtex14-15--e063--suggested-by-codex).

~~~diff
-If we have `p` we can
+If we have `p`, we can
~~~

#### R107

[indexed.tex, line 17, column 1](../indexed.tex#L17) · Codex editorial edit. Review [E064](../WORDING_SUGGESTIONS.md#indexedtex17-17--e064--suggested-by-codex).

~~~diff
-external quantification (for each/every) and internal quantification (for all)
+The former is external quantification (“for each” or “for every”). The latter is internal quantification (“for all”).
~~~

#### R108

[indexed.tex, line 20, column 1](../indexed.tex#L20) · Codex editorial edit. Review [E065](../WORDING_SUGGESTIONS.md#indexedtex20-20--e065--suggested-by-codex).

[W015](../WORDING_SUGGESTIONS.md#indexedtex20-20--w015--suggested-by-deepl-write) capitalizes the first word and adds a full stop. The earlier edit also turned the equals sign into a sentence.

~~~diff
-generic definition = parametrically polymorphic definition
+A generic definition is a parametrically polymorphic definition.
~~~

### distributed.tex

#### R110

[distributed.tex, line 15, column 370](../distributed.tex#L15) · Codex editorial edit. Review [E066](../WORDING_SUGGESTIONS.md#distributedtex15-15--e066--suggested-by-codex).

[W016](../WORDING_SUGGESTIONS.md#distributedtex15-15--w016--suggested-by-grazie) removes “of” in “inside of” earlier in the paragraph.

~~~diff
-The hierarchy of nested block labels autogenerate
+The hierarchy of nested block labels automatically generates
~~~

#### R111

[distributed.tex, line 56, column 1](../distributed.tex#L56) · Grazie marked “coroutines” for a possible missing comma. Codex placed it after the introductory phrase. Review [E067](../WORDING_SUGGESTIONS.md#distributedtex56-56--e067--suggested-by-codex).

~~~diff
-Inside coroutines we want
+Inside coroutines, we want
~~~

#### R112

[distributed.tex, line 64, column 263](../distributed.tex#L64) · Codex editorial edit. Review [E068](../WORDING_SUGGESTIONS.md#distributedtex64-64--e068--suggested-by-codex).

~~~diff
-For best termination chances and best performance
+To improve the chances of termination and get the best performance
~~~

#### R113

[distributed.tex, line 64, column 520](../distributed.tex#L64) · Codex editorial edit. Review [E068](../WORDING_SUGGESTIONS.md#distributedtex64-64--e068--suggested-by-codex).

~~~diff
-which is terminating.
+which terminates.
~~~

#### R120

[distributed.tex, line 175, column 3](../distributed.tex#L175) · Selected from a DeepL Write response. Review [E069](../WORDING_SUGGESTIONS.md#distributedtex175-175--e069--suggested-by-codex).

~~~diff
-Async
+Asynchronous
~~~

### declarative.tex

#### R121

[declarative.tex, line 11, column 321](../declarative.tex#L11) · Codex editorial edit. Review [E070](../WORDING_SUGGESTIONS.md#declarativetex11-11--e070--suggested-by-codex).

~~~diff
-Literage Kotlin
+Literate Kotlin
~~~

#### R122

[declarative.tex, line 11, column 581](../declarative.tex#L11) · Codex editorial edit. Review [E071](../WORDING_SUGGESTIONS.md#declarativetex11-11--e071--suggested-by-codex).

~~~diff
-while already limited support extends the query language
+while even limited support extends the query language
~~~

#### R123

[declarative.tex, line 15, column 80](../declarative.tex#L15) · Selected from a DeepL Write response. Review [E072](../WORDING_SUGGESTIONS.md#declarativetex15-15--e072--suggested-by-codex).

~~~diff
-described by
+expressed as
~~~

#### R124

[declarative.tex, line 32, column 129](../declarative.tex#L32) · Codex editorial edit. Review [E073](../WORDING_SUGGESTIONS.md#declarativetex32-32--e073--suggested-by-codex).

~~~diff
-with first-class notion of queries
+with a first-class notion of queries
~~~

#### R125

[declarative.tex, line 32, column 222](../declarative.tex#L32) · Codex editorial edit. Review [E073](../WORDING_SUGGESTIONS.md#declarativetex32-32--e073--suggested-by-codex).

~~~diff
-queries describe what's _a_ value for given arguments
+queries describe what counts as _a_ value for those arguments
~~~

#### R126

[declarative.tex, line 55, column 126](../declarative.tex#L55) · Grazie flagged two consecutive dots. Codex supplied the spacing and ellipsis below. Review [E074](../WORDING_SUGGESTIONS.md#declarativetex55-56--e074--suggested-by-codex).

~~~diff
-(0, ±1, ±2,..)
+(0, ±1, ±2, …)
~~~

#### R127

[declarative.tex, line 60, column 129](../declarative.tex#L60) · Codex editorial edit. Review [E075](../WORDING_SUGGESTIONS.md#declarativetex60-60--e075--suggested-by-codex).

~~~diff
-databases and -streams
+databases and data streams
~~~

#### R128

[declarative.tex, line 64, column 1](../declarative.tex#L64) · Codex editorial edit. Review [E076](../WORDING_SUGGESTIONS.md#declarativetex64-64--e076--suggested-by-codex).

~~~diff
-By leveraging declarative programming, we can substantially improve the expressivity of Kotlin and extend its capabilities to a whole new level.
+Declarative programming can make Kotlin considerably more expressive.
~~~

#### R129

[declarative.tex, line 66, column 84](../declarative.tex#L66) · Codex editorial edit. Review [E077](../WORDING_SUGGESTIONS.md#declarativetex66-66--e077--suggested-by-codex).

~~~diff
-dramatically reduce the code in size and complexity
+greatly reduce the size and complexity of the code
~~~

### lifecycle-safety.tex

#### R136

[lifecycle-safety.tex, line 113, column 1](../lifecycle-safety.tex#L113) · Codex editorial edit. Review [E078](../WORDING_SUGGESTIONS.md#lifecycle-safetytex113-113--e078--suggested-by-codex).

~~~diff
-Both methods are transition methods, that is they
+Both methods are transition methods. In other words, they
~~~

#### R137

[lifecycle-safety.tex, line 113, column 194](../lifecycle-safety.tex#L113) · Codex editorial edit. Review [E078](../WORDING_SUGGESTIONS.md#lifecycle-safetytex113-113--e078--suggested-by-codex).

~~~diff
-the method does not only finish the stage it belongs to, but also
+the method finishes its current stage and
~~~

#### R138

[lifecycle-safety.tex, line 113, column 493](../lifecycle-safety.tex#L113) · Codex editorial edit. Review [E078](../WORDING_SUGGESTIONS.md#lifecycle-safetytex113-113--e078--suggested-by-codex).

~~~diff
-but the non-stage specific members inherited from `Tag` remain available
+but members inherited from `Tag` that are not stage-specific remain available
~~~

#### R139

[lifecycle-safety.tex, line 132, column 1](../lifecycle-safety.tex#L132) · Codex editorial edit. Review [E079](../WORDING_SUGGESTIONS.md#lifecycle-safetytex132-132--e079--suggested-by-codex).

[W023](../WORDING_SUGGESTIONS.md#lifecycle-safetytex132-132--w023--suggested-by-grazie) removes “of” in “outside of” later in the paragraph.

~~~diff
-Finally, it is important to briefly explain how the proposed notation interacts with the preexisting modifiers.
+The proposed notation also interacts with existing modifiers.
~~~

#### R140

[lifecycle-safety.tex, line 148, column 1](../lifecycle-safety.tex#L148) · Codex editorial edit. Review [E080](../WORDING_SUGGESTIONS.md#lifecycle-safetytex148-148--e080--suggested-by-codex).

~~~diff
-In all of these cases including the
+In all of these cases, including the
~~~

#### R141

[lifecycle-safety.tex, line 148, column 47](../lifecycle-safety.tex#L148) · Codex editorial edit. Review [E080](../WORDING_SUGGESTIONS.md#lifecycle-safetytex148-148--e080--suggested-by-codex).

~~~diff
-one, the reference being passed
+case, the reference being passed
~~~

#### R142

[lifecycle-safety.tex, line 154, column 1](../lifecycle-safety.tex#L154) · Codex supplied this wording after DeepL Write proposed “The key feature generalises inner classes to type members and allows”. Review [E081](../WORDING_SUGGESTIONS.md#lifecycle-safetytex154-154--e081--suggested-by-codex).

~~~diff
-The key feature generalize inner classes to type members, allow
+This feature generalizes inner classes to type members and allows
~~~

#### R143

[lifecycle-safety.tex, line 157, column 1](../lifecycle-safety.tex#L157) · Selected from a DeepL Write response. The same response supplied [R144](#r144). Review [E082](../WORDING_SUGGESTIONS.md#lifecycle-safetytex157-157--e082--suggested-by-codex).

[W024](../WORDING_SUGGESTIONS.md#lifecycle-safetytex157-157--w024--suggested-by-grazie) removes “of” in “inside of” later in the sentence.

~~~diff
-The starting point of our
+Our
~~~

#### R144

[lifecycle-safety.tex, line 157, column 36](../lifecycle-safety.tex#L157) · Selected from a DeepL Write response. The same response supplied [R143](#r143). Review [E082](../WORDING_SUGGESTIONS.md#lifecycle-safetytex157-157--e082--suggested-by-codex).

[W024](../WORDING_SUGGESTIONS.md#lifecycle-safetytex157-157--w024--suggested-by-grazie) removes “of” in “inside of” later in the sentence.

~~~diff
-is
+begins with
~~~

#### R145

[lifecycle-safety.tex, line 157, column 60](../lifecycle-safety.tex#L157) · Grazie flagged “Korlin” as a spelling error. Codex supplied the replacement below. Review [E083](../WORDING_SUGGESTIONS.md#lifecycle-safetytex157-157--e083--suggested-by-codex).

[W024](../WORDING_SUGGESTIONS.md#lifecycle-safetytex157-157--w024--suggested-by-grazie) removes “of” in “inside of” later in the sentence. It retains “Korlin”.

~~~diff
-Korlin
+Kotlin
~~~

#### R146

[lifecycle-safety.tex, line 166, column 88](../lifecycle-safety.tex#L166) · Grazie suggested checking the comma before “and”. Codex removed “also”. Review [E084](../WORDING_SUGGESTIONS.md#lifecycle-safetytex166-166--e084--suggested-by-codex).

~~~diff
-and we also cannot cast
+and we cannot cast
~~~

#### R151

[lifecycle-safety.tex, line 351, column 20](../lifecycle-safety.tex#L351) · Codex editorial edit. Review [E085](../WORDING_SUGGESTIONS.md#lifecycle-safetytex351-351--e085--suggested-by-codex).

~~~diff
-tell what we achieved wrt staged objects and stage-aware references: now we can do bla, bla, and bla
+Summarize what staged objects and stage-aware references allow the programmer to do.
~~~

#### R154

[lifecycle-safety.tex, line 365, column 1](../lifecycle-safety.tex#L365) · Codex editorial edit. Review [E086](../WORDING_SUGGESTIONS.md#lifecycle-safetytex365-365--e086--suggested-by-codex).

~~~diff
-Global singletons are visible to each other and initialized when first used, so no dependency injection is required. While this approach is unbeatably concise, it has serious drawbacks:
+Global singletons see one another and are initialized on first use without dependency injection. This concise approach has three drawbacks:
~~~

#### R156

[lifecycle-safety.tex, line 370, column 1](../lifecycle-safety.tex#L370) · Codex editorial edit. Review [E087](../WORDING_SUGGESTIONS.md#lifecycle-safetytex370-370--e087--suggested-by-codex).

[W032](../WORDING_SUGGESTIONS.md#lifecycle-safetytex370-370--w032--suggested-by-deepl-write) retains the parenthetical about simultaneous initialisation. The earlier rewrite recasts it as “initialising independent ones together”.

~~~diff
-These issues are solved by introducing the application class which initialises necessary singletons in the right order according to their dependencies (which may include simultaneous initialisation) and interconnects them. We believe that the language should provide a specialised syntax to make this approach a drop-in replacement for the naïve one with no syntactic penalty, e.g.
+An application class can initialise and connect the singletons in dependency order, initialising independent ones together. We propose a syntax that makes this approach as concise as the naïve one:
~~~

#### R157

[lifecycle-safety.tex, line 409, column 1](../lifecycle-safety.tex#L409) · Codex editorial edit. Review [E088](../WORDING_SUGGESTIONS.md#lifecycle-safetytex409-409--e088--suggested-by-codex).

~~~diff
-We also want to allow declaring a constructor of an application class as
+We also propose allowing an application constructor to serve as
~~~

### lifecycles.tex

#### R158

[lifecycles.tex, line 42, column 27](../lifecycles.tex#L42) · Selected from a DeepL Write response. The same response supplied [R159](#r159). Review [E089](../WORDING_SUGGESTIONS.md#lifecyclestex42-42--e089--suggested-by-codex).

~~~diff
+that confines references␠
~~~

#### R159

[lifecycles.tex, line 42, column 30](../lifecycles.tex#L42) · Selected from a DeepL Write response. The same response supplied [R158](#r158). Review [E089](../WORDING_SUGGESTIONS.md#lifecyclestex42-42--e089--suggested-by-codex).

~~~diff
-confine references inside
~~~

#### R160

[lifecycles.tex, line 64, column 24](../lifecycles.tex#L64) · Codex editorial edit. Review [E090](../WORDING_SUGGESTIONS.md#lifecyclestex64-64--e090--suggested-by-codex).

~~~diff
-Example 2. Mutual exclusion
+Example 2: Mutual exclusion
~~~

#### R162

[lifecycles.tex, line 132, column 65](../lifecycles.tex#L132) · Codex editorial edit. Review [E091](../WORDING_SUGGESTIONS.md#lifecyclestex132-132--e091--suggested-by-codex).

~~~diff
-which allows declaring that a parameter lambda is invoked in place
+which lets a function declare that it invokes a lambda parameter in place
~~~

#### R163

[lifecycles.tex, line 148, column 66](../lifecycles.tex#L148) · Codex editorial edit. Review [E092](../WORDING_SUGGESTIONS.md#lifecyclestex148-148--e092--suggested-by-codex).

~~~diff
-limiting invocation multiplicity.
+a limit on invocation multiplicity.
~~~

#### R164

[lifecycles.tex, line 151, column 1](../lifecycles.tex#L151) · Codex editorial edit. Review [E093](../WORDING_SUGGESTIONS.md#lifecyclestex151-151--e093--suggested-by-codex).

~~~diff
-Being essential for lifecycle-safety checking, it also belongs to the signature:
+This limit matters for lifecycle-safety checking, so it also belongs in the signature.
~~~

#### R165

[lifecycles.tex, line 179, column 5](../lifecycles.tex#L179) · Codex editorial edit. Review [E094](../WORDING_SUGGESTIONS.md#lifecyclestex179-179--e094--suggested-by-codex).

~~~diff
-In fact, inplace arguments can be only
+Inplace arguments can only be
~~~

#### R166

[lifecycles.tex, line 225, column 42](../lifecycles.tex#L225) · Codex editorial edit. Review [E095](../WORDING_SUGGESTIONS.md#lifecyclestex225-225--e095--suggested-by-codex).

~~~diff
-launch 99 jobs populating it by
+launch 99 jobs that write
~~~

#### R167

[lifecycles.tex, line 225, column 124](../lifecycles.tex#L225) · Codex editorial edit. Review [E095](../WORDING_SUGGESTIONS.md#lifecyclestex225-225--e095--suggested-by-codex).

~~~diff
-after a random delay, and add
+to it after a random delay, and add
~~~

#### R168

[lifecycles.tex, line 225, column 190](../lifecycles.tex#L225) · Codex editorial edit. Review [E095](../WORDING_SUGGESTIONS.md#lifecyclestex225-225--e095--suggested-by-codex).

~~~diff
-when they're all done.
+when all the jobs have finished.
~~~

#### R170

[lifecycles.tex, line 342, column 51](../lifecycles.tex#L342) · Grazie suggested checking the comma before “and”. Codex split the sentence and rewrote the second clause. Review [E096](../WORDING_SUGGESTIONS.md#lifecyclestex342-342--e096--suggested-by-codex).

~~~diff
-used solely for type checking and it can only be used
+used solely for type checking. It can only appear
~~~

#### R171

[lifecycles.tex, line 377, column 1](../lifecycles.tex#L377) · Codex editorial edit. Review [E097](../WORDING_SUGGESTIONS.md#lifecyclestex377-377--e097--suggested-by-codex).

~~~diff
-Type members were first introduced into mainstream programming by Scala, and had a pretty bad reputation ever since.
+Scala introduced type members into mainstream programming, and they have had a poor reputation ever since.
~~~

#### R172

[lifecycles.tex, line 388, column 1](../lifecycles.tex#L388) · Codex editorial edit. Review [E098](../WORDING_SUGGESTIONS.md#lifecyclestex388-388--e098--suggested-by-codex).

~~~diff
-It does not only reduce the mental burden, but is also more future-proof
+This restriction reduces the mental burden and makes the design more future-proof
~~~

### common-syntax.tex

#### R173

[common-syntax.tex, line 7, column 26](../common-syntax.tex#L7) · Codex editorial edit. Review [E099](../WORDING_SUGGESTIONS.md#common-syntaxtex7-7--e099--suggested-by-codex).

~~~diff
-on par by making use of
+on a par by using
~~~

#### R174

[common-syntax.tex, line 9, column 84](../common-syntax.tex#L9) · Codex editorial edit. Review [E100](../WORDING_SUGGESTIONS.md#common-syntaxtex9-9--e100--suggested-by-codex).

~~~diff
-we propose it as freshness sigil
+we propose it as a freshness sigil
~~~

#### R175

[common-syntax.tex, line 11, column 127](../common-syntax.tex#L11) · Grazie explicitly gave “Unicode” as the standard spelling at this location. Review [E101](../WORDING_SUGGESTIONS.md#common-syntaxtex11-11--e101--suggested-by-grazie).

~~~diff
-unicode
+Unicode
~~~

#### R176

[common-syntax.tex, line 11, column 152](../common-syntax.tex#L11) · Grazie flagged “greek” as a spelling error. Codex supplied the replacement below. Review [E102](../WORDING_SUGGESTIONS.md#common-syntaxtex11-11--e102--suggested-by-codex).

~~~diff
-greek
+Greek
~~~

#### R177

[common-syntax.tex, line 15, column 22](../common-syntax.tex#L15) · Codex editorial edit. Review [E103](../WORDING_SUGGESTIONS.md#common-syntaxtex15-16--e103--suggested-by-codex).

~~~diff
-(Markdown sub-),
+(Markdown subscript),
~~~

#### R178

[common-syntax.tex, line 16, column 23](../common-syntax.tex#L16) · Codex editorial edit. Review [E103](../WORDING_SUGGESTIONS.md#common-syntaxtex15-16--e103--suggested-by-codex).

~~~diff
-(and superscript),
+(Markdown superscript),
~~~

#### R179

[common-syntax.tex, line 20, column 12](../common-syntax.tex#L20) · Codex editorial edit. Review [E104](../WORDING_SUGGESTIONS.md#common-syntaxtex20-20--e104--suggested-by-codex).

~~~diff
-using italics for single-letter identifiers
+italicizing single-letter identifiers
~~~

#### R180

[common-syntax.tex, line 20, column 60](../common-syntax.tex#L20) · Codex editorial edit. Review [E104](../WORDING_SUGGESTIONS.md#common-syntaxtex20-20--e104--suggested-by-codex).

~~~diff
-removing whitespaces between them whenever multiplication is meant
+removing the spaces between them when they denote multiplication
~~~

#### R181

[common-syntax.tex, line 20, column 337](../common-syntax.tex#L20) · Grazie explicitly gave “Unicode” as the standard spelling at this location. Review [E105](../WORDING_SUGGESTIONS.md#common-syntaxtex20-20--e105--suggested-by-grazie).

~~~diff
-unicode
+Unicode
~~~

#### R182

[common-syntax.tex, line 22, column 3](../common-syntax.tex#L22) · Codex editorial edit. Review [E106](../WORDING_SUGGESTIONS.md#common-syntaxtex22-22--e106--suggested-by-codex).

~~~diff
-Treating Text and Code on par
+Treating Text and Code on a Par
~~~

#### R183

[common-syntax.tex, line 24, column 124](../common-syntax.tex#L24) · Codex editorial edit. Review [E107](../WORDING_SUGGESTIONS.md#common-syntaxtex24-24--e107--suggested-by-codex).

~~~diff
-Sources became public, rising an incentive
+Public sources created an incentive
~~~

#### R184

[common-syntax.tex, line 24, column 385](../common-syntax.tex#L24) · Codex extended the capitalization to this occurrence in “unicode-rich Markdown”. Grazie flagged three other occurrences. [R175](#r175) · [R181](#r181) · [R195](#r195) Review [E108](../WORDING_SUGGESTIONS.md#common-syntaxtex24-24--e108--suggested-by-codex).

~~~diff
-unicode
+Unicode
~~~

#### R185

[common-syntax.tex, line 26, column 154](../common-syntax.tex#L26) · Grazie flagged “adhere” and suggested a past participle. Codex supplied the repair “has to adhere”. Review [E109](../WORDING_SUGGESTIONS.md#common-syntaxtex26-26--e109--suggested-by-codex).

~~~diff
-usually has adhere
+usually has to adhere
~~~

#### R186

[common-syntax.tex, line 94, column 1](../common-syntax.tex#L94) · Codex editorial edit. Review [E110](../WORDING_SUGGESTIONS.md#common-syntaxtex94-94--e110--suggested-by-codex).

~~~diff
-Off-side rule (also known as significant indentation) used as in
+The off-side rule (also known as significant indentation), as used in
~~~

#### R187

[common-syntax.tex, line 94, column 91](../common-syntax.tex#L94) · Codex editorial edit. Review [E110](../WORDING_SUGGESTIONS.md#common-syntaxtex94-94--e110--suggested-by-codex).

~~~diff
-and many other languages allows structuring code blocks
+and many other languages, allows code blocks to be structured
~~~

#### R188

[common-syntax.tex, line 94, column 188](../common-syntax.tex#L94) · Codex editorial edit. Review [E110](../WORDING_SUGGESTIONS.md#common-syntaxtex94-94--e110--suggested-by-codex).

~~~diff
-overlooked that off-side rule
+overlooked that the off-side rule
~~~

#### R189

[common-syntax.tex, line 94, column 315](../common-syntax.tex#L94) · Codex editorial edit. Review [E110](../WORDING_SUGGESTIONS.md#common-syntaxtex94-94--e110--suggested-by-codex).

~~~diff
-a variant of off-side rule that (1) explicitly allows such possibility
+a variant of the off-side rule that (1) explicitly allows such embedding
~~~

#### R190

[common-syntax.tex, line 100, column 38](../common-syntax.tex#L100) · Codex editorial edit. Review [E111](../WORDING_SUGGESTIONS.md#common-syntaxtex100-101--e111--suggested-by-codex).

~~~diff
-Nested block is a sequence of lines with indentation base
+A nested block is a sequence of lines with an indentation base
~~~

#### R191

[common-syntax.tex, line 101, column 3](../common-syntax.tex#L101) · Codex editorial edit. Review [E111](../WORDING_SUGGESTIONS.md#common-syntaxtex100-101--e111--suggested-by-codex).

~~~diff
-Empty lines above a block belong to the block, empty lines below don't.
+Empty lines above a block belong to it. Empty lines below it do not.
~~~

#### R192

[common-syntax.tex, line 118, column 398](../common-syntax.tex#L118) · Codex editorial edit. Review [E112](../WORDING_SUGGESTIONS.md#common-syntaxtex118-119--e112--suggested-by-codex).

~~~diff
-to subordinate handler accordingly
+to the appropriate subordinate handler
~~~

#### R193

[common-syntax.tex, line 136, column 158](../common-syntax.tex#L136) · Codex editorial edit. Review [E113](../WORDING_SUGGESTIONS.md#common-syntaxtex136-136--e113--suggested-by-codex).

~~~diff
-can implement elastic tabstop algorithm
+can implement the elastic tabstop algorithm
~~~

#### R194

[common-syntax.tex, line 140, column 1](../common-syntax.tex#L140) · Codex editorial edit. Review [E114](../WORDING_SUGGESTIONS.md#common-syntaxtex140-140--e114--suggested-by-codex).

~~~diff
-Lexical structure of a language defines
+The lexical structure of a language defines
~~~

#### R195

[common-syntax.tex, line 148, column 119](../common-syntax.tex#L148) · Grazie explicitly gave “Unicode” as the standard spelling at this location. Review [E115](../WORDING_SUGGESTIONS.md#common-syntaxtex148-148--e115--suggested-by-grazie).

~~~diff
-unicode
+Unicode
~~~

#### R196

[common-syntax.tex, line 150, column 339](../common-syntax.tex#L150) · Grazie flagged “tokenizaion” as a spelling error. Codex supplied the replacement below. Review [E116](../WORDING_SUGGESTIONS.md#common-syntaxtex150-150--e116--suggested-by-codex).

~~~diff
-tokenizaion
+tokenization
~~~

#### R198

[common-syntax.tex, line 177, column 289](../common-syntax.tex#L177) · Grazie flagged “novelity” as a spelling error. Codex supplied the replacement below. Review [E117](../WORDING_SUGGESTIONS.md#common-syntaxtex177-181--e117--suggested-by-codex).

[W039](../WORDING_SUGGESTIONS.md#common-syntaxtex177-181--w039--suggested-by-grazie) changes “this” to “these” later in the passage.

~~~diff
-The novelity of Agda
+The novelty of Agda
~~~

#### R200

[common-syntax.tex, line 183, column 1](../common-syntax.tex#L183) · Codex editorial edit. Review [E118](../WORDING_SUGGESTIONS.md#common-syntaxtex183-183--e118--suggested-by-codex).

~~~diff
-Note that such flexible approach
+Such a flexible approach
~~~

#### R201

[common-syntax.tex, line 183, column 69](../common-syntax.tex#L183) · Codex editorial edit. Review [E118](../WORDING_SUGGESTIONS.md#common-syntaxtex183-183--e118--suggested-by-codex).

~~~diff
-can be often parsed
+can often be parsed
~~~

#### R202

[common-syntax.tex, line 183, column 298](../common-syntax.tex#L183) · Codex editorial edit. Review [E118](../WORDING_SUGGESTIONS.md#common-syntaxtex183-183--e118--suggested-by-codex).

~~~diff
-All possible interpretations of the expression undergo a typechecking attempt, and only those that do survive.
+The typechecker tries every interpretation and retains those that typecheck.
~~~

#### R203

[common-syntax.tex, line 183, column 468](../common-syntax.tex#L183) · Codex editorial edit. Review [E118](../WORDING_SUGGESTIONS.md#common-syntaxtex183-183--e118--suggested-by-codex).

~~~diff
-parsing fails providing the user with information about ambiguities which the user has to eliminate.
+parsing fails and reports the ambiguities the user must resolve.
~~~

#### R204

[common-syntax.tex, line 183, column 598](../common-syntax.tex#L183) · Codex editorial edit. Review [E118](../WORDING_SUGGESTIONS.md#common-syntaxtex183-183--e118--suggested-by-codex).

~~~diff
-a dynamically typed language though:
+a dynamically typed language, though:
~~~

#### R205

[common-syntax.tex, line 185, column 1](../common-syntax.tex#L185) · Selected from a DeepL Write response. The same response supplied [R206](#r206), [R207](#r207). Review [E119](../WORDING_SUGGESTIONS.md#common-syntaxtex185-185--e119--suggested-by-codex).

~~~diff
-In order to
+To
~~~

#### R206

[common-syntax.tex, line 185, column 79](../common-syntax.tex#L185) · Selected from a DeepL Write response. The same response supplied [R205](#r205), [R207](#r207). Review [E119](../WORDING_SUGGESTIONS.md#common-syntaxtex185-185--e119--suggested-by-codex).

~~~diff
-fix
+establish
~~~

#### R207

[common-syntax.tex, line 185, column 88](../common-syntax.tex#L185) · Selected from a DeepL Write response. The same response supplied [R205](#r205), [R206](#r206). Review [E119](../WORDING_SUGGESTIONS.md#common-syntaxtex185-185--e119--suggested-by-codex).

~~~diff
-standard
+standards
~~~

#### R208

[common-syntax.tex, line 187, column 3](../common-syntax.tex#L187) · Codex editorial edit. Review [E120](../WORDING_SUGGESTIONS.md#common-syntaxtex187-187--e120--suggested-by-codex).

~~~diff
-Context of a scope is
+The context of a scope is
~~~

#### R209

[common-syntax.tex, line 189, column 70](../common-syntax.tex#L189) · Codex editorial edit. Review [E121](../WORDING_SUGGESTIONS.md#common-syntaxtex189-189--e121--suggested-by-codex).

~~~diff
-acting like identity
+acting as the identity
~~~

#### R210

[common-syntax.tex, line 191, column 3](../common-syntax.tex#L191) · Codex editorial edit. Review [E122](../WORDING_SUGGESTIONS.md#common-syntaxtex191-191--e122--suggested-by-codex).

~~~diff
-The most simple kind of operators are nullary closed operators, they are also called simple identifiers.
+The simplest operators are nullary closed operators, also called simple identifiers.
~~~

#### R211

[common-syntax.tex, line 191, column 108](../common-syntax.tex#L191) · Codex editorial edit. Review [E122](../WORDING_SUGGESTIONS.md#common-syntaxtex191-191--e122--suggested-by-codex).

~~~diff
-A space separated sequence of identifiers is called application chain
+A space-separated sequence of identifiers is called an application chain
~~~

#### R212

[common-syntax.tex, line 193, column 13](../common-syntax.tex#L193) · Codex editorial edit. Review [E123](../WORDING_SUGGESTIONS.md#common-syntaxtex193-193--e123--suggested-by-codex).

~~~diff
-operators may bind tighter than application, in particular the
+operators may bind more tightly than application. In particular, the
~~~

#### R213

[common-syntax.tex, line 195, column 282](../common-syntax.tex#L195) · Codex editorial edit. Review [E124](../WORDING_SUGGESTIONS.md#common-syntaxtex195-195--e124--suggested-by-codex).

~~~diff
-(Should be rendered boldface without the hash sigil).
+These should be rendered in boldface without the hash sigil.
~~~

#### R214

[common-syntax.tex, line 197, column 74](../common-syntax.tex#L197) · Codex editorial edit. Review [E125](../WORDING_SUGGESTIONS.md#common-syntaxtex197-197--e125--suggested-by-codex).

~~~diff
-to turn every operator into identifier, allowing to write any expression as application chain
+to turn any operator into an identifier, so any expression can be written as an application chain
~~~

#### R215

[common-syntax.tex, line 199, column 28](../common-syntax.tex#L199) · Codex editorial edit. Review [E126](../WORDING_SUGGESTIONS.md#common-syntaxtex199-199--e126--suggested-by-codex).

~~~diff
-should be work as follows: Whenever
+should work as follows. Whenever
~~~

#### R216

[common-syntax.tex, line 199, column 142](../common-syntax.tex#L199) · Codex editorial edit. Review [E126](../WORDING_SUGGESTIONS.md#common-syntaxtex199-199--e126--suggested-by-codex).

~~~diff
-with single constructor of
+with a single constructor of
~~~

#### R217

[common-syntax.tex, line 199, column 222](../common-syntax.tex#L199) · Codex editorial edit. Review [E126](../WORDING_SUGGESTIONS.md#common-syntaxtex199-199--e126--suggested-by-codex).

~~~diff
-as application of the constructor
+as an application of the constructor
~~~

#### R218

[common-syntax.tex, line 201, column 224](../common-syntax.tex#L201) · Codex editorial edit. Review [E127](../WORDING_SUGGESTIONS.md#common-syntaxtex201-201--e127--suggested-by-codex).

~~~diff
-for the maximally tupled form should be introduced
+for the maximally tupled form
~~~

#### R219

[common-syntax.tex, line 207, column 78](../common-syntax.tex#L207) · Codex editorial edit. Review [E128](../WORDING_SUGGESTIONS.md#common-syntaxtex207-207--e128--suggested-by-codex).

~~~diff
-the absence of whitespace between name and opening parenthesis
+the absence of whitespace between the name and the opening parenthesis
~~~

#### R220

[common-syntax.tex, line 207, column 143](../common-syntax.tex#L207) · Codex editorial edit. Review [E128](../WORDING_SUGGESTIONS.md#common-syntaxtex207-207--e128--suggested-by-codex).

~~~diff
-In particular the pair constructor
+In particular, the pair constructor
~~~

#### R221

[common-syntax.tex, line 209, column 182](../common-syntax.tex#L209) · Grazie flagged “relaton” as a spelling error. Codex supplied the replacement below. Review [E129](../WORDING_SUGGESTIONS.md#common-syntaxtex209-209--e129--suggested-by-codex).

~~~diff
-relaton
+relation
~~~

#### R222

[common-syntax.tex, line 211, column 3](../common-syntax.tex#L211) · Codex editorial edit. Review [E130](../WORDING_SUGGESTIONS.md#common-syntaxtex211-211--e130--suggested-by-codex).

~~~diff
-Operator signature can provide
+An operator signature can provide
~~~

#### R223

[common-syntax.tex, line 238, column 674](../common-syntax.tex#L238) · Codex editorial edit. Review [E131](../WORDING_SUGGESTIONS.md#common-syntaxtex238-238--e131--suggested-by-codex).

~~~diff
-are also allowed limit the context
+are also allowed to limit the context
~~~

#### R224

[common-syntax.tex, line 238, column 1041](../common-syntax.tex#L238) · Codex editorial edit. Review [E131](../WORDING_SUGGESTIONS.md#common-syntaxtex238-238--e131--suggested-by-codex).

~~~diff
-within possibilities of ambient typechecker
+within the limits of the ambient typechecker
~~~

#### R225

[common-syntax.tex, line 238, column 1133](../common-syntax.tex#L238) · Codex editorial edit. Review [E131](../WORDING_SUGGESTIONS.md#common-syntaxtex238-238--e131--suggested-by-codex).

~~~diff
-This allows to embed really special DSL such as language for
+This allows us to embed specialized languages for
~~~

#### R226

[common-syntax.tex, line 238, column 1194](../common-syntax.tex#L238) · Codex editorial edit. Review [E132](../WORDING_SUGGESTIONS.md#common-syntaxtex238-238--e132--suggested-by-codex).

~~~diff
-FGPA programming
+FPGA programming
~~~

#### R227

[common-syntax.tex, line 238, column 1321](../common-syntax.tex#L238) · Grazie identified “Euclidean” as the usual capitalization of the adjective. Review [E133](../WORDING_SUGGESTIONS.md#common-syntaxtex238-238--e133--suggested-by-grazie).

~~~diff
-euclidean
+Euclidean
~~~

#### R228

[common-syntax.tex, line 238, column 1418](../common-syntax.tex#L238) · Codex editorial edit. Review [E131](../WORDING_SUGGESTIONS.md#common-syntaxtex238-238--e131--suggested-by-codex).

~~~diff
-so that value from the outside world can be injected
+so that values from the outside world can be injected
~~~

#### R229

[common-syntax.tex, line 244, column 3](../common-syntax.tex#L244) · Codex editorial edit. Review [E134](../WORDING_SUGGESTIONS.md#common-syntaxtex244-244--e134--suggested-by-codex).

~~~diff
-Some literals can be also made into patterns.
+Some literals can also serve as patterns.
~~~

#### R230

[common-syntax.tex, line 257, column 3](../common-syntax.tex#L257) · Codex editorial edit. Review [E135](../WORDING_SUGGESTIONS.md#common-syntaxtex257-257--e135--suggested-by-codex).

~~~diff
-Freshness sigil should be rendered
+The freshness sigil should be rendered
~~~

#### R231

[common-syntax.tex, line 257, column 41](../common-syntax.tex#L257) · Selected from a DeepL Write response. Review [E135](../WORDING_SUGGESTIONS.md#common-syntaxtex257-257--e135--suggested-by-codex).

~~~diff
-underlining
+an underline
~~~

#### R232

[common-syntax.tex, line 259, column 3](../common-syntax.tex#L259) · Codex editorial edit. Review [E136](../WORDING_SUGGESTIONS.md#common-syntaxtex259-259--e136--suggested-by-codex).

~~~diff
-A special type of patterns are the
+One special class of patterns consists of
~~~

#### R233

[common-syntax.tex, line 259, column 38](../common-syntax.tex#L259) · Grazie flagged “tupple” as a spelling error. Codex supplied the replacement below. Review [E137](../WORDING_SUGGESTIONS.md#common-syntaxtex259-259--e137--suggested-by-codex).

~~~diff
-tupple
+tuple
~~~

#### R234

[common-syntax.tex, line 275, column 3](../common-syntax.tex#L275) · Codex editorial edit. Review [E138](../WORDING_SUGGESTIONS.md#common-syntaxtex275-275--e138--suggested-by-codex).

~~~diff
-Note, that binders
+Note that binders
~~~

#### R235

[common-syntax.tex, line 275, column 150](../common-syntax.tex#L275) · Codex editorial edit. Review [E138](../WORDING_SUGGESTIONS.md#common-syntaxtex275-275--e138--suggested-by-codex).

~~~diff
-in all scopes they are used
+in all scopes where they are used
~~~

#### R236

[common-syntax.tex, line 277, column 3](../common-syntax.tex#L277) · Codex editorial edit. Review [E139](../WORDING_SUGGESTIONS.md#common-syntaxtex277-277--e139--suggested-by-codex).

~~~diff
-For special mathematical notations arglist
+For special mathematical notations, the argument list
~~~

#### R237

[common-syntax.tex, line 277, column 46](../common-syntax.tex#L277) · Grazie flagged the verb form “be contain”. Codex supplied the repair. Review [E139](../WORDING_SUGGESTIONS.md#common-syntaxtex277-277--e139--suggested-by-codex).

~~~diff
-can be contain
+can contain
~~~

#### R238

[common-syntax.tex, line 277, column 366](../common-syntax.tex#L277) · Codex editorial edit. Review [E140](../WORDING_SUGGESTIONS.md#common-syntaxtex277-277--e140--suggested-by-codex).

~~~diff
-a boolean expression containing
+a Boolean expression containing
~~~

#### R239

[common-syntax.tex, line 277, column 427](../common-syntax.tex#L277) · Codex editorial edit. Review [E139](../WORDING_SUGGESTIONS.md#common-syntaxtex277-277--e139--suggested-by-codex).

~~~diff
-types of which are known in advance
+whose types are known in advance
~~~

#### R240

[common-syntax.tex, line 279, column 120](../common-syntax.tex#L279) · Codex editorial edit. Review [E141](../WORDING_SUGGESTIONS.md#common-syntaxtex279-279--e141--suggested-by-codex).

~~~diff
-It means expression
+This means that the expression
~~~

#### R241

[common-syntax.tex, line 279, column 166](../common-syntax.tex#L279) · Codex editorial edit. Review [E141](../WORDING_SUGGESTIONS.md#common-syntaxtex279-279--e141--suggested-by-codex).

~~~diff
-in a context extended by namespace
+in a context extended by the namespace
~~~

#### R242

[common-syntax.tex, line 279, column 273](../common-syntax.tex#L279) · Codex editorial edit. Review [E141](../WORDING_SUGGESTIONS.md#common-syntaxtex279-279--e141--suggested-by-codex).

~~~diff
-For infix operators there is a special notation
+For infix operators, there is a special notation
~~~

#### R243

[common-syntax.tex, line 279, column 429](../common-syntax.tex#L279) · Codex editorial edit. Review [E141](../WORDING_SUGGESTIONS.md#common-syntaxtex279-279--e141--suggested-by-codex).

~~~diff
-In the case, the namespace was already imported
+If the namespace has already been imported
~~~

#### R244

[common-syntax.tex, line 279, column 505](../common-syntax.tex#L279) · Codex editorial edit. Review [E141](../WORDING_SUGGESTIONS.md#common-syntaxtex279-279--e141--suggested-by-codex).

~~~diff
-can be used as prefix with
+can be used as a prefix with
~~~

#### R245

[common-syntax.tex, line 281, column 427](../common-syntax.tex#L281) · Codex editorial edit. Review [E142](../WORDING_SUGGESTIONS.md#common-syntaxtex281-281--e142--suggested-by-codex).

~~~diff
-It's instantiation can be postponed
+Its instantiation can be postponed
~~~

#### R246

[common-syntax.tex, line 283, column 22](../common-syntax.tex#L283) · Codex editorial edit. Review [E143](../WORDING_SUGGESTIONS.md#common-syntaxtex283-283--e143--suggested-by-codex).

~~~diff
-can have either eager or weak
+can have either an eager or a weak
~~~

#### R247

[common-syntax.tex, line 283, column 52](../common-syntax.tex#L283) · Grazie flagged “insertment” as a spelling error. Codex supplied the replacement below. Review [E143](../WORDING_SUGGESTIONS.md#common-syntaxtex283-283--e143--suggested-by-codex).

~~~diff
-insertment
+insertion
~~~

#### R248

[common-syntax.tex, line 289, column 36](../common-syntax.tex#L289) · Codex editorial edit. Review [E144](../WORDING_SUGGESTIONS.md#common-syntaxtex289-289--e144--suggested-by-codex).

~~~diff
-Arend language
+the Arend language
~~~

#### R249

[common-syntax.tex, line 289, column 99](../common-syntax.tex#L289) · Codex editorial edit. Review [E144](../WORDING_SUGGESTIONS.md#common-syntaxtex289-289--e144--suggested-by-codex).

~~~diff
-indeed just restatement of existing syntax
+a restatement of the existing syntax
~~~

#### R250

[common-syntax.tex, line 289, column 194](../common-syntax.tex#L289) · Grazie flagged the apostrophe as an unpaired symbol. Codex supplied the possessive form. Review [E145](../WORDING_SUGGESTIONS.md#common-syntaxtex289-289--e145--suggested-by-codex).

~~~diff
-Arend' native
+Arend’s native
~~~

#### R251

[common-syntax.tex, line 322, column 101](../common-syntax.tex#L322) · Codex editorial edit. Review [E146](../WORDING_SUGGESTIONS.md#common-syntaxtex322-322--e146--suggested-by-codex).

~~~diff
-and thus the whole file the content of the given module
+so that the whole file is the body of the module
~~~

#### R252

[common-syntax.tex, line 397, column 1](../common-syntax.tex#L397) · Codex editorial edit. Review [E147](../WORDING_SUGGESTIONS.md#common-syntaxtex397-397--e147--suggested-by-codex).

~~~diff
-Note however, that due to availability
+Note, however, that due to the availability
~~~

#### R253

[common-syntax.tex, line 397, column 103](../common-syntax.tex#L397) · Codex editorial edit. Review [E147](../WORDING_SUGGESTIONS.md#common-syntaxtex397-397--e147--suggested-by-codex).

~~~diff
-large fraction of (maybe even all)
+a large fraction of (perhaps even all)
~~~

#### R254

[common-syntax.tex, line 399, column 1](../common-syntax.tex#L399) · Grazie flagged “novelity” as a spelling error. Codex supplied the replacement below. Review [E148](../WORDING_SUGGESTIONS.md#common-syntaxtex399-399--e148--suggested-by-codex).

~~~diff
-The novelity of Arend are conditions
+Arend’s novelty lies in its conditions
~~~

#### R255

[common-syntax.tex, line 399, column 150](../common-syntax.tex#L399) · Codex editorial edit. Review [E148](../WORDING_SUGGESTIONS.md#common-syntaxtex399-399--e148--suggested-by-codex).

~~~diff
-with optional argument listing
+with an optional argument listing
~~~

#### R256

[common-syntax.tex, line 425, column 130](../common-syntax.tex#L425) · Grazie flagged “annotaton” as a spelling error. Codex supplied the replacement below. Review [E149](../WORDING_SUGGESTIONS.md#common-syntaxtex425-425--e149--suggested-by-codex).

~~~diff
-annotaton
+annotation
~~~

#### R257

[common-syntax.tex, line 425, column 147](../common-syntax.tex#L425) · Codex editorial edit. Review [E150](../WORDING_SUGGESTIONS.md#common-syntaxtex425-425--e150--suggested-by-codex).

~~~diff
-the so called classifying field
+the so-called classifying field
~~~

#### R258

[common-syntax.tex, line 427, column 1](../common-syntax.tex#L427) · Codex editorial edit. Review [E151](../WORDING_SUGGESTIONS.md#common-syntaxtex427-427--e151--suggested-by-codex).

~~~diff
-For instance definitions we propose to use the name of the class as the keyword
+In an instance definition, we propose using the class name as the keyword
~~~

#### R259

[common-syntax.tex, line 437, column 1](../common-syntax.tex#L437) · Codex supplied this opening after DeepL Write rephrased the sentence beginning “The syntax for coercions and level enforcement”. Review [E152](../WORDING_SUGGESTIONS.md#common-syntaxtex437-437--e152--suggested-by-codex).

~~~diff
-Syntax for␠
+The syntax for␠
~~~

#### R260

[common-syntax.tex, line 437, column 12](../common-syntax.tex#L437) · Grazie flagged “coersions” as a spelling error. Codex supplied the replacement below. Review [E153](../WORDING_SUGGESTIONS.md#common-syntaxtex437-437--e153--suggested-by-codex).

~~~diff
-coersions
+coercions
~~~

#### R261

[common-syntax.tex, line 437, column 21](../common-syntax.tex#L437) · Codex editorial edit. Review [E152](../WORDING_SUGGESTIONS.md#common-syntaxtex437-437--e152--suggested-by-codex).

~~~diff
-, level enforcement and syntax for expressions remain the same mutatis mutandis.
+, level enforcement and expressions remains the same, mutatis mutandis.
~~~

#### R262

[common-syntax.tex, line 439, column 12](../common-syntax.tex#L439) · Codex editorial edit. Review [E154](../WORDING_SUGGESTIONS.md#common-syntaxtex439-439--e154--suggested-by-codex).

~~~diff
-new definitional keyword
+a new definitional keyword
~~~

#### R263

[common-syntax.tex, line 446, column 49](../common-syntax.tex#L446) · Grazie flagged “coersions” as a spelling error. Codex supplied the replacement below. Review [E155](../WORDING_SUGGESTIONS.md#common-syntaxtex446-446--e155--suggested-by-codex).

~~~diff
-coersions
+coercions
~~~

#### R264

[common-syntax.tex, line 458, column 7](../common-syntax.tex#L458) · Codex editorial edit. Review [E156](../WORDING_SUGGESTIONS.md#common-syntaxtex458-458--e156--suggested-by-codex).

~~~diff
-Unicode subscripts parentheses
+Unicode subscript parentheses
~~~

#### R265

[common-syntax.tex, line 458, column 235](../common-syntax.tex#L458) · Codex editorial edit. Review [E156](../WORDING_SUGGESTIONS.md#common-syntaxtex458-458--e156--suggested-by-codex).

~~~diff
-subscript one is not a suffix operator
+the subscript opening parenthesis is not a suffix operator
~~~

### deps.tex

#### R266

[deps.tex, line 11, column 1](../deps.tex#L11) · Codex editorial edit. Review [E157](../WORDING_SUGGESTIONS.md#depstex11-11--e157--suggested-by-codex).

~~~diff
-External services and components can be framed global singletons like this:
+Global singletons can represent external services and components.
~~~

#### R267

[deps.tex, lines 18–19, column 36](../deps.tex#L18) · Codex editorial edit. Review [E158](../WORDING_SUGGESTIONS.md#depstex17-19--e158--suggested-by-codex).

~~~diff
-With this approach we have no boilerplate code whatsoever,
-but it has many drawbacks:
+This approach eliminates boilerplate,
+but it has several drawbacks:
~~~

#### R268

[deps.tex, line 21, column 62](../deps.tex#L21) · Codex editorial edit. Review [E159](../WORDING_SUGGESTIONS.md#depstex21-21--e159--suggested-by-codex).

~~~diff
-command line arguments
+command-line arguments
~~~

#### R269

[deps.tex, line 25, column 68](../deps.tex#L25) · Codex editorial edit. Review [E160](../WORDING_SUGGESTIONS.md#depstex25-29--e160--suggested-by-codex).

~~~diff
-initialises necessary singletons
+initialises the necessary singletons
~~~

#### R270

[deps.tex, line 84, column 1](../deps.tex#L84) · Codex editorial edit. Review [E161](../WORDING_SUGGESTIONS.md#depstex84-84--e161--suggested-by-codex).

~~~diff
-// Inspired by Resource::Silo by
+The syntax draws on Resource::Silo by
~~~

### confinement.tex

#### R271

[confinement.tex, line 95, column 28](../confinement.tex#L95) · Grazie flagged “polymoprhic” as a spelling error. Codex supplied the replacement below. Review [E162](../WORDING_SUGGESTIONS.md#confinementtex95-95--e162--suggested-by-codex).

~~~diff
-polymoprhic
+polymorphic
~~~

#### R272

[confinement.tex, line 103, column 91](../confinement.tex#L103) · Selected from a DeepL Write response. Review [E163](../WORDING_SUGGESTIONS.md#confinementtex103-105--e163--suggested-by-codex).

~~~diff
-required
+specified
~~~

#### R273

[confinement.tex, line 146, column 42](../confinement.tex#L146) · Codex editorial edit. Review [E164](../WORDING_SUGGESTIONS.md#confinementtex145-146--e164--suggested-by-codex).

~~~diff
-overhead-free analogs of Java synchronized methods
+overhead-free counterparts of Java’s synchronized methods
~~~

#### R274

[confinement.tex, line 289, column 1](../confinement.tex#L289) · Codex editorial edit. Review [E165](../WORDING_SUGGESTIONS.md#confinementtex289-293--e165--suggested-by-codex).

~~~diff
-Both methods are transition methods, that is they
+Both methods are transition methods. In other words, they
~~~

#### R275

[confinement.tex, line 291, column 1](../confinement.tex#L291) · Codex editorial edit. Review [E165](../WORDING_SUGGESTIONS.md#confinementtex289-293--e165--suggested-by-codex).

~~~diff
-the method does not only finish the stage it belongs to, but also
+the method finishes its current stage and
~~~

#### R276

[confinement.tex, line 291, column 79](../confinement.tex#L291) · Codex editorial edit. Review [E165](../WORDING_SUGGESTIONS.md#confinementtex289-293--e165--suggested-by-codex).

~~~diff
-it by the stage
+the stage
~~~

#### R277

[confinement.tex, line 292, column 1](../confinement.tex#L292) · Codex editorial edit. Review [E165](../WORDING_SUGGESTIONS.md#confinementtex289-293--e165--suggested-by-codex).

~~~diff
-`AwaitsBody` after execution
+`AwaitsBody` for it after execution
~~~

#### R278

[confinement.tex, line 292, column 46](../confinement.tex#L292) · Codex editorial edit. Review [E165](../WORDING_SUGGESTIONS.md#confinementtex289-293--e165--suggested-by-codex).

~~~diff
-simply finishes the stage it belongs to leaving the bare
+finishes its current stage, leaving the bare
~~~

#### R279

[confinement.tex, line 293, column 8](../confinement.tex#L293) · Codex editorial edit. Review [E165](../WORDING_SUGGESTIONS.md#confinementtex289-293--e165--suggested-by-codex).

~~~diff
-object which only provides non-stage specific members inherited from `Tag`
+object with only those members inherited from `Tag` that are not stage-specific
~~~

#### R280

[confinement.tex, line 309, column 43](../confinement.tex#L309) · Codex editorial edit. Review [E166](../WORDING_SUGGESTIONS.md#confinementtex309-313--e166--suggested-by-codex).

~~~diff
-can be also used
+can also be used
~~~

#### R281

[confinement.tex, line 370, column 50](../confinement.tex#L370) · Selected from a DeepL Write response. The same response supplied [R282](#r282). Review [E167](../WORDING_SUGGESTIONS.md#confinementtex369-371--e167--suggested-by-codex).

~~~diff
-bit
+little
~~~

#### R282

[confinement.tex, line 370, column 59](../confinement.tex#L370) · Selected from a DeepL Write response. The same response supplied [R281](#r281). Review [E167](../WORDING_SUGGESTIONS.md#confinementtex369-371--e167--suggested-by-codex).

~~~diff
-hustle,
+effort,
~~~

### objects-nominal.tex

#### R284

[objects-nominal.tex, line 92, column 1](../objects-nominal.tex#L92) · Codex editorial edit. Review [E168](../WORDING_SUGGESTIONS.md#objects-nominaltex92-94--e168--suggested-by-codex).

~~~diff
-Kotlin already provides a contract called
+Kotlin provides the contract
~~~

#### R285

[objects-nominal.tex, lines 92–93, column 58](../objects-nominal.tex#L92) · Codex editorial edit. Review [E168](../WORDING_SUGGESTIONS.md#objects-nominaltex92-94--e168--suggested-by-codex).

~~~diff
-which allows declaring that a parameter
-lambda is invoked in place
+which lets a function declare that it
+invokes a lambda parameter in place
~~~

#### R286

[objects-nominal.tex, lines 112–113, column 39](../objects-nominal.tex#L112) · Codex editorial edit. Review [E169](../WORDING_SUGGESTIONS.md#objects-nominaltex110-114--e169--suggested-by-codex).

~~~diff
-In fact, inplace arguments can be used only for method
-invocations
+We can use inplace arguments only for method
+invocations
~~~

#### R287

[objects-nominal.tex, line 113, column 50](../objects-nominal.tex#L113) · Codex editorial edit. Review [E169](../WORDING_SUGGESTIONS.md#objects-nominaltex110-114--e169--suggested-by-codex).

~~~diff
-or passed on as inplace arguments. We rule out
+or pass them on as inplace arguments. This rules out
~~~

#### R288

[objects-nominal.tex, line 114, column 35](../objects-nominal.tex#L114) · Codex editorial edit. Review [E169](../WORDING_SUGGESTIONS.md#objects-nominaltex110-114--e169--suggested-by-codex).

~~~diff
-as desired, but unfortunately, we also rule out concurrency:
+as intended, but also rules out concurrency:
~~~

#### R289

[objects-nominal.tex, lines 132–133, column 34](../objects-nominal.tex#L132) · Codex editorial edit. Review [E170](../WORDING_SUGGESTIONS.md#objects-nominaltex131-133--e170--suggested-by-codex).

~~~diff
-The invocation `it.println(…)` is still safe because it does not
-outlive the enclosing `coroutineScope`. But how can we make the compiler see this fact?
+The call to `it.println(…)` is safe because the literal stays within the enclosing `coroutineScope`. How can the compiler check this?
~~~

#### R290

[objects-nominal.tex, lines 135–136, column 1](../objects-nominal.tex#L135) · Codex editorial edit. Review [E171](../WORDING_SUGGESTIONS.md#objects-nominaltex135-139--e171--suggested-by-codex).

[W047](../WORDING_SUGGESTIONS.md#objects-nominaltex135-139--w047--suggested-by-grazie) removes “of” in “outside of” later in the paragraph.

~~~diff
-This form of confinement can be expressed using member classes and interfaces. Kotlin features
-their half-hearted form, the inner classes.
+Member classes and interfaces can express this confinement. Kotlin’s inner classes provide
+partial support.
~~~

#### R291

[objects-nominal.tex, line 141, column 1](../objects-nominal.tex#L141) · Codex editorial edit. Review [E172](../WORDING_SUGGESTIONS.md#objects-nominaltex141-146--e172--suggested-by-codex).

~~~diff
-Now if
+Now, if
~~~

#### R292

[objects-nominal.tex, line 150, column 37](../objects-nominal.tex#L150) · Selected from a DeepL Write response. Review [E173](../WORDING_SUGGESTIONS.md#objects-nominaltex150-150--e173--suggested-by-codex).

~~~diff
-the
~~~

#### R293

[objects-nominal.tex, lines 185–186, column 50](../objects-nominal.tex#L185) · Grazie suggested checking the comma before “and”. Codex split the sentence and rewrote the second clause. Review [E174](../WORDING_SUGGESTIONS.md#objects-nominaltex185-187--e174--suggested-by-codex).

~~~diff
-used solely for type checking and it can only be
-used
+used solely for type checking. It can only
+appear
~~~

#### R294

[objects-nominal.tex, lines 203–204, column 1](../objects-nominal.tex#L203) · Codex editorial edit. Review [E175](../WORDING_SUGGESTIONS.md#objects-nominaltex203-207--e175--suggested-by-codex).

~~~diff
-Type members were first introduced into mainstream programming by Scala, and had a pretty
-bad reputation ever since.
+Scala introduced type members into mainstream programming, and they have had a poor
+reputation ever since.
~~~

#### R295

[objects-nominal.tex, lines 211–212, column 29](../objects-nominal.tex#L211) · Codex editorial edit. Review [E176](../WORDING_SUGGESTIONS.md#objects-nominaltex209-214--e176--suggested-by-codex).

~~~diff
-It does not only reduce the mental burden, but is also more
-future-proof
+This restriction reduces the mental burden and makes the
+design more future-proof
~~~

#### R301

[objects-nominal.tex, line 538, column 13](../objects-nominal.tex#L538) · Codex editorial edit. Review [E177](../WORDING_SUGGESTIONS.md#objects-nominaltex538-538--e177--suggested-by-codex).

~~~diff
-can be also used
+can also be used
~~~

<a id="edits-represented-in-the-checklist"></a>

## Edits represented in the original service checklist

### objects.tex

#### R016

[objects.tex, line 198, column 1](../objects.tex#L198) · Selected from a DeepL Write response. Review [W003](../WORDING_SUGGESTIONS.md#objectstex198-198--w003--suggested-by-deepl-write).

The same edit appears in [W003](../WORDING_SUGGESTIONS.md#objectstex198-198--w003--suggested-by-deepl-write).

~~~diff
-Let us consider
+Consider
~~~

#### R018

[objects.tex, line 446, column 1](../objects.tex#L446) · Selected from a DeepL Write response. The same response supplied [R019](#r019). Review [W005](../WORDING_SUGGESTIONS.md#objectstex446-446--w005--suggested-by-deepl-write).

The same edit appears in [W005](../WORDING_SUGGESTIONS.md#objectstex446-446--w005--suggested-by-deepl-write).

~~~diff
-In many cases, parallel
+Parallel
~~~

#### R019

[objects.tex, line 446, column 63](../objects.tex#L446) · Selected from a DeepL Write response. The same response supplied [R018](#r018). Review [W005](../WORDING_SUGGESTIONS.md#objectstex446-446--w005--suggested-by-deepl-write).

The same edit appears in [W005](../WORDING_SUGGESTIONS.md#objectstex446-446--w005--suggested-by-deepl-write).

~~~diff
+often␠
~~~

### meta.tex

#### R027

[meta.tex, line 55, column 1](../meta.tex#L55) · Selected from a DeepL Write response. Review [W008](../WORDING_SUGGESTIONS.md#metatex55-55--w008--suggested-by-deepl-write).

The same edit appears in [W008](../WORDING_SUGGESTIONS.md#metatex55-55--w008--suggested-by-deepl-write).

~~~diff
-Intended
+The intended
~~~

### typeclasses.tex

#### R040

[typeclasses.tex, line 81, column 18](../typeclasses.tex#L81) · Selected from a DeepL Write response. Review [W009](../WORDING_SUGGESTIONS.md#typeclassestex81-81--w009--suggested-by-deepl-write).

The same edit appears in [W009](../WORDING_SUGGESTIONS.md#typeclassestex81-81--w009--suggested-by-deepl-write).

~~~diff
-perfectly suited to express
+ideal for expressing
~~~

#### R042

[typeclasses.tex, line 94, column 36](../typeclasses.tex#L94) · Codex editorial edit. Review [E031](../WORDING_SUGGESTIONS.md#typeclassestex93-94--e031--suggested-by-codex) or [W010](../WORDING_SUGGESTIONS.md#typeclassestex93-94--w010--suggested-by-deepl-write).

[W010](../WORDING_SUGGESTIONS.md#typeclassestex93-94--w010--suggested-by-deepl-write) includes the earlier phrase “at the call site” within a longer rewrite.

~~~diff
-on the call site
+at the call site
~~~

#### R043

[typeclasses.tex, line 101, column 16](../typeclasses.tex#L101) · Codex editorial edit. Review [E032](../WORDING_SUGGESTIONS.md#typeclassestex101-101--e032--suggested-by-codex) or [W011](../WORDING_SUGGESTIONS.md#typeclassestex101-101--w011--suggested-by-deepl-write).

[W011](../WORDING_SUGGESTIONS.md#typeclassestex101-101--w011--suggested-by-deepl-write) includes the earlier phrase “as a field modifier” within a revised heading.

~~~diff
-as field a modifier
+as a field modifier
~~~

### literate.tex

#### R049

[literate.tex, line 18, column 1](../literate.tex#L18) · Selected from a DeepL Write response. The same response supplied [R050](#r050), [R051](#r051), [R052](#r052). Review [W012](../WORDING_SUGGESTIONS.md#literatetex18-18--w012--suggested-by-deepl-write).

The same edit appears in [W012](../WORDING_SUGGESTIONS.md#literatetex18-18--w012--suggested-by-deepl-write).

~~~diff
-Sticking to
+Adopting
~~~

#### R050

[literate.tex, line 18, column 35](../literate.tex#L18) · Selected from a DeepL Write response. The same response supplied [R049](#r049), [R051](#r051), [R052](#r052). Review [W012](../WORDING_SUGGESTIONS.md#literatetex18-18--w012--suggested-by-deepl-write).

The same edit appears in [W012](../WORDING_SUGGESTIONS.md#literatetex18-18--w012--suggested-by-deepl-write).

~~~diff
-in
+from
~~~

#### R051

[literate.tex, line 18, column 64](../literate.tex#L18) · Selected from a DeepL Write response. The same response supplied [R049](#r049), [R050](#r050), [R052](#r052). Review [W012](../WORDING_SUGGESTIONS.md#literatetex18-18--w012--suggested-by-deepl-write).

The checklist deletes the same wording and absorbs one adjacent space. [W012](../WORDING_SUGGESTIONS.md#literatetex18-18--w012--suggested-by-deepl-write)

~~~diff
-adopting
~~~

#### R052

[literate.tex, line 18, column 138](../literate.tex#L18) · Selected from a DeepL Write response. The same response supplied [R049](#r049), [R050](#r050), [R051](#r051). Review [W012](../WORDING_SUGGESTIONS.md#literatetex18-18--w012--suggested-by-deepl-write).

The same edit appears in [W012](../WORDING_SUGGESTIONS.md#literatetex18-18--w012--suggested-by-deepl-write).

~~~diff
-approachable for
+accessible to
~~~

#### R065

[literate.tex, line 105, column 119](../literate.tex#L105) · Selected from a DeepL Write response. The same response supplied [R066](#r066), [R067](#r067), [R068](#r068). Review [W013](../WORDING_SUGGESTIONS.md#literatetex105-105--w013--suggested-by-deepl-write).

The checklist deletes the same wording and absorbs one adjacent space. [W013](../WORDING_SUGGESTIONS.md#literatetex105-105--w013--suggested-by-deepl-write)

~~~diff
-very
~~~

#### R066

[literate.tex, line 105, column 141](../literate.tex#L105) · Selected from a DeepL Write response. The same response supplied [R065](#r065), [R067](#r067), [R068](#r068). Review [W013](../WORDING_SUGGESTIONS.md#literatetex105-105--w013--suggested-by-deepl-write).

The checklist deletes the same wording and absorbs one adjacent space. [W013](../WORDING_SUGGESTIONS.md#literatetex105-105--w013--suggested-by-deepl-write)

~~~diff
-either
~~~

#### R067

[literate.tex, line 105, column 157](../literate.tex#L105) · Selected from a DeepL Write response. The same response supplied [R065](#r065), [R066](#r066), [R068](#r068). Review [W013](../WORDING_SUGGESTIONS.md#literatetex105-105--w013--suggested-by-deepl-write).

The same edit appears in [W013](../WORDING_SUGGESTIONS.md#literatetex105-105--w013--suggested-by-deepl-write).

~~~diff
+either␠
~~~

#### R068

[literate.tex, line 105, column 198](../literate.tex#L105) · Selected from a DeepL Write response. The same response supplied [R065](#r065), [R066](#r066), [R067](#r067). Review [W013](../WORDING_SUGGESTIONS.md#literatetex105-105--w013--suggested-by-deepl-write).

The checklist deletes the same wording and absorbs one adjacent space. [W013](../WORDING_SUGGESTIONS.md#literatetex105-105--w013--suggested-by-deepl-write)

~~~diff
-into
~~~

### families.tex

#### R097

[families.tex, line 46, column 14](../families.tex#L46) · Selected from a DeepL Write response. The same response supplied [R098](#r098). Review [W014](../WORDING_SUGGESTIONS.md#familiestex46-46--w014--suggested-by-deepl-write).

The same edit appears in [W014](../WORDING_SUGGESTIONS.md#familiestex46-46--w014--suggested-by-deepl-write).

~~~diff
-usual
+standard
~~~

#### R098

[families.tex, line 46, column 44](../families.tex#L46) · Selected from a DeepL Write response. The same response supplied [R097](#r097). Review [W014](../WORDING_SUGGESTIONS.md#familiestex46-46--w014--suggested-by-deepl-write).

The same edit appears in [W014](../WORDING_SUGGESTIONS.md#familiestex46-46--w014--suggested-by-deepl-write).

~~~diff
+the␠
~~~

### distributed.tex

#### R109

[distributed.tex, line 15, column 251](../distributed.tex#L15) · Codex editorial edit. Review [W016](../WORDING_SUGGESTIONS.md#distributedtex15-15--w016--suggested-by-grazie).

The same edit appears in [W016](../WORDING_SUGGESTIONS.md#distributedtex15-15--w016--suggested-by-grazie).

~~~diff
-running inside of the labeled block
+running inside the labeled block
~~~

#### R114

[distributed.tex, line 68, column 14](../distributed.tex#L68) · Selected from a DeepL Write response. The same response supplied [R115](#r115). Review [W017](../WORDING_SUGGESTIONS.md#distributedtex68-68--w017--suggested-by-deepl-write).

The same edit appears in [W017](../WORDING_SUGGESTIONS.md#distributedtex68-68--w017--suggested-by-deepl-write).

~~~diff
-is a simultaneous definition of
+simultaneously defines
~~~

#### R115

[distributed.tex, line 68, column 73](../distributed.tex#L68) · Selected from a DeepL Write response. The same response supplied [R114](#r114). Review [W017](../WORDING_SUGGESTIONS.md#distributedtex68-68--w017--suggested-by-deepl-write).

The same edit appears in [W017](../WORDING_SUGGESTIONS.md#distributedtex68-68--w017--suggested-by-deepl-write).

~~~diff
-common body:
+shared body.
~~~

#### R116

[distributed.tex, line 87, column 44](../distributed.tex#L87) · Selected from a DeepL Write response. Review [W018](../WORDING_SUGGESTIONS.md#distributedtex87-87--w018--suggested-by-deepl-write).

The same edit appears in [W018](../WORDING_SUGGESTIONS.md#distributedtex87-87--w018--suggested-by-deepl-write).

~~~diff
-to:
+to the following:
~~~

#### R117

[distributed.tex, line 110, column 1](../distributed.tex#L110) · Selected from a DeepL Write response. The same response supplied [R118](#r118), [R119](#r119). Review [W019](../WORDING_SUGGESTIONS.md#distributedtex110-110--w019--suggested-by-deepl-write).

The same edit appears in [W019](../WORDING_SUGGESTIONS.md#distributedtex110-110--w019--suggested-by-deepl-write).

~~~diff
-To give an
+For
~~~

#### R118

[distributed.tex, line 110, column 21](../distributed.tex#L110) · Selected from a DeepL Write response. The same response supplied [R117](#r117), [R119](#r119). Review [W019](../WORDING_SUGGESTIONS.md#distributedtex110-110--w019--suggested-by-deepl-write).

The checklist deletes the same wording and absorbs one adjacent space. [W019](../WORDING_SUGGESTIONS.md#distributedtex110-110--w019--suggested-by-deepl-write)

~~~diff
-let us
~~~

#### R119

[distributed.tex, line 110, column 37](../distributed.tex#L110) · Selected from a DeepL Write response. The same response supplied [R117](#r117), [R118](#r118). Review [W019](../WORDING_SUGGESTIONS.md#distributedtex110-110--w019--suggested-by-deepl-write).

The same edit appears in [W019](../WORDING_SUGGESTIONS.md#distributedtex110-110--w019--suggested-by-deepl-write).

~~~diff
-a
+the following
~~~

### lifecycle-safety.tex

#### R130

[lifecycle-safety.tex, line 15, column 4](../lifecycle-safety.tex#L15) · Selected from a DeepL Write response. The same response supplied [R131](#r131), [R132](#r132), [R133](#r133). Review [W021](../WORDING_SUGGESTIONS.md#lifecycle-safetytex15-15--w021--suggested-by-deepl-write).

The same edit appears in [W021](../WORDING_SUGGESTIONS.md#lifecycle-safetytex15-15--w021--suggested-by-deepl-write).

~~~diff
-showcase
+illustrate
~~~

#### R131

[lifecycle-safety.tex, line 15, column 24](../lifecycle-safety.tex#L15) · Selected from a DeepL Write response. The same response supplied [R130](#r130), [R132](#r132), [R133](#r133). Review [W021](../WORDING_SUGGESTIONS.md#lifecycle-safetytex15-15--w021--suggested-by-deepl-write).

The checklist deletes the same wording and absorbs one adjacent space. [W021](../WORDING_SUGGESTIONS.md#lifecycle-safetytex15-15--w021--suggested-by-deepl-write)

~~~diff
-let us
~~~

#### R132

[lifecycle-safety.tex, line 15, column 75](../lifecycle-safety.tex#L15) · Selected from a DeepL Write response. The same response supplied [R130](#r130), [R131](#r131), [R133](#r133). Review [W021](../WORDING_SUGGESTIONS.md#lifecycle-safetytex15-15--w021--suggested-by-deepl-write).

The same edit appears in [W021](../WORDING_SUGGESTIONS.md#lifecycle-safetytex15-15--w021--suggested-by-deepl-write).

~~~diff
-filled,
+filled
~~~

#### R133

[lifecycle-safety.tex, line 15, column 87](../lifecycle-safety.tex#L15) · Selected from a DeepL Write response. The same response supplied [R130](#r130), [R131](#r131), [R132](#r132). Review [W021](../WORDING_SUGGESTIONS.md#lifecycle-safetytex15-15--w021--suggested-by-deepl-write).

The same edit appears in [W021](../WORDING_SUGGESTIONS.md#lifecycle-safetytex15-15--w021--suggested-by-deepl-write).

~~~diff
-iterated:
+iterated over.
~~~

#### R134

[lifecycle-safety.tex, line 79, column 48](../lifecycle-safety.tex#L79) · Selected from a DeepL Write response. The same response supplied [R135](#r135). Review [W022](../WORDING_SUGGESTIONS.md#lifecycle-safetytex79-79--w022--suggested-by-deepl-write).

The same edit appears in [W022](../WORDING_SUGGESTIONS.md#lifecycle-safetytex79-79--w022--suggested-by-deepl-write).

~~~diff
-carries
+has
~~~

#### R135

[lifecycle-safety.tex, line 79, column 125](../lifecycle-safety.tex#L79) · Selected from a DeepL Write response. The same response supplied [R134](#r134). Review [W022](../WORDING_SUGGESTIONS.md#lifecycle-safetytex79-79--w022--suggested-by-deepl-write).

The same edit appears in [W022](../WORDING_SUGGESTIONS.md#lifecycle-safetytex79-79--w022--suggested-by-deepl-write).

~~~diff
-as
+which is
~~~

#### R147

[lifecycle-safety.tex, line 227, column 50](../lifecycle-safety.tex#L227) · Grazie suggested a comma after “Thus”. Review [W026](../WORDING_SUGGESTIONS.md#lifecycle-safetytex227-227--w026--suggested-by-grazie).

The same edit appears in [W026](../WORDING_SUGGESTIONS.md#lifecycle-safetytex227-227--w026--suggested-by-grazie).

~~~diff
-Thus if we make
+Thus, if we make
~~~

#### R148

[lifecycle-safety.tex, line 250, column 1](../lifecycle-safety.tex#L250) · Selected from a DeepL Write response. The same response supplied [R149](#r149), [R150](#r150). Review [W027](../WORDING_SUGGESTIONS.md#lifecycle-safetytex250-250--w027--suggested-by-deepl-write).

The same edit appears in [W027](../WORDING_SUGGESTIONS.md#lifecycle-safetytex250-250--w027--suggested-by-deepl-write).

~~~diff
-For a more concise implicit form, the
+The existing Kotlin
~~~

#### R149

[lifecycle-safety.tex, line 250, column 46](../lifecycle-safety.tex#L250) · Selected from a DeepL Write response. The same response supplied [R148](#r148), [R150](#r150). Review [W027](../WORDING_SUGGESTIONS.md#lifecycle-safetytex250-250--w027--suggested-by-deepl-write).

The checklist deletes the same wording and absorbs one adjacent space. [W027](../WORDING_SUGGESTIONS.md#lifecycle-safetytex250-250--w027--suggested-by-deepl-write)

~~~diff
-already existing in Kotlin
~~~

#### R150

[lifecycle-safety.tex, line 250, column 106](../lifecycle-safety.tex#L250) · Selected from a DeepL Write response. The same response supplied [R148](#r148), [R149](#r149). Review [W027](../WORDING_SUGGESTIONS.md#lifecycle-safetytex250-250--w027--suggested-by-deepl-write).

The same edit appears in [W027](../WORDING_SUGGESTIONS.md#lifecycle-safetytex250-250--w027--suggested-by-deepl-write).

~~~diff
-suitable:
+suitable for a more concise implicit form.
~~~

#### R152

[lifecycle-safety.tex, line 360, column 107](../lifecycle-safety.tex#L360) · Selected from a DeepL Write response. The same response supplied [R153](#r153). Review [W030](../WORDING_SUGGESTIONS.md#lifecycle-safetytex360-360--w030--suggested-by-deepl-write).

The same edit appears in [W030](../WORDING_SUGGESTIONS.md#lifecycle-safetytex360-360--w030--suggested-by-deepl-write).

~~~diff
-way
+approach
~~~

#### R153

[lifecycle-safety.tex, line 360, column 117](../lifecycle-safety.tex#L360) · Selected from a DeepL Write response. The same response supplied [R152](#r152). Review [W030](../WORDING_SUGGESTIONS.md#lifecycle-safetytex360-360--w030--suggested-by-deepl-write).

The same edit appears in [W030](../WORDING_SUGGESTIONS.md#lifecycle-safetytex360-360--w030--suggested-by-deepl-write).

~~~diff
-frame external services and components
+treat these
~~~

#### R155

[lifecycle-safety.tex, line 368, column 18](../lifecycle-safety.tex#L368) · Selected from a DeepL Write response. Review [W031](../WORDING_SUGGESTIONS.md#lifecycle-safetytex368-368--w031--suggested-by-deepl-write).

The same edit appears in [W031](../WORDING_SUGGESTIONS.md#lifecycle-safetytex368-368--w031--suggested-by-deepl-write).

~~~diff
-happens
+occurs
~~~

### lifecycles.tex

#### R161

[lifecycles.tex, line 85, column 32](../lifecycles.tex#L85) · Selected from a DeepL Write response. Review [W033](../WORDING_SUGGESTIONS.md#lifecyclestex85-85--w033--suggested-by-deepl-write).

The same edit appears in [W033](../WORDING_SUGGESTIONS.md#lifecyclestex85-85--w033--suggested-by-deepl-write).

~~~diff
-3.
+3:
~~~

#### R169

[lifecycles.tex, line 259, column 22](../lifecycles.tex#L259) · Selected from a DeepL Write response. Review [W036](../WORDING_SUGGESTIONS.md#lifecyclestex259-259--w036--suggested-by-deepl-write).

The same edit appears in [W036](../WORDING_SUGGESTIONS.md#lifecyclestex259-259--w036--suggested-by-deepl-write).

~~~diff
-has
+supports
~~~

### common-syntax.tex

#### R197

[common-syntax.tex, line 171, column 251](../common-syntax.tex#L171) · Grazie suggested a comma after “Otherwise”. Review [W038](../WORDING_SUGGESTIONS.md#common-syntaxtex171-171--w038--suggested-by-grazie).

The same edit appears in [W038](../WORDING_SUGGESTIONS.md#common-syntaxtex171-171--w038--suggested-by-grazie).

~~~diff
-Otherwise it can be
+Otherwise, it can be
~~~

#### R199

[common-syntax.tex, line 181, column 1](../common-syntax.tex#L181) · Grazie explicitly suggested “these” for “this” before the plural noun “extensions”. Review [W039](../WORDING_SUGGESTIONS.md#common-syntaxtex177-181--w039--suggested-by-grazie).

The same edit appears in [W039](../WORDING_SUGGESTIONS.md#common-syntaxtex177-181--w039--suggested-by-grazie).

~~~diff
-With this extensions
+With these extensions
~~~

### objects-nominal.tex

#### R283

[objects-nominal.tex, line 19, column 1](../objects-nominal.tex#L19) · Selected from a DeepL Write response. Review [W045](../WORDING_SUGGESTIONS.md#objects-nominaltex18-19--w045--suggested-by-deepl-write).

The same edit appears in [W045](../WORDING_SUGGESTIONS.md#objects-nominaltex18-19--w045--suggested-by-deepl-write).

~~~diff
-providing
+that provides
~~~

#### R296

[objects-nominal.tex, line 366, column 1](../objects-nominal.tex#L366) · Selected from a DeepL Write response. The same response supplied [R297](#r297). Review [W050](../WORDING_SUGGESTIONS.md#objects-nominaltex366-366--w050--suggested-by-deepl-write).

The same edit appears in [W050](../WORDING_SUGGESTIONS.md#objects-nominaltex366-366--w050--suggested-by-deepl-write).

~~~diff
-Quite often,
+Often,
~~~

#### R297

[objects-nominal.tex, line 366, column 40](../objects-nominal.tex#L366) · Selected from a DeepL Write response. The same response supplied [R296](#r296). Review [W050](../WORDING_SUGGESTIONS.md#objects-nominaltex366-366--w050--suggested-by-deepl-write).

The checklist deletes the same wording and absorbs one adjacent space. [W050](../WORDING_SUGGESTIONS.md#objects-nominaltex366-366--w050--suggested-by-deepl-write)

~~~diff
-being
~~~

#### R298

[objects-nominal.tex, line 376, column 1](../objects-nominal.tex#L376) · Selected from a DeepL Write response. The same response supplied [R299](#r299). Review [W051](../WORDING_SUGGESTIONS.md#objects-nominaltex376-376--w051--suggested-by-deepl-write).

The same edit appears in [W051](../WORDING_SUGGESTIONS.md#objects-nominaltex376-376--w051--suggested-by-deepl-write).

~~~diff
-In many cases, parallel
+Parallel
~~~

#### R299

[objects-nominal.tex, line 376, column 63](../objects-nominal.tex#L376) · Selected from a DeepL Write response. The same response supplied [R298](#r298). Review [W051](../WORDING_SUGGESTIONS.md#objects-nominaltex376-376--w051--suggested-by-deepl-write).

The same edit appears in [W051](../WORDING_SUGGESTIONS.md#objects-nominaltex376-376--w051--suggested-by-deepl-write).

~~~diff
+often␠
~~~

#### R300

[objects-nominal.tex, line 405, column 1](../objects-nominal.tex#L405) · Selected from a DeepL Write response. Review [W052](../WORDING_SUGGESTIONS.md#objects-nominaltex405-405--w052--suggested-by-deepl-write).

The same edit appears in [W052](../WORDING_SUGGESTIONS.md#objects-nominaltex405-405--w052--suggested-by-deepl-write).

~~~diff
-And that’s
+This is
~~~
