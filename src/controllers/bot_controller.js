import { GoogleGenAI } from "@google/genai";
import pool from "../bd/connection.js";

// Inicializar el SDK de Gemini usando la variable de entorno
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export const consultarBot = async (req, res) => {
    const { pregunta } = req.body;
    
    if (!pregunta) {
        return res.status(400).json({ error: "Comando vacío." });
    }

    try {
        // Verificar que la API Key está configurada (solo para debugging interno)
        if (!process.env.GEMINI_API_KEY) {
            console.error("ERROR: GEMINI_API_KEY no está configurada en las variables de entorno.");
            return res.status(500).json({ error: "El núcleo de IA no tiene clave de acceso configurada." });
        }

        // OPTIMIZACIÓN: Solo traemos campos esenciales y limitamos la cantidad para no saturar el prompt
        const [row] = await pool.query(
            'SELECT p.nombre, p.precio, p.stock, c.nombre AS categoria FROM productos p INNER JOIN categorias c ON p.categoria_id = c.id LIMIT 30'
        );
        
        // Formato más compacto para ahorrar tokens y acelerar la respuesta
        const catalagoTexto = row.map(p => `[${p.categoria}] ${p.nombre} - $${p.precio} (Stock: ${p.stock})`).join("\n");

        const prompt = `
Eres el asistente de SOY ELOY GAMING, tienda premium de juegos digitales.
Reglas estrictas:
1. Sé muy breve, cordial, con tono gamer y en español.
2. Envíos: Entrega digital instantánea al correo.
3. Pagos: Transferencias (Pichincha, Produbanco, Pacífico) y tarjetas de crédito.
4. Si la pregunta no es sobre la tienda o los productos, responde que solo asistes con el catálogo.

CATÁLOGO ACTUAL (Solo usa esto como referencia):
${catalagoTexto}

Pregunta del usuario: ${pregunta}`;

        const response = await ai.models.generateContent({
            model: "gemini-1.5-flash", // Usamos el modelo más rápido y optimizado para texto
            contents: prompt,
            config: {
                maxOutputTokens: 150, // Limitamos el texto de salida para que responda súper rápido
                temperature: 0.5
            }
        });

        res.json({ respuesta: response.text });

    } catch (error) {
        console.error("Error en el bot:", error);
        
        // Mensaje de error detallado si es un problema con la API de Google
        if (error.message && error.message.includes('API key')) {
            res.status(500).json({ error: "Error de configuración: Clave de IA inválida." });
        } else {
            res.status(500).json({ error: "Error de conexión con el núcleo de IA." });
        }
    }
};

