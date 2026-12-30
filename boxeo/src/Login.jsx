import { useState } from "react";
import { api } from "./api";
import Terminos from "./Terminos";

export default function Login({ onEntrar }) {
  const [nombre, setNombre] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [acepta, setAcepta] = useState(false);
  const [verTerminos, setVerTerminos] = useState(false);

  async function enviar(ruta) {
    if (ruta === "/registro" && !acepta) {
      setError("Para crear la cuenta debe aceptar los términos y condiciones");
      return;
    }
    try {
      const { token } = await api(ruta, { nombre, clave });
      sessionStorage.setItem("token", token);
      onEntrar();
    } catch (e) {
      setError(e.message);
    }
  }

  if (verTerminos) return <Terminos onCerrar={() => setVerTerminos(false)} />;

  return (
    <form className="login" onSubmit={(e) => { e.preventDefault(); enviar("/login"); }}>
      <h1>Esquina Roja</h1>
      <input placeholder="Usuario" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <input placeholder="Contraseña" type="password" value={clave} onChange={(e) => setClave(e.target.value)} />
      <button>Iniciar sesión</button>
      <label>
        <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} /> Soy mayor de 18 y acepto los términos
      </label>
      <button type="button" onClick={() => setVerTerminos(true)}>Leer términos y condiciones</button>
      <button type="button" onClick={() => enviar("/registro")}>Crear cuenta</button>
      <p role="alert">{error}</p>
    </form>
  );
}
