# Seguridad: contraseñas cifradas (hash) y tokens de sesión
import hashlib, hmac, os, secrets
from fastapi import Header, HTTPException
from database import conectar

def cifrar(clave: str, sal: bytes = None):
    sal = sal or os.urandom(16)
    return sal, hashlib.pbkdf2_hmac("sha256", clave.encode(), sal, 600_000)

def coincide(clave: str, sal: bytes, guardada: bytes):
    return hmac.compare_digest(cifrar(clave, sal)[1], guardada)

def crear_token(usuario_id: int):
    token = secrets.token_urlsafe(32)
    with conectar() as con:
        con.execute("INSERT INTO sesiones VALUES(?,?,datetime('now','+1 day'))", (token, usuario_id))
    return token

def usuario_actual(authorization: str = Header("")):
    with conectar() as con:
        fila = con.execute("SELECT usuario_id FROM sesiones WHERE token=? AND expira > datetime('now')",
                           (authorization.removeprefix("Bearer "),)).fetchone()
    if not fila:
        raise HTTPException(401, "Inicia sesión de nuevo")
    return fila[0]
