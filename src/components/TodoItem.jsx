import { useState } from "react";
import { labelStyle, inputStyle, iconBtnStyle } from "../styles/shared";
import trashcanIcon from "../assets/trashcan.svg";
import infoIcon     from "../assets/info.svg";

export default function TodoItem({ todo, onUpdated, onDeleted, isChecked, onCheck, expandedId, onExpand }) {

  const [title,      setTitle]      = useState(todo.title);
  const [desc,       setDesc]       = useState(todo.description);
  const [dueDate,    setDueDate]    = useState(todo.dueDate);
  const [priority,   setPriority]   = useState(todo.priority);
  const [hoverTrash, setHoverTrash] = useState(false);
  const [hoverInfo,  setHoverInfo]  = useState(false);
  const [uploading,  setUploading]  = useState(false);

  const [imageUrls,  setImageUrls]  = useState(todo.images ? todo.images.map(img => img.imageUrl) : []);
  const [thumbUrls,  setThumbUrls]  = useState(todo.images ? todo.images.map(img => img.thumbUrl) : []);

  const showForm = expandedId === todo.id;

  const PRIORITY_COLOR = {
    LOW:    "#4caf50",
    NORMAL: "#95989e",
    HIGH:   "#ff5722",
  };

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Vui lòng chọn file ảnh");
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res  = await fetch("http://localhost:8080/api/images/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      setImageUrls(prev => [...prev, data.imageUrl]);
      setThumbUrls(prev => [...prev, data.thumbUrl]);

      e.target.value = "";
    } catch {
      alert("Lỗi khi upload ảnh");
    } finally {
      setUploading(false);
    }
  }

  function handleRemoveImage(index) {
    setImageUrls(prev => prev.filter((img, i) => i !== index));
    setThumbUrls(prev => prev.filter((img, i) => i !== index));
  }

  async function handleUpdate() {
    if (!title.trim() || !desc.trim() || !dueDate) {
      alert("Vui lòng điền đủ các trường");
      return;
    }

    const res = await fetch(`http://localhost:8080/api/todos/${todo.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: desc,
        dueDate,
        priority,
        imageUrls,
        thumbUrls,
      }),
    });
    if (res.ok) {
      onUpdated();
    } else {
      alert("Lỗi khi update");
    }
  }

  async function handleDelete() {
    const res = await fetch(`http://localhost:8080/api/todos/${todo.id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      onDeleted();
    } else {
      alert("Lỗi khi xóa");
    }
  }

  function handleToggleForm() {
    onExpand(showForm ? null : todo.id);
  }

  return (
    <div style={{
      borderRadius: "8px",
      overflow: "hidden",
      flexShrink: 0,
    }}>

      {/* todo */}
      <div style={{
        display: "flex",
        alignItems: "center",
        padding: "10px 12px",
        background: isChecked ? "#eef4ff" : "#f7f9fb",
        gap: "10px",
        borderRadius: "8px",
        borderLeft: todo.status === "DONE" ? "4px solid #1a5fa8" : "4px solid transparent"
      }}>

        <input
          type="checkbox"
          checked={isChecked}
          onChange={onCheck}
          style={{ width: "16px", height: "16px", cursor: "pointer" }}
        />

        <span style={{
          background: PRIORITY_COLOR[todo.priority],
          color: "#ffffff",
          fontSize: "0.72rem",
          fontWeight: 700,
          padding: "2px 10px",
          borderRadius: "20px",
          flexShrink: 0,
        }}>
          {todo.priority.toLowerCase()}
        </span>

        <span style={{
          flex: 1,
          fontWeight: 500,
          fontSize: "0.95rem",
          color: "#1e2a38",
        }}>
          {todo.title}
        </span>

        {/* nút xóa */}
        <button
          onClick={handleDelete}
          onMouseEnter={() => setHoverTrash(true)}
          onMouseLeave={() => setHoverTrash(false)}
          style={{
            ...iconBtnStyle,
            background: hoverTrash ? "#154d8c" : "none",
            borderRadius: "6px",
          }}
        >
          <img
            src={trashcanIcon}
            alt="delete"
            style={{
              width: "18px",
              height: "18px",
              filter: hoverTrash ? "brightness(0) invert(1)" : "none",
            }}
          />
        </button>

        {/* nút info */}
        <button
          onClick={handleToggleForm}
          onMouseEnter={() => setHoverInfo(true)}
          onMouseLeave={() => setHoverInfo(false)}
          style={{
            ...iconBtnStyle,
            background: (hoverInfo || showForm) ? "#154d8c" : "none",
            borderRadius: "6px",
          }}
        >
          <img
            src={infoIcon}
            alt="info"
            style={{
              width: "20px",
              height: "20px",
              filter: (hoverInfo || showForm) ? "brightness(0) invert(1)" : "none",
            }}
          />
        </button>
      </div>

      {/* Form update */}
      {showForm && (
        <div style={{
          padding: "14px",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          background: "#ffffff",
          borderTop: "1px solid #e8eff7",
        }}>

          <div>
            <label style={labelStyle}>Title :</label>
            <input
              type="text"
              maxLength={30}
              value={title}
              onChange={e => setTitle(e.target.value)}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Description :</label>
            <textarea
              maxLength={30}
              value={desc}
              onChange={e => setDesc(e.target.value)}
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Due Date :</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Priority :</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value)}
                style={inputStyle}
              >
                <option value="LOW">low</option>
                <option value="NORMAL">normal</option>
                <option value="HIGH">high</option>
              </select>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Image :</label>

            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              alignItems: "center",
            }}>

              {/* Nút upload */}
              <label
                htmlFor={`file-input-${todo.id}`}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "4px",
                  width: "72px",
                  height: "72px",
                  border: "2px dashed #b0bec5",
                  borderRadius: "8px",
                  cursor: uploading ? "wait" : "pointer",
                  color: "#90a4ae",
                  fontSize: "0.7rem",
                  background: "#f8fafc",
                  flexShrink: 0,
                }}
              >
                <span style={{
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  border: "2px solid #90a4ae",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.1rem",
                  lineHeight: 1,
                  color: "#90a4ae",
                }}>
                  +
                </span>
                {uploading ? "..." : "Upload"}
              </label>

              {/* thumbnail */}
              {thumbUrls.map((url, index) => (
                <div key={index} style={{ position: "relative", flexShrink: 0 }}>
                  <img
                    src={`http://localhost:8080${url}`}
                    alt={`preview-${index}`}
                    style={{
                      width: "72px",
                      height: "72px",
                      objectFit: "cover",
                      borderRadius: "8px",
                      border: "1px solid #d0dce8",
                    }}
                  />

                  {/* Nút xóa ảnh */}
                  <button
                    onClick={() => handleRemoveImage(index)}
                    style={{
                      position: "absolute",
                      top: "-7px",
                      right: "-7px",
                      width: "18px",
                      height: "18px",
                      borderRadius: "50%",
                      background: "#e74c3c",
                      color: "#fff",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    x
                  </button>
                </div>
              ))}

              <input
                id={`file-input-${todo.id}`}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />

            </div>
          </div>

          <button
            onClick={handleUpdate}
            style={{
              width: "100%",
              padding: "10px 0",
              background: "#1a5fa8",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: "pointer",
            }}
          >
            Update
          </button>

        </div>
      )}
    </div>
  );
}