import { useEffect, useState } from "react";

const niveles = {
  Principiante: ["1", "1 - 1", "1 - 2", "1 - 1 - 2"],
  Intermedio: ["1 - 2 - 3", "1 - 4 - 3", "1 - 2 - 3 - 2", "1 - 1 - 4"],
};

const ROUND = 120;
const DESCANSO = 30;
const RONDAS = 3;

const estilos = `
  body { margin: 0; display: block; background: #101a2e; color: #f5f1e8; font-family: system-ui, sans-serif; }
  #root { max-width: 560px; margin: 0 auto; padding: 20px; text-align: left; }
  h1, h2 { color: #ff5a4f; }
  button { font: inherit; padding: 9px 14px; margin: 0 8px 8px 0; border: 2px solid #ff5a4f; border-radius: 8px; background: none; color: #f5f1e8; font-weight: 700; cursor: pointer; }
  button.activo { background: #ff5a4f; color: #101a2e; }
  .tarjeta { background: #1b2945; padding: 16px; border-radius: 12px; }
  svg { display: block; width: 100%; max-height: 260px; }
  .reloj { font-size: 4rem; font-weight: 800; }
  .combo { font-size: 2.2rem; min-height: 1.4em; margin-bottom: 12px; }
`;

function hablar(texto) {
  if (!window.speechSynthesis) return;
  const voz = new SpeechSynthesisUtterance(texto.replaceAll("-", ","));
  voz.lang = "es-CO";
  window.speechSynthesis.speak(voz);
}

export default function Entrenamiento({ onTerminar }) {
  const [nivel, setNivel] = useState("Principiante");
  const [tiempo, setTiempo] = useState(ROUND);
  const [ronda, setRonda] = useState(1);
  const [activo, setActivo] = useState(false);
  const [descanso, setDescanso] = useState(false);
  const [fin, setFin] = useState(false);
  const [combo, setCombo] = useState("Listo");

  // Cronómetro
  useEffect(() => {
    if (!activo) return;
    const id = setTimeout(() => {
      if (tiempo > 0) {
        if (!descanso && tiempo % 4 === 0) {
          const lista = niveles[nivel];
          const nuevo = lista[Math.floor(Math.random() * lista.length)];
          setCombo(nuevo);
          hablar(nuevo);
        }
        setTiempo(tiempo - 1);
      } else if (descanso) {
        setDescanso(false);
        setRonda(ronda + 1);
        setTiempo(ROUND);
      } else if (ronda < RONDAS) {
        setDescanso(true);
        setTiempo(DESCANSO);
        hablar("Descanso");
      } else {
        setActivo(false);
        setFin(true);
        hablar("Entrenamiento terminado");
        onTerminar(nivel);
      }
    }, 1000);
    return () => clearTimeout(id);
  }, [activo, tiempo, descanso, ronda, nivel]);

  function reiniciar() {
    setActivo(false);
    setDescanso(false);
    setFin(false);
    setRonda(1);
    setTiempo(ROUND);
    setCombo("Listo");
  }

  const reloj = `${Math.floor(tiempo / 60)}:${String(tiempo % 60).padStart(2, "0")}`;

  return (
    <>
      <style>{estilos}</style>

      <h2>Entrena</h2>
      {Object.keys(niveles).map((n) => (
        <button key={n} className={n === nivel ? "activo" : ""} onClick={() => setNivel(n)}>
          {n}
        </button>
      ))}
      <div className="tarjeta">
        <div>{descanso ? "Descanso" : `Round ${ronda} de ${RONDAS}`}</div>
        <div className="reloj">{reloj}</div>
        <div className="combo">{fin ? "¡Terminaste!" : descanso ? "Respira" : combo}</div>
        <button className="activo" onClick={fin ? reiniciar : () => setActivo(!activo)}>
          {fin ? "Otra vez" : activo ? "Pausar" : "Empezar"}
        </button>
        <button onClick={reiniciar}>Reiniciar</button>
      </div>
    </>
  );
}
