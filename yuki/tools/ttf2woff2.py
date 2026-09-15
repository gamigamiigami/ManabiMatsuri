#!/usr/bin/env python3
"""題字の書体を woff2 に縮める。make-title-font.mjs のあとに走らせる。

    pip install fonttools brotli
    python3 yuki/tools/ttf2woff2.py
"""
import os
from fontTools.ttLib import TTFont

here = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(here, "..", "fonts", "title.ttf")
dst = os.path.join(here, "..", "fonts", "title.woff2")

f = TTFont(src)
f.flavor = "woff2"
f.save(dst)
print("書き出した: %s（%.1f KB → %.1f KB）" % (
    os.path.relpath(dst), os.path.getsize(src) / 1024, os.path.getsize(dst) / 1024))

# ttf は中間物。置いておくと同じ書体が二つ 置き場 に並ぶので捨てる。
os.remove(src)
