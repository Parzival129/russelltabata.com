#!/usr/bin/env python3
"""
Build a small DotGothic16 subset with exactly the characters the site uses.

The site lists this subset ("RT Pixel") first and the full DotGothic16 as a
fallback, so text added later still renders even if you never rerun this.
Rerunning just makes the new characters part of the single small file.

    pip install fonttools brotli
    python3 scripts/subset-pixel-font.py path/to/DotGothic16-Regular.ttf

The TTF is open-licensed (SIL OFL) from github.com/google/fonts/tree/main/ofl/dotgothic16
"""
import pathlib
import sys

from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets/fonts/rt-pixel.woff2'

chars = {chr(c) for c in range(0x20, 0x7F)}  # all printable ASCII (terminal input)
chars |= set('·—–…“”‘’×÷°±√←→↑↓↔↵▲▼◀▶▸►●○■□★☆✥✓✕⟲☀☾♥')
for path in ROOT.joinpath('src').rglob('*'):
    if path.is_file():
        chars |= set(path.name)  # gallery file names become captions
        if path.suffix in {'.astro', '.ts', '.css', '.md', '.json'}:
            chars |= set(path.read_text(encoding='utf-8', errors='ignore'))
chars = {c for c in chars if c.isprintable()}

opts = subset.Options()
opts.flavor = 'woff2'
opts.layout_features = ['*']
opts.name_IDs = ['*']
opts.notdef_outline = True
font = subset.load_font(sys.argv[1], opts)
sub = subset.Subsetter(opts)
sub.populate(text=''.join(sorted(chars)))
sub.subset(font)
OUT.parent.mkdir(parents=True, exist_ok=True)
subset.save_font(font, str(OUT), opts)
print(f'{len(chars)} characters → {OUT.relative_to(ROOT)} ({OUT.stat().st_size / 1024:.1f} KB)')
