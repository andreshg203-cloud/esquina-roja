import { useEffect, useState } from "react";

// Posición base: cabeza, cadera, codo y puño de cada brazo (izq adelante, der atrás)
const G = { cab: [106, 52], cad: [94, 138], ci: [130, 104], pi: [132, 66], cd: [94, 112], pd: [116, 70] };
const pose = (cambios) => ({ ...G, ...cambios });

// Cada movimiento: guardia, carga, impacto
const niveles = {
  Principiante: [
    { nombre: "1. Jab", carga: pose({ cad: [98, 138] }), impacto: pose({ cab: [112, 54], ci: [148, 78], pi: [192, 70] }),
      claves: ["Sale recto desde la cara", "Gira el puño al final", "La otra mano protege el mentón"], error: "Bajar la mano al regresar." },
    { nombre: "2. Recto", carga: pose({ cad: [90, 140], cd: [84, 112] }), impacto: pose({ cab: [118, 56], cad: [104, 140], cd: [142, 80], pd: [190, 74] }),
      claves: ["Gira el pie de atrás", "La cadera empuja", "Mentón detrás del hombro"], error: "Golpear solo con el brazo." },
  ],
  Intermedio: [
    { nombre: "3. Gancho", carga: pose({ cad: [90, 142], ci: [110, 98], pi: [120, 74] }), impacto: pose({ cab: [100, 56], ci: [134, 74], pi: [164, 66] }),
      claves: ["Codo cerca de 90 grados", "Gira cadera y pie delantero", "Codo a la altura del puño"], error: "Abrir demasiado el brazo." },
    { nombre: "4. Uppercut", carga: pose({ cab: [106, 66], cad: [94, 150], cd: [98, 134], pd: [126, 124] }), impacto: pose({ cab: [112, 48], cd: [132, 104], pd: [150, 48] }),
      claves: ["Flexiona las rodillas", "Impulsa desde las piernas", "Recorrido corto"], error: "Bajar el puño hasta la cintura." },
  ],
  Avanzado: [
    { nombre: "Esquiva", carga: G, impacto: pose({ cab: [122, 84], cad: [94, 148], pi: [146, 92], pd: [130, 96], ci: [138, 126], cd: [102, 134] }),
      claves: ["Muévete poco", "Dobla rodillas, no la espalda", "No quites la vista del frente"], error: "Inclinarte de más y perder equilibrio." },
    { nombre: "Bloqueo", carga: G, impacto: pose({ cab: [98, 60], ci: [124, 102], pi: [122, 56], cd: [108, 108], pd: [114, 58] }),
      claves: ["Guantes pegados a la frente", "Codos cerrados", "Responde enseguida"], error: "Cerrar los ojos." },
  ],
};

const fases = ["Guardia", "Carga", "Impacto", "Regreso"];
const linea = (...p) => p.map((q) => q.join(",")).join(" ");

function Muneco({ p }) {
  const cuello = [p.cab[0] - 4, p.cab[1] + 26];
  const brazo = (codo, puno, color) => (
    <>
      <polyline points={linea(cuello, codo, puno)} stroke={color} />
      <circle cx={puno[0]} cy={puno[1]} r="11" fill={color} stroke="none" />
    </>
  );
  return (
    <svg viewBox="0 0 220 240" role="img" aria-label="Esquema del movimiento" fill="none" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
      <line x1="20" y1="226" x2="200" y2="226" stroke="#44444f" strokeWidth="3" />
      {brazo(p.cd, p.pd, "#ffc53d")}
      <polyline points={linea(cuello, p.cad)} stroke="#f6f1e7" strokeWidth="18" />
      <polyline points={linea(p.cad, [66, 176], [54, 222])} stroke="#a9a7b3" strokeWidth="11" />
      <polyline points={linea(p.cad, [132, 176], [134, 222])} stroke="#f6f1e7" strokeWidth="11" />
      <circle cx={p.cab[0]} cy={p.cab[1]} r="19" fill="#f6f1e7" stroke="none" />
      {brazo(p.ci, p.pi, "#e63946")}
    </svg>
  );
}

function Video({ nombre }) {
  const archivo = nombre.replace(/^\d\. /, "").toLowerCase() + ".mp4";
  const [falta, setFalta] = useState(false);
  if (falta) return <p><small>Aún no hay video: agrega {archivo} en public/videos.</small></p>;
  return <video src={"/videos/" + archivo} controls loop muted playsInline width="100%" onError={() => setFalta(true)} />;
}

export default function Tecnica() {
  const [nivel, setNivel] = useState("Principiante");
  const [mov, setMov] = useState(niveles.Principiante[0]);
  const [fase, setFase] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const id = setTimeout(() => setFase((fase + 1) % 4), 800);
    return () => clearTimeout(id);
  }, [auto, fase]);

  const elegirNivel = (n) => { setNivel(n); setMov(niveles[n][0]); setFase(0); };

  return (
    <>
      <h2>Técnica por niveles</h2>
      {Object.keys(niveles).map((n) => (
        <button key={n} className={n === nivel ? "activo" : ""} onClick={() => elegirNivel(n)}>{n}</button>
      ))}
      <div className="tarjeta">
        {niveles[nivel].map((m) => (
          <button key={m.nombre} className={m === mov ? "activo" : ""} onClick={() => { setMov(m); setFase(0); }}>{m.nombre}</button>
        ))}
        <Muneco p={[G, mov.carga, mov.impacto, G][fase]} />
        <p><strong>Fase: {fases[fase]}</strong></p>
        <button onClick={() => setAuto(!auto)}>{auto ? "Pausar" : "Animar"}</button>
        <button onClick={() => { setAuto(false); setFase((fase + 1) % 4); }}>Paso a paso</button>
        <Video key={mov.nombre} nombre={mov.nombre} />
        {mov.claves.map((c) => <p key={c}>✔ {c}</p>)}
        <p><small>Error común: {mov.error}</small></p>
      </div>
    </>
  );
}
