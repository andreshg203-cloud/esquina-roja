import { useEffect, useState } from "react";
import { api } from "./api";

const objetivos = {
  "Aprender técnica": { dias: 3, enfoque: "10 minutos de golpes despacio frente al espejo antes del cronómetro." },
  "Ponerme en forma": { dias: 4, enfoque: "Completa los 3 rounds sin perder la guardia." },
  "Defensa personal": { dias: 3, enfoque: "Practica esquiva y bloqueo (nivel Avanzado en Técnica)." },
};

export default function Plan({ historial }) {
  const [perfil, setPerfil] = useState(undefined);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/perfil").then(setPerfil).catch((e) => setError(e.message));
  }, []);

  if (error) return <p role="alert">{error}</p>;
  if (perfil === undefined) return <p>Cargando...</p>;
  if (!perfil) return <p>Completa tu pestaña Perfil para ver tu plan.</p>;

  const { dias, enfoque } = objetivos[perfil.objetivo];
  const nivel = historial.length < 6 ? "Principiante" : "Intermedio";
  const haceUnaSemana = Date.now() - 7 * 24 * 60 * 60 * 1000;
  // Días distintos entrenados en los últimos 7
  const hechos = new Set(
    historial.filter((h) => new Date(h.fecha.replace(" ", "T")) > haceUnaSemana).map((h) => h.fecha.slice(0, 10))
  ).size;

  return (
    <>
      <h2>Tu plan</h2>
      <div className="tarjeta">
        <p><strong>Objetivo:</strong> {perfil.objetivo}</p>
        <p><strong>Nivel sugerido:</strong> {nivel}</p>
        <p><strong>Meta:</strong> {dias} días por semana, con descanso entre ellos cuando puedas.</p>
        <p>{enfoque}</p>
        <progress max={dias} value={Math.min(hechos, dias)} style={{ width: "100%" }} />
        <p>{hechos} de {dias} días en la última semana</p>
        {perfil.edad >= 45 && <p>Antes de subir la intensidad, consulta con un médico.</p>}
        <p><small>Si sientes dolor, mareo o falta de aire inusual, detente. Es una guía general, no reemplaza a un entrenador.</small></p>
      </div>
    </>
  );
}
