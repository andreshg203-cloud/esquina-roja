# Capa de datos: aquí vive todo lo de SQLite
import sqlite3
from contextlib import contextmanager

@contextmanager
def conectar():
    con = sqlite3.connect("boxeo.db")
    try:
        with con:  # guarda los cambios, o los deshace si algo falla
            yield con
    finally:
        con.close()

def crear_tablas():
    with conectar() as con:
        con.executescript("""
        CREATE TABLE IF NOT EXISTS usuarios(id INTEGER PRIMARY KEY, nombre TEXT UNIQUE, sal BLOB, clave BLOB);
        CREATE TABLE IF NOT EXISTS sesiones(token TEXT PRIMARY KEY, usuario_id INTEGER, expira TEXT);
        CREATE TABLE IF NOT EXISTS entrenamientos(id INTEGER PRIMARY KEY, usuario_id INTEGER, nivel TEXT,
            fecha TEXT DEFAULT (datetime('now','localtime')));
        """)
