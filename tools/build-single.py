#!/usr/bin/env python3
"""把整個遊戲合成一個 HTML 檔（dist/index.html），用來發布成試玩網頁。
用法：python3 tools/build-single.py
單檔版不載入 art/ 資料夾的圖、不註冊離線快取、不啟用 Firebase（試玩網頁的安全規定不允許連到外部服務）。"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf-8')
css = (root / 'css/style.css').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="css/style.css">', '<style>\n' + css + '\n</style>')
html = re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?', '', html)
def inline(m):
    src = m.group(1)
    code = (root / src).read_text(encoding='utf-8').replace('</script', '<\\/script')
    return f'<script>/* {src} */\n{code}\n</script>'
html = html.replace('<script src="js/util.js"></script>', '<script>window.DK_SINGLE_FILE = true;</script>\n<script src="js/util.js"></script>')
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
out = root / 'dist'; out.mkdir(exist_ok=True)
(out / 'index.html').write_text(html, encoding='utf-8')
print('wrote', out / 'index.html', len(html), 'bytes')
