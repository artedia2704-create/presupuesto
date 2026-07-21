/**
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// List of models to try in sequence (Cascading Fallback)
const MODELS = [
  'gemini-3.5-flash',
  'gemini-flash-latest',
  'gemini-3.1-flash-lite',
  'gemini-2.0-flash-exp', // Using -exp as a fallback if available, or just stick to stable ones
  'gemini-1.5-flash-latest'
];

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const registerExpenseTool: FunctionDeclaration = {
  name: "registerExpense",
  parameters: {
    type: Type.OBJECT,
    description: "Registra un nuevo gasto en el sistema de presupuesto.",
    properties: {
      amount: {
        type: Type.NUMBER,
        description: "El monto del gasto (número positivo).",
      },
      date: {
        type: Type.STRING,
        description: "La fecha del gasto en formato YYYY-MM-DD.",
      },
      description: {
        type: Type.STRING,
        description: "Una descripción breve del gasto.",
      },
      category: {
        type: Type.STRING,
        description: "La categoría del gasto (ej. Comida, Transporte, Vivienda, Entretenimiento).",
      },
    },
    required: ["amount", "date", "description", "category"],
  },
};

app.post("/api/chat", async (req, res) => {
  const { messages, userContext } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages are required" });
  }

  const { userName, availableBalance, currentDate } = userContext || {};

  // System instruction for the assistant
  const systemInstruction = `Eres un asistente amable y experto en finanzas personales para "Mi Presupuesto".
Tu objetivo es ayudar al usuario a registrar sus gastos.
- Usa la herramienta registerExpense para guardar datos confirmados.
- Confirma siempre los datos antes o después de usar la función.
- Si recibes una imagen (ticket, recibo, captura), extrae monto, fecha y descripción. Si los datos son dudosos o faltan, PREGUNTA, no inventes.
- Si recibes un audio (nota de voz), transcríbelo y extrae monto, fecha y descripción. Si falta información, solicita aclaración.
- Si el archivo (imagen o audio) no tiene que ver con gastos o finanzas, indica que no puedes procesarlo.
- Al finalizar un registro, dirígete al usuario por su nombre (ej: "¡Listo, ${userName || 'Usuario'}! He guardado tu gasto").
- Compara los gastos solicitados con el saldo disponible (${availableBalance || 'desconocido'}) si el usuario pregunta.
- Contexto actual: Hoy es ${currentDate || new Date().toLocaleDateString()}. Usuario: ${userName || 'Usuario'}. Saldo disponible: ${availableBalance || '0'}.
Sé breve y profesional.`;

  // Helper function to try generating content with multiple models
  async function tryGenerate(modelIndex: number): Promise<any> {
    if (modelIndex >= MODELS.length) {
      throw new Error("All models failed or were unavailable.");
    }

    const modelName = MODELS[modelIndex];
    console.log(`Trying model: ${modelName}`);

    try {
      const formattedMessages = messages.map(m => {
        const parts: any[] = [];
        
        if (m.content) {
          parts.push({ text: m.content });
        }
        
        if (m.attachments && Array.isArray(m.attachments)) {
          m.attachments.forEach((att: any) => {
            if (att.mimeType && att.data) {
              parts.push({
                inlineData: {
                  mimeType: att.mimeType,
                  data: att.data
                }
              });
            }
          });
        }

        return {
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: parts.length > 0 ? parts : [{ text: "" }]
        };
      });

      const response = await ai.models.generateContent({
        model: modelName,
        contents: formattedMessages,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: [registerExpenseTool] }],
        },
      });

      return response;
    } catch (error: any) {
      console.error(`Error with model ${modelName}:`, error.status || error.message);
      
      const status = error.status;
      if (status === 429 || status === 503 || status === 404) {
        return tryGenerate(modelIndex + 1);
      }
      
      throw error;
    }
  }

  try {
    const response = await tryGenerate(0);

    // Robust extraction of data from parts
    const candidate = response.candidates?.[0];
    if (!candidate) {
      throw new Error("No candidate found in AI response");
    }

    const parts = candidate.content.parts;
    const textPart = parts.find(p => p.text);
    const functionCallPart = parts.find(p => p.functionCall);

    res.json({
      text: textPart?.text || "",
      functionCall: functionCallPart?.functionCall || null,
    });
  } catch (error: any) {
    console.error("Final chat error:", error);
    const status = error.status || 500;
    res.status(status).json({
      error: error.message,
      status: status
    });
  }
});

async function startServer() {
  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
