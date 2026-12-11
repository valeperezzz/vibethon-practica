"use client";

import { useState } from "react";

export default function Home() {
  const [texto, setTexto] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [copiado, setCopiado] = useState(false);

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return;

    setCargando(true);
    setError("");
    setRespuesta("");
    setCopiado(false);

    try {
      const res = await fetch("/api/procesar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ texto }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Error en la respuesta del servidor");
      }

      setRespuesta(data.resultado);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo conectar con el servidor"
      );
    } finally {
      setCargando(false);
    }
  };

  const copiarRespuesta = async () => {
    if (!respuesta) return;
    await navigator.clipboard.writeText(respuesta);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-indigo-400 mb-2">
          Asistente IA — VibeThon 2026
        </h1>
        <p className="text-slate-400 text-sm mb-6">
          Plantilla base conectada con Gemini API y base de datos Turso.
        </p>

        <form onSubmit={manejarEnvio} className="space-y-4">
          <textarea
            rows={4}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Escribe aquí tu consulta..."
            className="w-full rounded-xl bg-slate-800 border border-slate-700 p-4 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />

          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed font-semibold py-3 px-4 rounded-xl transition cursor-pointer"
          >
            {cargando ? "Procesando con IA..." : "Procesar texto"}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-sm">
            {error}
          </div>
        )}

        {respuesta && (
          <div className="mt-6 p-4 rounded-xl bg-slate-800/70 border border-indigo-500/30 text-slate-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs uppercase tracking-wider text-indigo-400 font-semibold">
                Respuesta de la IA:
              </p>
              <button
                type="button"
                onClick={copiarRespuesta}
                className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-200 px-3 py-1 rounded-lg transition cursor-pointer"
              >
                {copiado ? "¡Copiado!" : "Copiar"}
              </button>
            </div>
            <p className="whitespace-pre-line">{respuesta}</p>
          </div>
        )}
      </div>
    </main>
  );
}