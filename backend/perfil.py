# Rutas del perfil del usuario
from typing import Literal
from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from auth import usuario_actual
from database import conectar

router = APIRouter()
with conectar() as con:
    con.execute("CREATE TABLE IF NOT EXISTS perfiles(usuario_id INTEGER PRIMARY KEY, peso REAL, edad INTEGER, objetivo TEXT)")

class Perfil(BaseModel):
    peso: float = Field(ge=35, le=200)
    edad: int = Field(ge=18, le=90)
    objetivo: Literal["Aprender técnica", "Ponerme en forma", "Defensa personal"]

@router.get("/perfil")
def ver(uid: int = Depends(usuario_actual)):
    with conectar() as con:
        f = con.execute("SELECT peso,edad,objetivo FROM perfiles WHERE usuario_id=?", (uid,)).fetchone()
    return {"peso": f[0], "edad": f[1], "objetivo": f[2]} if f else None

@router.post("/perfil")
def guardar(p: Perfil, uid: int = Depends(usuario_actual)):
    with conectar() as con:
        con.execute("INSERT OR REPLACE INTO perfiles VALUES(?,?,?,?)", (uid, p.peso, p.edad, p.objetivo))
    return p

@router.post("/perfil/borrar")
def borrar(uid: int = Depends(usuario_actual)):
    with conectar() as con:
        con.execute("DELETE FROM perfiles WHERE usuario_id=?", (uid,))
    return {"ok": True}
