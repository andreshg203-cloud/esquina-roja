// Cambie este correo por el que quiera usar para atender solicitudes
const CONTACTO = "su-correo@ejemplo.com";

const secciones = [
  ["1. Qué es la app", "Esquina Roja es un proyecto educativo para aprender nociones de boxeo. No reemplaza a un entrenador ni a un médico."],
  ["2. Edad", "Solo pueden crear cuenta personas mayores de 18 años."],
  ["3. Salud y riesgo", "Consulte a un médico antes de entrenar si tiene alguna condición o dudas. Deténgase si siente dolor, mareo o falta de aire inusual. Usted entrena bajo su propia responsabilidad."],
  ["4. Su cuenta", "Cuide su contraseña y no suplante a otras personas."],
  ["5. Datos que se guardan", "Usuario, contraseña cifrada, historial de entrenamientos y, si completa su perfil, peso, edad y objetivo. Se usan solo para que la app funcione y se personalice."],
  ["6. Sus derechos", "Según la Ley 1581 de 2012 puede conocer, actualizar, corregir y pedir que se eliminen sus datos. En Perfil puede borrar peso, edad y objetivo; para eliminar la cuenta, escriba al correo de contacto."],
  ["7. Cambios", "Estos términos pueden actualizarse; la versión vigente se muestra en esta pantalla."],
];

export default function Terminos({ onCerrar }) {
  return (
    <div className="login" style={{ textAlign: "left" }}>
      <h2>Términos y condiciones</h2>
      {secciones.map(([titulo, texto]) => (
        <p key={titulo}><strong>{titulo}.</strong> {texto}</p>
      ))}
      <p>Contacto: {CONTACTO}</p>
      <button type="button" onClick={onCerrar}>Volver</button>
    </div>
  );
}
