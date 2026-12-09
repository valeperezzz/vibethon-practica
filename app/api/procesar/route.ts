import { NextResponse } from "next/server";
import { createClient } from "@libsql/client";

export async function POST(request: Request) {
  try {
    // 1. Verificamos que las 3 claves secretas existan en .env.local
    const geminiKey = process.env.GEMINI_API_KEY;
    const tursoUrl = process.env.TURSO_DATABASE_URL;
    const tursoToken = process.env.TURSO_AUTH_TOKEN;

    if (!geminiKey || !tursoUrl || !tursoToken) {
      return NextResponse.json(
        { error: "Faltan variables en .env.local. Revisa tus claves y reinicia el servidor." },
        { status: 500 }
      );
    }

    // 2. Leemos el texto enviado desde el Frontend
    const body = await request.json();
    const texto = body.texto;

    if (!texto || typeof texto !== "string") {
      return NextResponse.json(
        { error: "Debes enviar un texto válido." },
        { status: 400 }
      );
    }

    // 3. Consultamos a la Inteligencia Artificial (Gemini)
    const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiKey}`,      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Responde de forma clara, útil y directa en máximo 2 párrafos cortos:\n\n${texto.trim()}`,
                },
              ],
            },
          ],
        }),
      }
    );

    const geminiData = await geminiRes.json();

    if (!geminiRes.ok) {
      throw new Error(geminiData.error?.message || "Error al comunicarse con la IA.");
    }

    const respuestaIA =
      geminiData.candidates?.[0]?.content?.parts?.[0]?.text ||
      "La IA no devolvió una respuesta.";

    // 4. Conectamos con Turso, creamos la tabla (si no existe) y guardamos el registro
    const turso = createClient({
      url: tursoUrl,
      authToken: tursoToken,
    });

    await turso.execute(`
      CREATE TABLE IF NOT EXISTS consultas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pregunta TEXT NOT NULL,
        respuesta TEXT NOT NULL,
        creado_en DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await turso.execute({
      sql: "INSERT INTO consultas (pregunta, respuesta) VALUES (?, ?)",
      args: [texto.trim(), respuestaIA],
    });

    // 5. Devolvemos la respuesta de la IA al Frontend
    return NextResponse.json({
      resultado: respuestaIA,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Ocurrió un error interno en el servidor.",
      },
      { status: 500 }
    );
  }
}