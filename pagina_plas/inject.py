import re

path = r'c:\Users\Programador.ti2\Desktop\DATA\Sf_Aplicativos\pagina_plas\index.html'

with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

pattern = re.compile(r'(<div\s+class="app-card"\s+data-category="(?!noticias)[^"]+"\s+data-title="[^"]+">)')

def replacer(match):
    return match.group(1) + '\n                    <button class="btn-favorite" title="Marcar como favorita"><i class="fas fa-star"></i></button>'

new_content = pattern.sub(replacer, content)

with open(path, 'w', encoding='utf-8') as f:
    f.write(new_content)

print(f"Successfully modified {path}")
