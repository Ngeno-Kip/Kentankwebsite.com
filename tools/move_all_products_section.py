from pathlib import Path

path = Path(r'c:\Users\Dr.Ngeno\OneDrive\Desktop\www.kentaksales.com\www.kentaksales.com\index.html')
text = path.read_text(encoding='utf-8')
text = text.replace('href="/#all-products"', 'href="#all-products"')
footer_start = text.find('<footer class="section-blue pt-12 pb-6">')
if footer_start == -1:
    raise RuntimeError('Footer start not found')
footer_end = text.find('</footer></div>', footer_start)
if footer_end == -1:
    raise RuntimeError('Footer end not found')
section_start = text.find('<section id="all-products"', footer_end)
if section_start == -1:
    raise RuntimeError('all-products section not found after footer')
section_close = text.find('</section>', section_start)
if section_close == -1:
    raise RuntimeError('Closing section tag not found')
section_close += len('</section>')
section_block = text[section_start:section_close]
text = text[:section_start] + text[section_close:]
text = text[:footer_start] + section_block + '\n' + text[footer_start:]
path.write_text(text, encoding='utf-8')
print('all-products section moved and href fixed')
