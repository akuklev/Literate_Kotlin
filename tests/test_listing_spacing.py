"""Check the printed spacing, including fvextra wrapping and local settings."""
import shutil
import unittest
from importlib.util import find_spec
from pathlib import Path
from tempfile import TemporaryDirectory

from literate_kotlin.render import FORMAT, compile_pdf, highlighted


@unittest.skipUnless(all(shutil.which(x) for x in ('lualatex', 'latexmk')) and find_spec('pymupdf'),
                     'requires LuaLaTeX, latexmk and PyMuPDF')
class ListingSpacing(unittest.TestCase):
    def test_blank_rows_use_the_surrounding_paragraph_skip(self):
        import pymupdf

        for extra in (False, True):
            with self.subTest(fvextra=extra), TemporaryDirectory() as name:
                root = Path(name)
                blocks = []
                for prefix, gap, size in (('A', 3, r'\normalsize'), ('B', 7, r'\footnotesize')):
                    source = '\n'.join(prefix + s for s in ('One', 'Two', 'Three'))
                    source += '\n \t\n' + prefix + 'Four\n' + prefix + 'Five\n\n\n' + prefix + 'Six\n'
                    if extra:
                        source += 'val wrapped = "' + 'abcdefghij' * 18 + '"\n'
                    # Keep continuation glyphs out of the extracted-text comparison.
                    options = (',breaklines,breakanywhere,breakautoindent=false,breaksymbolleft={},'
                               'breakanywheresymbolpre={},breakanywheresymbolpost={}') if extra else ''
                    blocks.append(r'\begingroup\setlength{\parskip}{' + str(gap) + 'pt}' +
                                  r'\fvset{fontsize=' + size + options + '}\n' +
                                  highlighted(source, 'literate-kotlin') + '\\endgroup\n')
                # A subsequent ordinary block must retain its normal spacing.
                blocks.append(highlighted('NormalOne\nNormalTwo\nNormalThree\n\nNormalFour\n', 'kotlin'))
                tex = root / 'spacing.tex'
                tex.write_text(r'\documentclass{article}' + '\n' +
                               r'\usepackage{fontspec,xcolor,parskip,fancyvrb' + (',fvextra' if extra else '') + '}\n' +
                               r'\setmonofont{DejaVu Sans Mono}' + '\n' + FORMAT.get_style_defs() +
                               '\n\\begin{document}\n' + (r'\VerbatimPygments{\PYG}{\PYG}' if extra else '') + '\n' + '\n'.join(blocks) + '\\end{document}\n')
                compile_pdf(tex, root)
                with pymupdf.open(tex.with_suffix('.pdf')) as pdf:
                    positions = {}
                    text = ''
                    for page in pdf:
                        text += page.get_text()
                        for b in page.get_text('dict')['blocks']:
                            for line in b.get('lines', []):
                                words = ''.join(s['text'] for s in line['spans']).strip()
                                positions[words] = line['spans'][0]['origin'][1]
                for prefix, gap in (('A', 3), ('B', 7)):
                    y = lambda name: positions[prefix + name]
                    baseline = y('Three') - y('Two')
                    self.assertAlmostEqual(y('Four') - y('Three') - baseline, gap * 72 / 72.27, delta=.06)
                    self.assertAlmostEqual(y('Six') - y('Five') - baseline, 2 * gap * 72 / 72.27, delta=.06)
                baseline = positions['NormalThree'] - positions['NormalTwo']
                self.assertAlmostEqual(positions['NormalFour'] - positions['NormalThree'], 2 * baseline, delta=.06)
                self.assertNotIn('Overfull', tex.with_suffix('.log').read_text())
                if extra:
                    self.assertEqual(''.join(text.split()).count('abcdefghij'), 36)


if __name__ == '__main__':
    unittest.main()
