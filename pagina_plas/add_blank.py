import re

path = r'c:\Users\Programador.ti2\Desktop\DATA\Sf_Aplicativos\pagina_plas\index.html'

with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

def replacer(match):
    tag = match.group(0)
    if 'target="_blank"' not in tag:
        return tag.replace('<a', '<a target="_blank"')
    return tag

new_content = re.sub(r'<a[^>]+class="app-link"[^>]*>', replacer, content)

with open(path, 'w', encoding='utf-8') as f:
    f.write(new_content)

print(f"Successfully modified {path}")
