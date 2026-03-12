import { useState } from "react";
import { labelStyle, inputStyle, addBtnStyle } from "../styles/shared";

export default function NewTaskPanel({ onAdd }) {

  const [newTitle,    setNewTitle]    = useState("");
  const [newDesc,     setNewDesc]     = useState("");
  const [newDueDate,  setNewDueDate]  = useState("");
  const [newPriority, setNewPriority] = useState("NORMAL");
  const [imageUrls,   setImageUrls]   = useState([]);
  const [thumbUrls,   setThumbUrls]   = useState([]);
  const [uploading,   setUploading]   = useState(false);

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
      alert("Upload ảnh lỗi");
    } finally {
      setUploading(false);
    }
  }

  function handleRemoveImage(index) {
    setImageUrls(prev => prev.filter((img, i) => i !== index));
    setThumbUrls(prev => prev.filter((img, i) => i !== index));
  }

  async function handleAdd() {
    if (!newTitle.trim() || !newDesc.trim() || !newDueDate) {
      alert("Vui lòng điền Title, Description và Due Date");
      return;
    }

    const res = await fetch("http://localhost:8080/api/todos/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title:       newTitle,
        description: newDesc,
        dueDate:     newDueDate,
        priority:    newPriority,
        imageUrls,
        thumbUrls,
      }),
    });

    if (res.ok) {
      setNewTitle(""); setNewDesc(""); setNewDueDate(""); setNewPriority("NORMAL");
      setImageUrls([]); setThumbUrls([]);
      onAdd();
    } else {
      alert("Lỗi khi tạo task");
    }
  }

  return (
    <div style={{
      width: "420px",
      background: "#ffffff",
      borderRadius: "12px",
      padding: "20px",
      display: "flex",
      flexDirection: "column",
      gap: "15px",
      height: "fit-content",
    }}>

      <h2 style={{
        textAlign: "center",
        fontWeight: 750,
        fontSize: "1.3rem",
        color: "#2e343d",
        margin: 0,
        paddingBottom: "10px",
      }}>
        New Task
      </h2>

      <div>
        <label style={labelStyle}>Title : <span style={{ color: "#e74c3c" }}>*</span></label>
        <input
          type="text"
          maxLength={30}
          value={newTitle}
          onChange={e => setNewTitle(e.target.value)}
          style={inputStyle}
        />
      </div>

      <div>
        <label style={labelStyle}>Description : <span style={{ color: "#e74c3c" }}>*</span></label>
        <textarea
          maxLength={30}
          value={newDesc}
          onChange={e => setNewDesc(e.target.value)}
          rows={3}
          style={{ ...inputStyle, resize: "none" }}
        />
      </div>

      <div style={{ display: "flex", gap: "10px" }}>
        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Due Date : <span style={{ color: "#e74c3c" }}>*</span></label>
          <input
            type="date"
            value={newDueDate}
            onChange={e => setNewDueDate(e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ flex: 1 }}>
          <label style={labelStyle}>Priority :</label>
          <select
            value={newPriority}
            onChange={e => setNewPriority(e.target.value)}
            style={inputStyle}
          >
            <option value="LOW">low</option>
            <option value="NORMAL">normal</option>
            <option value="HIGH">high</option>
          </select>
        </div>
      </div>

      {/* upload anh */}
      <div>
        <label style={labelStyle}>Image :</label>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px",
          alignItems: "center"
        }}>

          {/* Nút upload */}
            <label
              htmlFor="file-input-new"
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
            id="file-input-new"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: "none" }}
          />

        </div>
      </div>

      <button onClick={handleAdd} style={addBtnStyle}>Add</button>

    </div>
  );
}