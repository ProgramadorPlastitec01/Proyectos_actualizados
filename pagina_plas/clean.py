import re

path = r'c:\Users\Programador.ti2\Desktop\DATA\Sf_Aplicativos\pagina_plas\index.html'

with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Remove the favorite buttons
content = re.sub(r'<button class="btn-favorite"[^>]*>.*?</button>\n*\s*', '', content)

# Remove the Mis Favoritas category button
content = re.sub(r'<button class="category-btn"[^>]*data-category="favorites".*?</button>\n*\s*', '', content)

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print(f"Successfully cleaned {path}")
