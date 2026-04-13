import re

path = r'c:\Users\Programador.ti2\Desktop\DATA\Sf_Aplicativos\pagina_plas\index.html'

with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Remove target="_blank"
new_content = content.replace(' target="_blank"', '')

with open(path, 'w', encoding='utf-8') as f:
    f.write(new_content)

print(f"Successfully modified {path}")
