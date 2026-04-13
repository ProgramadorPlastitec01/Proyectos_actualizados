import re

html_path = r'c:\Users\Programador.ti2\Desktop\DATA\Sf_Aplicativos\pagina_plas\index.html'

with open(html_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Extended map with new additions
image_map = {
    "ACTIVOS": "Activos.png",
    "HERRAMENTAL": "Herramental_proceso.png",
    "LOCATIVOS": "Locativos.png",
    "PMP": "PMP.png",
    "PMP MTF": "PMP_MF.png",
    "METROLOGIA": "Metrologia.png",
    "SOLICITUDES PROYECTOS": "Solicitudes_proyectos.png",
    "BITACORA": "Bitacora_general.png",
    "BITACORA CALIDAD": "Bitacora_calidad.png",
    "MICROBIOLOGICOS": "Controles_microbiologicos.png",
    "GENERACION LOTES": "Generacion_lotes.png",
    "COPEC": "Copec.png",
    "CVP": "CVP.png",
    "DARUMA": "Daruma_produccion_Final3.fw.png",
    "DYD": "Diseno_desarrollo.png",
    "REUNIONES": "Reunion.png",
    "FORMULAS": "Control_formulas.png",
    "GRAFADO": "Control_grafado.png",
    "CONTOROL PRUEBAS": "Control_pruebas.png",
    "CONTROL PRUEBAS": "Control_pruebas.png",
    "INSPECCION MANGA": "Inspeccion_manga.png",
    "TAGS": "Plastitec_tags.png",
    "REGISTROS LAB": "Registros_lab.png",
    "REGSITRO PESAJE": "RegistroPesaje.png",
    "REGISTRO PESAJE": "RegistroPesaje.png",
    "SISTEMA DE TUBO": "Sistema_tubo.png",
    
    "SGSI": "SGSI.png",
    "SIRH": "SIRH.png",
    
    "FACTURA 1": "Factura1.png",
    "FACTURA 1E": "Factura1_NE.png",
    "FACTURA NE": "Factura1_NE.png",
    "INFOTRACK": "Infotrack.png",
    "SAGRILAFT": "WP_Sag.png",
    
    "ZHO MAIL": "Zho2.png",
    "ZHOO CLIQ": "ZhoCliq.png",
    "MAIL 365": "365.png"
}

new_content = ""
parts = content.split('<div class="app-card"')
new_content += parts[0]

for i in range(1, len(parts)):
    part = parts[i]
    is_news = False
    
    if re.search(r'^[^>]*news-card', part) or 'data-category="noticias"' in part:
        is_news = True
    
    if not is_news:
        match_title = re.search(r'data-title="([^"]+)"', part)
        if match_title:
            title = match_title.group(1).upper()
            
            icon_match = re.search(r'<div class="card-icon">.*?</div>', part, flags=re.DOTALL)
            if icon_match:
                if title in image_map:
                    filename = image_map[title]
                    new_icon_html = f'<div class="card-icon"><img src="assets/Logos/{filename}" alt="{title} Logo" class="app-logo"></div>'
                else:
                    new_icon_html = f'<div class="card-icon"><i class="fas fa-question" title="Logo no disponible"></i></div>'
                
                part = part[:icon_match.start()] + new_icon_html + part[icon_match.end():]
                
    new_content += '<div class="app-card"' + part

with open(html_path, 'w', encoding='utf-8') as f:
    f.write(new_content)

print("Images replaced successfully!")
