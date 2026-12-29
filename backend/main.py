from contextlib import asynccontextmanager
from pathlib import Path
import sqlite3
from typing import Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

DB_PATH = Path(__file__).with_name("careerforge.db")

def connect():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    with connect() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                difficulty TEXT NOT NULL CHECK(difficulty IN ('Easy','Medium','Hard')),
                completed INTEGER NOT NULL DEFAULT 0
            )
        """)

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield

app = FastAPI(title="CareerForge API", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Restrict to your deployed frontend domain before production.
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["*"],
)

class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    difficulty: Literal["Easy", "Medium", "Hard"] = "Easy"

class TaskUpdate(BaseModel):
    completed: bool

def as_dict(row):
    return {"id": row["id"], "title": row["title"], "difficulty": row["difficulty"], "completed": bool(row["completed"])}

@app.get("/health")
def health():
    return {"status": "ok", "service": "CareerForge API"}

@app.get("/tasks")
def list_tasks():
    with connect() as conn:
        rows = conn.execute("SELECT * FROM tasks ORDER BY id DESC").fetchall()
    return [as_dict(row) for row in rows]

@app.post("/tasks", status_code=201)
def create_task(task: TaskCreate):
    title = task.title.strip()
    if not title:
        raise HTTPException(status_code=422, detail="Task title cannot be blank")
    with connect() as conn:
        cursor = conn.execute("INSERT INTO tasks(title, difficulty) VALUES (?, ?)", (title, task.difficulty))
        row = conn.execute("SELECT * FROM tasks WHERE id = ?", (cursor.lastrowid,)).fetchone()
    return as_dict(row)

@app.patch("/tasks/{task_id}")
def update_task(task_id: int, update: TaskUpdate):
    with connect() as conn:
        cursor = conn.execute("UPDATE tasks SET completed = ? WHERE id = ?", (int(update.completed), task_id))
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Task not found")
        row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    return as_dict(row)

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    with connect() as conn:
        cursor = conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Task not found")
    return {"deleted": True, "id": task_id}
