<%@ Page Language="C#" AutoEventWireup="true" %>
<%@ Import Namespace="System.IO" %>
<%@ Import Namespace="System.Web.Script.Serialization" %>

<script runat="server">
    protected void Page_Load(object sender, EventArgs e)
    {
        // Limpiar cualquier salida previa y configurar respuesta como JSON
        Response.Clear();
        Response.ContentType = "application/json";
        Response.Charset = "utf-8";
        
        var serializer = new JavaScriptSerializer();
        
        try
        {
            // Solo permitir peticiones POST
            if (Request.HttpMethod == "POST")
            {
                // Leer el cuerpo de la petición (el JSON enviado desde el frontend)
                string jsonString;
                using (var reader = new StreamReader(Request.InputStream, System.Text.Encoding.UTF8))
                {
                    jsonString = reader.ReadToEnd();
                }

                // Validar que el JSON no esté vacío
                if (!string.IsNullOrEmpty(jsonString))
                {
                    // Ruta al archivo noticias.json
                    // Ruta relativa al archivo ASPX (api/ → ../data/) para evitar depender de la raíz del sitio IIS
                    string filePath = Server.MapPath("../data/noticias.json");

                    // Escribir los datos en el archivo (sobrescribe con la lista completa actualizada)
                    File.WriteAllText(filePath, jsonString, System.Text.Encoding.UTF8);

                    Response.Write(serializer.Serialize(new { success = true, message = "Noticias actualizadas correctamente." }));
                }
                else
                {
                    Response.StatusCode = 400;
                    Response.Write(serializer.Serialize(new { success = false, message = "Datos vacíos." }));
                }
            }
            else
            {
                Response.StatusCode = 405;
                Response.Write(serializer.Serialize(new { success = false, message = "Método no permitido. Use POST." }));
            }
        }
        catch (Exception ex)
        {
            Response.StatusCode = 500;
            // JavaScriptSerializer escapa automáticamente barras invertidas, comillas y caracteres especiales
            Response.Write(serializer.Serialize(new { success = false, message = "Error del servidor: " + ex.Message }));
        }
        
        Response.End();
    }
</script>
