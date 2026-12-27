import { useEffect, useState } from "react";
import { api } from "./api";

const consejos = {
  "Aprender técnica": "Empieza en Principiante y repite cada golpe despacio frente a un espejo.",
  "Ponerme en forma": "Haz los 3 rounds completos a un ritmo en el que mantengas la técnica.",
  "Defensa personal": "Prioriza la guardia y las defensas del nivel Avanzado. Complementa con clases presenciales.",
};

export default function Perfil() {
  const [datos, setDatos] = useState({ peso: "", edad: "", objetivo: "Aprender técnica" });
  const [guardado, setGuardado] = useState(null);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    api("/perfil").then((p) => { if (p) { setDatos(p); setGuardado(p); } }).catch((e) => setAviso(e.message));
  }, []);

  const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value });

  async function guardar(e) {
    e.preventDefault();
    try {
      setGuardado(await api("/perfil", { ...datos, peso: Number(datos.peso), edad: Number(datos.edad) }));
      setAviso("Perfil guardado");
    } catch {
      setAviso("Revisa los datos: edad desde 18 y peso entre 35 y 200 kg");
    }
  }

  async function borrar() {
    try {
      await api("/perfil/borrar", {});
      setGuardado(null);
      setDatos({ peso: "", edad: "", objetivo: "Aprender técnica" });
      setAviso("Datos borrados");
    } catch (e) {
      setAviso(e.message);
    }
  }

  const guantes = guardado && (guardado.peso < 60 ? 12 : guardado.peso <= 80 ? 14 : 16);

  return (
    <>
      <h2>Mi perfil</h2>
      <form className="tarjeta" onSubmit={guardar}>
        <input name="peso" type="number" step="0.1" placeholder="Peso (kg)" value={datos.peso} onChange={cambiar} required />
        <input name="edad" type="number" placeholder="Edad" value={datos.edad} onChange={cambiar} required />
        <select name="objetivo" value={datos.objetivo} onChange={cambiar}>
          {Object.keys(consejos).map((o) => <option key={o}>{o}</option>)}
        </select>
        <p><label><input type="checkbox" required /> Acepto que se guarden estos datos para personalizar la app</label></p>
        <button>Guardar</button>
        {guardado && <button type="button" onClick={borrar}>Borrar mis datos</button>}
        <p role="status">{aviso}</p>
        {guardado && <p>{consejos[guardado.objetivo]} Guantes orientativos: {guantes} oz.</p>}
      </form>
    </>
  );
}
