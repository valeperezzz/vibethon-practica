import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // 1. Leemos el paquete JSON que envió el Frontend
    const body = await request.json();
    const texto = body.texto;

    // 2. Validamos que no llegue vacío
    if (!texto || typeof texto !== "string") {
      return NextResponse.json(
        { error: "Debes enviar un texto válido." },
        { status: 400 }
      );
    }

    // 3. Procesamos el dato en el servidor (hoy contamos palabras; mañana irá la IA aquí)
    const palabras = texto.trim().split(/\s+/).length;
    const respuestaServidor = `El servidor recibió tu mensaje: "${texto.trim()}" (tiene ${palabras} ${palabras === 1 ? "palabra" : "palabras"}).`;

    // 4. Devolvemos la respuesta en formato JSON al Frontend
    return NextResponse.json({
      resultado: respuestaServidor,
    });
  } catch {
    return NextResponse.json(
      { error: "Ocurrió un error al procesar la petición en el servidor." },
      { status: 500 }
    );
  }
}