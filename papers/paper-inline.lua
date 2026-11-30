-- Use the same code-span grammar for collection and typesetting, including
-- multiline spans, arbitrary backtick delimiters, footnotes and repeated overlays.
return {
  api_version = 2,
  grammar_version = 4,
  finalize_grammar = function(reader)
    local writer = reader.writer
    local language = lpeg.P("{.text}") * lpeg.Cc("text")
      + lpeg.P("{.extended-kotlin}") * lpeg.Cc("extended-kotlin")
      + lpeg.P("{.literate-kotlin}") * lpeg.Cc("literate-kotlin")
      + lpeg.Cc("default")
    local function inline(source, dialect)
      local plain = writer.code(source)
      if writer.flatten_inlines then return plain end
      local key = source:gsub(".", function(c) return ("%02x"):format(c:byte()) end)
      if dialect == "text" then return {"\\PaperInlinePlain{", key, "}{", plain, "}"} end
      return {"\\PaperInline{", dialect, "}{", key, "}{", plain, "}"}
    end
    reader.insert_pattern("Inline before Code", reader.parsers.inticks * language / inline, "PaperCode")
  end,
}
