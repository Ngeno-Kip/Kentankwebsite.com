from pathlib import Path

path = Path(r'c:\Users\Dr.Ngeno\OneDrive\Desktop\www.kentaksales.com\www.kentaksales.com\index.html')
text = path.read_text(encoding='utf-8')

text = text.replace('href="/#all-products"', 'href="#all-products"')

section_start = text.find('<section id="all-products"')
if section_start == -1:
    raise RuntimeError('all-products section not found')
section_end = text.find('</section>', section_start)
if section_end == -1:
    raise RuntimeError('closing section not found')
section_end += len('</section>')
section_block = text[section_start:section_end]

text = text[:section_start] + text[section_end:]
main_end = text.find('</main>')
if main_end == -1:
    raise RuntimeError('</main> not found')

text = text[:main_end] + section_block + '\n' + text[main_end:]
path.write_text(text, encoding='utf-8')
print('Relocated all-products section and fixed anchors.')
