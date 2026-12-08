"use client";

import { useState } from "react";

export default function Home() {
  const [texto, setTexto] = useState("");
  const [respuesta, setRespuesta] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!texto.trim()) return;

    setCargando(true);
    setError("");
    setRespuesta("");

    try {
      // Enviamos el texto al Backend mediante una petición POST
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

      // Mostramos lo que respondió el servidor
      setRespuesta(data.resultado);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo conectar con el servidor"
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-indigo-400 mb-2">
          Mi App de Práctica — VibeThon
        </h1>
        <p className="text-slate-400 text-sm mb-6">
          Día 2: Conectando la pantalla (Frontend) con el servidor (Backend).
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
            {cargando ? "Enviando al servidor..." : "Procesar texto"}
          </button>
        </form>

        {error && (
          <div className="mt-6 p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 text-sm">
            {error}
          </div>
        )}

        {respuesta && (
          <div className="mt-6 p-4 rounded-xl bg-slate-800/70 border border-indigo-500/30 text-slate-200">
            <p className="text-xs uppercase tracking-wider text-indigo-400 font-semibold mb-1">
              Respuesta del Backend:
            </p>
            <p>{respuesta}</p>
          </div>
        )}
      </div>
    </main>
  );
}