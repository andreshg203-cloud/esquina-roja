import { useEffect, useState } from "react";
import { api } from "./api";
import Login from "./Login";
import Perfil from "./Perfil";
import Plan from "./Plan";
import Tecnica from "./Tecnica";
import Entrenamiento from "./Entrenamiento";
import "./App.css";

export default function App() {
  const [dentro, setDentro] = useState(!!sessionStorage.getItem("token"));
  const [historial, setHistorial] = useState([]);
  const [aviso, setAviso] = useState("");
  const [pestana, setPestana] = useState("Técnica");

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
      <h1>Esquina Roja</h1>
      <nav>
        {["Técnica", "Entrenar", "Perfil", "Plan", "Historial"].map((p) => (
          <button key={p} className={p === pestana ? "activo" : ""} onClick={() => setPestana(p)}>{p}</button>
        ))}
      </nav>
      <p role="alert">{aviso}</p>

      {/* Se ocultan en vez de quitarse, para que el cronómetro no se reinicie */}
      <div hidden={pestana !== "Técnica"}>
        <p>Calienta 5 minutos antes de empezar. Si eres zurdo, invierte las manos y los pies.</p>
        <Tecnica />
      </div>
      <div hidden={pestana !== "Entrenar"}>
        <Entrenamiento onTerminar={guardar} />
      </div>
      <div hidden={pestana !== "Perfil"}>
        <Perfil />
      </div>
      {/* Se monta al abrirlo para leer el perfil más reciente */}
      {pestana === "Plan" && <Plan historial={historial} />}
      <div hidden={pestana !== "Historial"}>
        <h2>Mi historial</h2>
        {!historial.length && <p>Termina un entrenamiento y aparecerá aquí.</p>}
        <ul>
          {historial.map((h) => <li key={h.id}>{h.fecha} · {h.nivel}</li>)}
        </ul>
      </div>
    </>
  );
}
