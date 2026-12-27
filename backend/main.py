# API: las rutas que usa el frontend
import sqlite3
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from auth import cifrar, coincide, crear_token, usuario_actual
from database import conectar, crear_tablas

app = FastAPI(title="Esquina Roja API")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_methods=["*"], allow_headers=["*"])
crear_tablas()

from perfil import router as perfil_router
app.include_router(perfil_router)

class Cuenta(BaseModel):
    nombre: str = Field(min_length=3, max_length=30)
    clave: str = Field(min_length=6, max_length=60)

class Entrenamiento(BaseModel):
    nivel: str

@app.post("/registro")
def registro(c: Cuenta):
    sal, clave = cifrar(c.clave)
    try:
        with conectar() as con:
            uid = con.execute("INSERT INTO usuarios(nombre,sal,clave) VALUES(?,?,?)",
                              (c.nombre, sal, clave)).lastrowid
    except sqlite3.IntegrityError:
        raise HTTPException(400, "Ese usuario ya existe")
    return {"token": crear_token(uid)}

@app.post("/login")
def login(c: Cuenta):
    with conectar() as con:
        fila = con.execute("SELECT id,sal,clave FROM usuarios WHERE nombre=?", (c.nombre,)).fetchone()
    if not fila or not coincide(c.clave, fila[1], fila[2]):
        raise HTTPException(401, "Usuario o contraseña incorrectos")
    return {"token": crear_token(fila[0])}

@app.post("/entrenamientos")
def guardar(e: Entrenamiento, uid: int = Depends(usuario_actual)):
    with conectar() as con:
        con.execute("INSERT INTO entrenamientos(usuario_id,nivel) VALUES(?,?)", (uid, e.nivel))
    return {"ok": True}

@app.get("/entrenamientos")
def historial(uid: int = Depends(usuario_actual)):
    with conectar() as con:
        filas = con.execute("SELECT id,nivel,fecha FROM entrenamientos WHERE usuario_id=? ORDER BY id DESC",
                            (uid,)).fetchall()
    return [{"id": f[0], "nivel": f[1], "fecha": f[2]} for f in filas]
