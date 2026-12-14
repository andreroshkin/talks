from base64 import b64encode
from mimetypes import guess_type
from pathlib import Path
from shutil import copy2, copytree

site = Path('_site')
site.mkdir(exist_ok=True)
copy2('index.html', site)
copytree('shared', site / 'shared', dirs_exist_ok=True)
for source in Path('talks').glob('*/index.html'):
    name = source.parent.name
    folder = site / name
    folder.mkdir(exist_ok=True)
    copy2(source, folder)
    html = source.read_text()
    assets = source.parent / 'assets'
    if assets.exists():
        copytree(assets, folder / 'assets', dirs_exist_ok=True)
        for image in assets.iterdir():
            if image.is_file() and f'src="assets/{image.name}"' in html:
                data = b64encode(image.read_bytes()).decode()
                mime = guess_type(image.name)[0]
                html = html.replace(f'src="assets/{image.name}"', f'src="data:{mime};base64,{data}"')
    css = Path('shared/styles.css').read_text()
    js = Path('shared/presentation.js').read_text()
    html = html.replace('<link rel="stylesheet" href="../shared/styles.css">', f'<style>{css}</style>')
    html = html.replace('<script src="../shared/presentation.js"></script>', f'<script>{js}</script>')
    (site / f'{name}.html').write_text(html)
