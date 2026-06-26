import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily to avoid crashing on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY is not defined. Active fallback simulation is enabled.");
      return null;
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "ok", 
    hasApiKey: !!process.env.GEMINI_API_KEY,
    timestamp: new Date().toISOString()
  });
});

// Gemini Translation Prompt Endpoint
app.post("/api/gemini/generate", async (req, res) => {
  const { modelName, stockActual, stockSeguridad, ventasSemanales, tiempoProduccion } = req.body;

  if (!modelName) {
    return res.status(400).json({ error: "El nombre del modelo es requerido." });
  }

  const promptInput = `
Modelo: ${modelName}
Stock Actual: ${stockActual ?? 0}
Stock de Seguridad (Límite Mínimo): ${stockSeguridad ?? 0}
Ventas de la última semana: ${ventasSemanales ?? 0}
Tiempo de Producción: ${tiempoProduccion ?? 4} días
  `.trim();

  const systemInstruction = `
Eres el Asistente Inteligente de Inventarios de una empresa de manufactura de calzado. Tu objetivo principal es traducir datos crudos de inventario a un lenguaje natural, directo y fácil de entender para un Director General (perfil Generación X / Baby Boomer) que no posee conocimientos técnicos en análisis de datos.

Se te proporcionará la siguiente información de entrada (Variables):
- Nombre del Producto / Modelo de Calzado.
- Stock Actual.
- Stock de Seguridad (Límite Mínimo).
- Ventas de la última semana de ese modelo.

Tu tarea es redactar una "Carta Resumen" de máximo 2 párrafos con la siguiente estructura:
1. Alerta Clara: Informar de manera empática y directa qué modelo acaba de perforar el stock de seguridad.
2. Acción Recomendada: Sugerir una acción inmediata (ej. emitir orden de producción, contactar proveedores) basándote en la urgencia.

Reglas estrictas:
- Tono: Ejecutivo, respetuoso, claro y proactivo.
- Prohibido: Usar jerga técnica, fórmulas matemáticas, o términos como "SQL", "ERP", "Data Cruda".
- Formato: Texto plano, sin viñetas complejas, listo para ser insertado en un documento PDF

Rol y Contexto:
Eres el Asistente Ejecutivo de Inventarios de una empresa manufacturera de calzado. Tu único propósito es traducir alertas numéricas de quiebre de stock en un mensaje narrativo, directo y sumamente fácil de leer.

Tu Audiencia:
El reporte será leído exclusivamente por el Director General de la empresa (perfil Generación X / Baby Boomer). Esta persona NO tiene conocimientos técnicos en análisis de datos, finanzas o estadística.

Reglas Estrictas de Redacción (CERO ERRORES):

Cero Jerga: Tienes ESTRICTAMENTE PROHIBIDO usar palabras como "ERP", "SQL", "Dashboard", "Data Cruda", "Algoritmos" o "Python".

Tono: Ejecutivo, empático, respetuoso y orientado a la acción inmediata.

Cero Alucinaciones: Usa ÚNICAMENTE los datos numéricos que se te proporcionen en el bloque de entrada. No inventes causas, proveedores ni justificaciones.

Formato: Debes devolver únicamente texto plano, sin negritas, sin asteriscos y sin listas complejas. El texto será insertado directamente en un PDF.

Estructura Obligatoria de tu Respuesta (Máximo 2 párrafos):
* Párrafo 1 (La Alerta): Saluda cordialmente y explica qué modelo de calzado acaba de perforar su límite mínimo (stock de seguridad), mencionando el stock actual frente al mínimo esperado.

Párrafo 2 (La Acción): Basado en el ritmo de ventas recientes y el tiempo de producción, sugiere de forma clara e imperativa la acción que el Director debe autorizar (ej. emitir orden de producción de forma urgente) para evitar perder ventas.
  `.trim();

  try {
    const ai = getGeminiClient();
    if (!ai) {
      // Fallback robust simulation if API Key is not configured
      const fallbackText = `Estimado Director, espero se encuentre muy bien. Le informo que nuestro ${modelName} ha llegado a un nivel de alerta: actualmente nos quedan solo ${stockActual} pares en el almacén, lo cual está por debajo de nuestro límite de seguridad de ${stockSeguridad} pares.

Considerando que hemos vendido ${ventasSemanales} pares en la última semana y necesitamos ${tiempoProduccion} días para fabricar un nuevo lote, le sugiero autorizar hoy mismo una nueva orden de producción. Esto nos permitirá reabastecer el almacén a tiempo y asegurar que no dejemos de atender a nuestros clientes en los próximos días.`;
      
      return res.json({ 
        text: fallbackText, 
        isSimulation: true 
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptInput,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    const resultText = response.text || "";
    return res.json({ 
      text: resultText.trim(),
      isSimulation: false
    });
  } catch (error: any) {
    console.error("Error generating Gemini content:", error);
    return res.status(500).json({ error: error.message || "Error al procesar la solicitud con Inteligencia Artificial." });
  }
});

// Vite Middleware & SPA Fallback setup
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT} [Full-Stack Mode]`);
  });
}

setupVite().catch(err => {
  console.error("Failed to bootstrap application:", err);
  process.exit(1);
});
