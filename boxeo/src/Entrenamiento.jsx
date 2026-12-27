import { useEffect, useState } from "react";

// Cada golpe tiene los puntos (codo y puño) de los dos brazos para dibujar el muñeco
const GUARDIA = { izq: "100,75 118,95 128,62", der: "100,75 92,105 112,66" };

const golpes = [
  { nombre: "Guardia", pasos: "Pie izquierdo adelante, rodillas flexionadas, manos a la altura de la cara y mentón abajo.", pose: GUARDIA },
  { nombre: "1. Jab", pasos: "Extiende la mano izquierda en línea recta y devuélvela rápido a la cara.", pose: { ...GUARDIA, izq: "100,75 140,73 180,70" } },
  { nombre: "2. Recto", pasos: "Gira la cadera y el pie de atrás mientras lanzas la mano derecha.", pose: { ...GUARDIA, der: "100,75 138,76 176,72" } },
  { nombre: "3. Gancho", pasos: "Con el brazo izquierdo doblado, gira el tronco y golpea de lado.", pose: { ...GUARDIA, izq: "100,75 130,77 152,60" } },
  { nombre: "4. Uppercut", pasos: "Baja un poco las rodillas y sube la mano derecha impulsando con las piernas.", pose: { ...GUARDIA, der: "100,75 128,105 142,52" } },
];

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

function Muneco({ pose }) {
  return (
    <svg viewBox="0 0 220 220" role="img" aria-label="Esquema del golpe" fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
      <polyline points={pose.der} stroke="#ffc53d" />
      <circle cx="104" cy="48" r="18" fill="#f5f1e8" />
      <polyline points="100,75 92,135" stroke="#f5f1e8" />
      <polyline points="92,135 68,170 62,208" stroke="#f5f1e8" />
      <polyline points="92,135 124,168 128,208" stroke="#f5f1e8" />
      <polyline points={pose.izq} stroke="#ff5a4f" />
    </svg>
  );
}

function hablar(texto) {
  if (!window.speechSynthesis) return;
  const voz = new SpeechSynthesisUtterance(texto.replaceAll("-", ","));
  voz.lang = "es-CO";
  window.speechSynthesis.speak(voz);
}

export default function Entrenamiento({ onTerminar }) {
  const [golpe, setGolpe] = useState(golpes[0]);
  const [lanzando, setLanzando] = useState(false);
  const [nivel, setNivel] = useState("Principiante");
  const [tiempo, setTiempo] = useState(ROUND);
  const [ronda, setRonda] = useState(1);
  const [activo, setActivo] = useState(false);
  const [descanso, setDescanso] = useState(false);
  const [fin, setFin] = useState(false);
  const [combo, setCombo] = useState("Listo");

  // Alterna entre guardia y golpe para animar el muñeco
  useEffect(() => {
    const id = setInterval(() => setLanzando((v) => !v), 600);
    return () => clearInterval(id);
  }, []);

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
      <h1>Esquina Roja</h1>
      <p>Calienta 5 minutos antes de empezar. Si eres zurdo, invierte las manos y los pies.</p>

      <h2>Aprende los golpes</h2>
      {golpes.map((g) => (
        <button key={g.nombre} className={g === golpe ? "activo" : ""} onClick={() => setGolpe(g)}>
          {g.nombre}
        </button>
      ))}
      <div className="tarjeta">
        <Muneco pose={lanzando ? golpe.pose : GUARDIA} />
        <p>{golpe.pasos}</p>
        <small>Rojo: brazo izquierdo. Amarillo: brazo derecho.</small>
      </div>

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
