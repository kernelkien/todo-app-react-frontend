import { useState } from "react";
import { inputStyle } from "../styles/shared";
import TodoItem     from "./TodoItem";
import searchIcon   from "../assets/search.svg";
import doneIcon     from "../assets/done.svg";
import trashcanIcon from "../assets/trashcan.svg";

export default function TodoListPanel({ todos, onUpdated, onDeleted }) {
  const [selected,   setSelected]    = useState(new Set());
  const [keyword,    setKeyword]     = useState("");
  const [searchTerm, setSearchTerm]  = useState("");
  const [expandedId, setExpandedId]  = useState(null);
  const [hoverDone,  setHoverDone]   = useState(false);
  const [hoverRemove,setHoverRemove] = useState(false);

  function toggleSelect(id) {
    setSelected(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  }

  function handleSearch() {
    setSearchTerm(keyword.trim());
  }

  const filteredTodos = todos.filter(todo => {
    if (!searchTerm) return true;
    return todo.title.toLowerCase().includes(searchTerm.toLowerCase());
  });

  async function handleDone() {
    if (selected.size === 0) {
      alert("Vui lòng chọn ít nhất 1 task");
      return;
    }
    await Promise.all(
      [...selected].map(id =>
        fetch(`http://localhost:8080/api/todos/${id}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "DONE" }),
        })
      )
    );
    setSelected(new Set());
    onUpdated();
  }

  async function handleRemove() {
    if (selected.size === 0) {
      alert("Vui lòng chọn ít nhất 1 task");
      return;
    }
    await Promise.all(
      [...selected].map(id =>
        fetch(`http://localhost:8080/api/todos/${id}`, { method: "DELETE" })
      )
    );
    setSelected(new Set());
    onDeleted();
  }

  return (
    <div style={{
      flex: 1,
      background: "#ffffff",
      borderRadius: "12px",
      padding: "20px",
      display: "flex",
      flexDirection: "column",
      gap: "14px",
      minWidth: 0,
      minHeight: 0,
      overflow: "hidden",
    }}>

      {/* Header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexShrink: 0,
      }}>
        <h2 style={{ fontWeight: 700, fontSize: "22px", color: "#1a5fa8", margin: 0 }}>
          Todo list
        </h2>

        <div style={{ position: "relative", width: "220px" }}>
          <input
            type="text"
            placeholder="keyword"
            value={keyword}
            onChange={e => setKeyword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()}
            style={{ ...inputStyle, width: "100%", paddingRight: "34px", fontSize: "0.88rem" }}
          />
          <button
            onClick={handleSearch}
            style={{
              position: "absolute",
              right: "6px",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "2px",
              display: "flex",
              alignItems: "center",
            }}
          >
            <img src={searchIcon} alt="search" style={{ width: "18px", height: "18px" }} />
          </button>
        </div>
      </div>

      {/* Danh sách todos */}
      <div style={{
        border: "1px solid #d0dce8",
        borderRadius: "8px",
        padding: "8px",
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
      }}>

        {filteredTodos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onUpdated={onUpdated}
            onDeleted={onDeleted}
            isChecked={selected.has(todo.id)}
            onCheck={() => toggleSelect(todo.id)}
            expandedId={expandedId}
            onExpand={setExpandedId}
          />
        ))}
      </div>

      {/* Bulk Action */}
      <div style={{
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 20px",
        background: "#f0f4f8",
        borderRadius: "10px",
      }}>
        <span style={{ color: "#6b7a8d", fontWeight: 600, fontSize: "0.9rem" }}>
          Bulk Action
        </span>

        <div style={{ display: "flex", gap: "12px" }}>

          {/* Nút Done */}
          <button
            onClick={handleDone}
            onMouseEnter={() => setHoverDone(true)}
            onMouseLeave={() => setHoverDone(false)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 18px",
              background: hoverDone ? "#154d8c" : "#1a5fa8",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              fontWeight: 600,
              fontSize: "0.85rem",
              cursor: "pointer",
            }}
          >
            <img
              src={doneIcon}
              alt="done"
              style={{
                width: "14px",
                height: "14px",
                filter: "brightness(0) invert(1)",
              }}
            />
            Done
          </button>

          {/* Nút Remove */}
          <button
            onClick={handleRemove}
            onMouseEnter={() => setHoverRemove(true)}
            onMouseLeave={() => setHoverRemove(false)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "8px 18px",
              background: hoverRemove ? "#154d8c" : "#ffffff",
              color: hoverRemove ? "#ffffff" : "#1a5fa8",
              border: "1.5px solid #1a5fa8",
              borderRadius: "8px",
              fontWeight: 600,
              fontSize: "0.85rem",
              cursor: "pointer",
            }}
          >
            <img
              src={trashcanIcon}
              alt="remove"
              style={{
                width: "14px",
                height: "14px",
                filter: hoverRemove
                  ? "brightness(0) invert(1)"
                  : "invert(24%) sepia(98%) saturate(500%) hue-rotate(190deg)",
              }}
            />
            Remove
          </button>

        </div>
      </div>
    </div>
  );
}