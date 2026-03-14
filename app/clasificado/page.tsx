"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function PanelClasificado() {
  const router = useRouter();
  const [vinculos, setVinculos] = useState([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem('vinculaciones') || '[]');
    setVinculos(data);
  }, []);

  return (
    <main className="admin-root">
      <nav className="admin-top-nav">
        <div className="admin-logo">AKADARCE // CONTROL DOCENTE</div>
        <button onClick={() => router.push('/')} className="btn-exit">SALIR DEL SISTEMA</button>
      </nav>

      <div className="admin-content-grid">
        
        {/* CONTROL DE ALUMNOS */}
        <section className="admin-card">
          <h2 className="card-title">👤 MAPEADO DE AGENTES REALES</h2>
          <div className="table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>AGENTE</th>
                  <th>ALUMNO</th>
                  <th>UNIDAD</th>
                  <th>REGISTRO</th>
                </tr>
              </thead>
              <tbody>
                {vinculos.length > 0 ? vinculos.map((v: any, i) => (
                  <tr key={i}>
                    <td className="c-orange">{v.personaje}</td>
                    <td className="c-cyan">{v.real}</td>
                    <td>CLASE {v.clase}</td>
                    <td>{v.fecha}</td>
                  </tr>
                )) : <tr><td colSpan={4} className="empty">Sin datos...</td></tr>}
              </tbody>
            </table>
          </div>
          <button className="btn-danger" onClick={() => { localStorage.clear(); location.reload(); }}>LIMPIAR BASE DE DATOS</button>
        </section>

        {/* GESTIÓN DE MATERIAS */}
        <section className="admin-card">
          <h2 className="card-title">⚙️ GESTIÓN DE ASIGNATURAS</h2>
          <div className="subjects-admin">
            {["CIENCIAS SOCIALES", "MATEMÁTICAS", "LENGUA", "INGLES", "NATURALES"].map(m => (
              <div key={m} className="admin-subject-row">
                <span>{m}</span>
                <button onClick={() => router.push('/clasificado/pdf')} className="btn-tool">📁 Subir PDF</button>
                <button onClick={() => router.push('/clasificado/videos')} className="btn-tool">🎬 Videos</button>
                <button onClick={() => router.push('/clasificado/juegos')} className="btn-tool">🎮 Juegos</button>
                <button onClick={() => router.push('/clasificado/textos')} className="btn-tool">✏️ Textos</button>
                <button onClick={() => router.push('/clasificado/config')} className="btn-tool">⚙️ Config</button>
              </div>
            ))}
          </div>
        </section>

      </div>
    </main>
  );
}
