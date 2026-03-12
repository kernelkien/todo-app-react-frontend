import { useState, useEffect } from "react";
import NewTaskPanel  from "./components/NewTaskPanel";
import TodoListPanel from "./components/TodoListPanel";

export default function App() {
  const [todos, setTodos] = useState([]);

  async function loadTodos() {
    const res  = await fetch("http://localhost:8080/api/todos");
    const data = await res.json();
    setTodos(data);
  }

  useEffect(() => {
    loadTodos();
  }, []);

  return (
    <div style={{
      display: "flex",
      height: "100vh",
      width: "100vw",
      background: "#b8cfe0",
      padding: "20px",
      gap: "24px",
      boxSizing: "border-box",
    }}>
      <NewTaskPanel onAdd={loadTodos} />
      <TodoListPanel todos={todos} onUpdated={loadTodos} onDeleted={loadTodos}/>
    </div>
  );
}