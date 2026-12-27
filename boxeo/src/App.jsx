import { useEffect, useState } from "react";
import { api } from "./api";
import Login from "./Login";
import Entrenamiento from "./Entrenamiento";
import "./App.css";

export default function App() {
  const [dentro, setDentro] = useState(!!sessionStorage.getItem("token"));
  const [historial, setHistorial] = useState([]);
  const [aviso, setAviso] = useState("");

  function salir() {
    sessionStorage.removeItem("token");
    setHistorial([]);
    setDentro(false);
  }

  const cargar = () => api("/entrenamientos").then(setHistorial).catch((e) => setAviso(e.message));

  useEffect(() => {
    if (dentro) cargar();
  }, [dentro]);

  async function guardar(nivel) {
    try {
      await api("/entrenamientos", { nivel });
      cargar();
    } catch (e) {
      setAviso(e.message);
    }
  }

  if (!dentro) return <Login onEntrar={() => { setAviso(""); setDentro(true); }} />;

  return (
    <>
      <button onClick={salir}>Cerrar sesión</button>
      <p role="alert">{aviso}</p>
      <Entrenamiento onTerminar={guardar} />
      <h2>Mi historial</h2>
      {!historial.length && <p>Termina un entrenamiento y aparecerá aquí.</p>}
      <ul>
        {historial.map((h) => <li key={h.id}>{h.fecha} · {h.nivel}</li>)}
      </ul>
    </>
  );
}
