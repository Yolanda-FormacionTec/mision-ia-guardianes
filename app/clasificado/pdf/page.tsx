"use client";

import { useState } from "react";

export default function PDFPanel() {
  const [pdfs, setPdfs] = useState(() => {
    if (typeof window !== "undefined") {
      return JSON.parse(localStorage.getItem("pdfs") || "[]");
    }
    return [];
  });

  const subirPDF = (e: any) => {
    const file = e.target.files[0];
    if (!file) return;

    const nuevo = {
      nombre: file.name,
      ruta: "/uploads/" + file.name,
      fecha: new Date().toLocaleString(),
    };

    // Guardar en localStorage
    const actualizados = [...pdfs, nuevo];
    localStorage.setItem("pdfs", JSON.stringify(actualizados));
    setPdfs(actualizados);

    // Copiar archivo a /public/uploads (solo funciona en desarrollo local)
    const fr = new FileReader();
    fr.onload = () => {
      fetch("/api/upload", {
        method: "POST",
        body: JSON.stringify({
          nombre: file.name,
          contenido: fr.result,
        }),
      });
    };
    fr.readAsDataURL(file);
  };

  const borrar = (nombre: string) => {
    const filtrados = pdfs.filter((p: any) => p.nombre !== nombre);
    localStorage.setItem("pdfs", JSON.stringify(filtrados));
    setPdfs(filtrados);
  };

  return (
    <main className="admin-root">
      <h1 className="card-title">📁 Gestión de PDFs</h1>

      <input type="file" accept="application/pdf" onChange={subirPDF} />

      <div className="admin-card" style={{ marginTop: "20px" }}>
        <h2>Archivos subidos</h2>

        {pdfs.length === 0 && <p>No hay PDFs aún.</p>}

        {pdfs.map((p: any, i: number) => (
          <div key={i} className="admin-subject-row">
            <span>{p.nombre}</span>
            <div className="admin-btns">
              <a href={p.ruta} target="_blank" className="btn-tool">📄 Ver</a>
              <button onClick={() => borrar(p.nombre)} className="btn-danger">🗑 Borrar</button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
