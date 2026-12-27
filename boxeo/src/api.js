// Única puerta de comunicación con el backend
const URL = "http://localhost:8000";

export async function api(ruta, datos) {
  const token = sessionStorage.getItem("token");
  const res = await fetch(URL + ruta, {
    method: datos ? "POST" : "GET",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: datos && JSON.stringify(datos),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(typeof json.detail === "string" ? json.detail : "Usuario mínimo 3 letras y contraseña mínimo 6");
  }
  return json;
}
