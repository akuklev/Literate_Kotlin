@file:OptIn(ExperimentalJsExport::class)

package examples.schroedinger

@JsExport
class PlotWords internal constructor(
    val language: String, val unit: String,
    val level: String, val selected: String, val bound: String, val noBound: String,
    val missingLevel: String, val title: String, val help: String, val remove: String,
    private val handles: Map<String, String>
) {
    val positionAxis = "x,\u00a0Å"
    val energyAxis = "V(x),\u00a0eV"
    internal val axisGutter by lazy {
        maxOf(38.0, axisTextWidth(positionAxis) + 12, axisTextWidth(energyAxis) + 22)
    }
    val reset get() = when (language) { "de" -> "Ansicht zurücksetzen"; "ru" -> "Сбросить вид"; else -> "Reset view" }
    private fun ui(en: String, de: String, ru: String) = when (language) { "de" -> de; "ru" -> ru; else -> en }
    val navigation get() = ui("Plot navigation", "Diagrammsteuerung", "Навигация по графику")
    val wheel get() = ui("Scroll gesture", "Scrollgeste", "Прокрутка")
    val automatic get() = ui("Automatic", "Automatisch", "Автоматически")
    val pan get() = ui("Pan", "Verschieben", "Сдвиг")
    val zoom get() = ui("Zoom", "Zoomen", "Масштаб")
    val legend get() = ui("Curve legend", "Kurvenlegende", "Обозначения кривых")
    val solutionNote get() = ui("About this solution", "Zu dieser Lösung", "Об этом решении")
    val potential get() = ui("Potential", "Potential", "Потенциал")
    val selectedBound get() = ui("Selected bound state", "Gewählter gebundener Zustand", "Выбранное связанное состояние")
    val incident get() = ui("Incident wave", "Einfallende Welle", "Набегающая волна")
    val reflected get() = ui("Reflected wave", "Reflektierte Welle", "Отражённая волна")
    val complementary get() = ui("Complementary wave", "Komplementäre Welle", "Дополнительная волна")
    val separateComplementary get() = ui("Separate complementary wave", "Die komplementäre Welle trennen", "Отделить дополнительную")
    val real get() = ui("Real part", "Realteil", "Вещественная часть")
    val density get() = ui("Density", "Dichte", "Плотность")
    private val scatteringText get() = ui("incoming wave scattering", "Streuung einer einfallenden Welle", "рассеяние падающей волны")
    private fun escapeText(toRight: Boolean) = if (toRight) ui("escapes right", "entweicht nach rechts", "уходит вправо")
        else ui("escapes left", "entweicht nach links", "уходит влево")
    val scatteringKey get() = ui("Scattering state", "Streuzustand", "Состояние рассеяния")
    fun escapeKey(toRight: Boolean) = if (toRight) ui("Trial escaping right", "Nach rechts divergierende Lösung", "Решение с уходом вправо")
        else ui("Trial escaping left", "Nach links divergierende Lösung", "Решение с уходом влево")
    val thresholdKey get() = ui("Threshold solution", "Schwellenlösung", "Пороговое решение")
    val scattering get() = "$selected ($scatteringText)"
    fun escaping(toRight: Boolean) = "$selected (${escapeText(toRight)})"
    fun number(value: Double): String =
        if (language == "en") pretty(value) else pretty(value).replace('.', ',')

    fun handle(id: String): String = if (id.startsWith("knot-"))
        handles.getValue("knot") + " " + id.substringAfter('-') else when (id) {
            "minimum" -> ui("Potential minimum", "Potentialminimum", "Минимум потенциала")
            "quadratic" -> handles.getValue("spring")
            "quartic" -> ui("Quartic coefficient", "Koeffizient von x⁴", "Коэффициент при x⁴")
            "barrier" -> ui("Barrier height", "Barrierenhöhe", "Высота барьера")
            "leftCorner" -> ui("Left well corner", "Linke Ecke des Potentialtopfs", "Левый угол ямы")
            "bottom" -> ui("Bottom level", "Bodenniveau", "Уровень дна")
            "woodsRadius" -> ui("Left edge", "Linke Kante", "Левый край")
            "woodsRight" -> ui("Right edge", "Rechte Kante", "Правый край")
            "woodsSurface" -> ui("Diffuseness", "Diffusität", "Диффузность")
            "leftWell" -> ui("Left minimum", "Linkes Minimum", "Левый минимум")
            "rightWell" -> ui("Right minimum", "Rechtes Minimum", "Правый минимум")
            "screenedCharge" -> handles.getValue("charge")
            else -> handles.getValue(id)
        }
}

