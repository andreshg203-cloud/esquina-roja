import { useState } from "react";
import { api } from "./api";

export default function Login({ onEntrar }) {
  const [nombre, setNombre] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");

  async function enviar(ruta) {
    try {
      const { token } = await api(ruta, { nombre, clave });
      sessionStorage.setItem("token", token);
      onEntrar();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <form className="login" onSubmit={(e) => { e.preventDefault(); enviar("/login"); }}>
      <h1>Esquina Roja</h1>
      <input placeholder="Usuario" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <input placeholder="Contraseña" type="password" value={clave} onChange={(e) => setClave(e.target.value)} />
      <button>Iniciar sesión</button>
      <button type="button" onClick={() => enviar("/registro")}>Crear cuenta</button>
      <p role="alert">{error}</p>
    </form>
  );
}