private val translations = listOf(
    PlotWords("en", "eV", "Level", "Selected solution",
        "Bound states", "No bound states in the displayed energy range.",
        "No bound state with this number is resolved in this potential.",
        "Potential, stationary levels and wavefunction",
        "Drag empty space to pan. Pinch to zoom. Hold a mouse button to pan with two fingers or zoom with the wheel. You can also Option-drag (Alt-drag) up or down to zoom. Otherwise, scrolling moves the page. Home resets the view. Drag a handle or use its arrow keys. Click the freehand curve to add a point. Use Delete or the context menu to remove an interior point.",
        "Remove", mapOf("knot" to "Freehand point", "energy" to "Energy", "width" to "Width",
            "corner" to "Well corner", "spring" to "Stiffness", "charge" to "Charge product")),
    PlotWords("de", "eV", "Niveau", "Gewählte Lösung",
        "Gebundene Zustände", "Keine gebundenen Zustände im dargestellten Energiebereich.",
        "Für dieses Potential wird kein gebundener Zustand mit dieser Nummer aufgelöst.",
        "Potential, stationäre Energieniveaus und Wellenfunktion",
        "Zum Verschieben im freien Bereich ziehen. Zum Zoomen zwei Finger spreizen oder zusammenziehen. Bei gedrückter Maustaste mit zwei Fingern verschieben oder mit dem Mausrad zoomen. Auch mit Alt (⌥) nach oben oder unten ziehen zoomt. Sonst scrollt die Seite. Griffe lassen sich ziehen oder mit den Pfeiltasten bewegen. Ein Klick auf das Freihandpotential fügt einen Punkt hinzu. Innere Punkte lassen sich mit der Entf-Taste oder über das Kontextmenü entfernen.",
        "Entfernen", mapOf("knot" to "Ankerpunkt", "energy" to "Energie", "width" to "Breite",
            "corner" to "Ecke des Potentialtopfs", "spring" to "Federkonstante", "charge" to "Ladungsprodukt")),
    PlotWords("ru", "эВ", "Уровень", "Выбранное решение",
        "Связанные состояния", "В показанном диапазоне энергий нет связанных состояний.",
        "Для этого потенциала связанное состояние с таким номером не найдено.",
        "Потенциал, стационарные уровни и волновая функция",
        "Перетаскивайте фон для сдвига. Сводите и разводите два пальца для изменения масштаба. При нажатой кнопке мыши два пальца сдвигают график, колёсико меняет масштаб. Масштаб можно менять и перетаскиванием вверх или вниз с Alt (⌥). Если кнопка отпущена, прокручивается страница. Перетащите точку мышью или используйте клавиши со стрелками. Щелчок по кривой потенциала добавляет точку. Внутреннюю точку можно удалить клавишей Delete или через контекстное меню.",
        "Удалить", mapOf("knot" to "Опорная точка", "energy" to "Энергия", "width" to "Ширина",
            "corner" to "Угол ямы", "spring" to "Жёсткость", "charge" to "Произведение зарядов"))
).associateBy { it.language }

@JsExport fun plotWords(language: String): PlotWords = translations[language] ?: translations.getValue("en")
