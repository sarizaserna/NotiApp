import React from "react";

export default function MainContent({ onNavigate, darkMode, setDarkMode }) {
  return (
    <div
      style={{
        minHeight: "calc(100vh - 64px)",
        width: "100%",
        backgroundImage: darkMode
          ? "linear-gradient(90deg, rgba(2, 6, 23, 0.88) 0%, rgba(15, 23, 42, 0.72) 55%, rgba(15, 23, 42, 0.55) 100%), url('/img/monserrate.jpg.jpg')"
          : "linear-gradient(90deg, rgba(15, 23, 42, 0.78) 0%, rgba(15, 23, 42, 0.45) 55%, rgba(15, 23, 42, 0.25) 100%), url('/img/monserrate.jpg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          width: "100%",
          margin: "0 auto",
          padding: "clamp(32px, 8vw, 110px) 20px 48px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "32px",
          boxSizing: "border-box",
        }}
      >
        {/* SECCIÓN IZQUIERDA: TEXTO Y BOTONES */}
        <div style={{ flex: "1 1 300px", minWidth: 0 }}>
          <span
            style={{
              backgroundColor: darkMode
                ? "rgba(30, 41, 59, 0.9)"
                : "rgba(255, 255, 255, 0.92)",
              color: darkMode ? "#38bdf8" : "#0265d2",
              fontSize: "12px",
              fontWeight: "bold",
              padding: "6px 14px",
              borderRadius: "20px",
              letterSpacing: "1px",
              textTransform: "uppercase",
              display: "inline-block",
            }}
          >
            Infraestructura Urbana · Bogotá D.C.
          </span>

          <h1
            style={{
              fontSize: "clamp(2rem, 6vw, 3rem)",
              fontWeight: "bold",
              color: "#ffffff",
              margin: "20px 0",
              lineHeight: "1.1",
              fontFamily: "serif",
              textShadow: "0 2px 12px rgba(0, 0, 0, 0.4)",
            }}
          >
            Reporta, consulta y <br />
            <span style={{ color: "#38bdf8" }}>mejora tu ciudad.</span>
          </h1>

          <p
            style={{
              fontSize: "16px",
              color: "#e2e8f0",
              marginBottom: "32px",
              maxWidth: "480px",
              lineHeight: "1.5",
              textShadow: "0 1px 6px rgba(0, 0, 0, 0.45)",
            }}
          >
            NotiApp Bogotá conecta a la ciudadanía con las entidades responsables
            del mantenimiento de la infraestructura urbana.
          </p>

          {/* CONTENEDOR DE BOTONES CON INTERRUPTOR SOL/LUNA */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <button
              onClick={() => onNavigate("report")}
              style={{
                backgroundColor: "#0265d2",
                color: "#ffffff",
                padding: "12px 24px",
                borderRadius: "10px",
                border: "none",
                fontWeight: "bold",
                fontSize: "14px",
                cursor: "pointer",
                boxShadow: "0 4px 14px rgba(2, 101, 210, 0.4)",
              }}
            >
              Reportar un daño
            </button>

            <button
              onClick={() => onNavigate("reports")}
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.16)",
                color: "#ffffff",
                padding: "12px 24px",
                borderRadius: "10px",
                border: "1px solid rgba(255, 255, 255, 0.45)",
                backdropFilter: "blur(6px)",
                fontWeight: "bold",
                fontSize: "14px",
                cursor: "pointer",
              }}
            >
              Consultar reportes
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.16)",
                border: "1px solid rgba(255, 255, 255, 0.45)",
                backdropFilter: "blur(6px)",
                color: darkMode ? "#facc15" : "#ffffff",
                padding: "10px 16px",
                borderRadius: "10px",
                cursor: "pointer",
                fontSize: "18px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s ease",
              }}
            >
              {darkMode ? "☀️" : "🌙"}
            </button>
          </div>
        </div>

        {/* SECCIÓN DERECHA: TARJETA "TU REPORTE IMPORTA" */}
        <div style={{ flex: "1 1 300px", maxWidth: "420px", width: "100%" }}>
          <div
            style={{
              backgroundColor: darkMode
                ? "rgba(30, 41, 59, 0.88)"
                : "rgba(255, 255, 255, 0.88)",
              backdropFilter: "blur(12px)",
              padding: "28px",
              borderRadius: "24px",
              border: darkMode
                ? "1px solid rgba(71, 85, 105, 0.6)"
                : "1px solid rgba(255, 255, 255, 0.6)",
              boxShadow: "0 18px 40px rgba(0, 0, 0, 0.22)",
            }}
          >
            <div
              style={{
                backgroundColor: "#e0edff",
                color: "#0265d2",
                width: "40px",
                height: "40px",
                borderRadius: "12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold",
                fontSize: "20px",
                marginBottom: "20px",
              }}
            >
              !
            </div>

            <h3
              style={{
                fontSize: "22px",
                fontWeight: "bold",
                color: darkMode ? "#ffffff" : "#000000",
                marginBottom: "12px",
                fontFamily: "serif",
              }}
            >
              Tu reporte importa
            </h3>

            <p
              style={{
                fontSize: "14px",
                color: darkMode ? "#cbd5e1" : "#475569",
                lineHeight: "1.5",
                marginBottom: "24px",
              }}
            >
              Registra daños en vías, señalización, iluminación y otros elementos
              de infraestructura urbana.
            </p>

            <hr
              style={{
                border: "none",
                borderTop: darkMode
                  ? "1px solid rgba(148, 163, 184, 0.2)"
                  : "1px solid rgba(148, 163, 184, 0.35)",
                marginBottom: "24px",
              }}
            />

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                textAlign: "center",
                gap: "8px",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: "bold",
                    color: darkMode ? "#38bdf8" : "#0265d2",
                  }}
                >
                  24/7
                </div>
                <div
                  style={{
                    fontSize: "11px",
                    color: darkMode ? "#94a3b8" : "#64748b",
                    marginTop: "2px",
                  }}
                >
                  Disponible
                </div>
              </div>
              <div>
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: "bold",
                    color: darkMode ? "#38bdf8" : "#0265d2",
                  }}
                >
                  100%
                </div>
                <div
                  style={{
                    fontSize: "11px",
                    color: darkMode ? "#94a3b8" : "#64748b",
                    marginTop: "2px",
                  }}
                >
                  En línea
                </div>
              </div>
              <div>
                <div
                  style={{
                    fontSize: "16px",
                    fontWeight: "bold",
                    color: darkMode ? "#38bdf8" : "#0265d2",
                  }}
                >
                  BOG
                </div>
                <div
                  style={{
                    fontSize: "11px",
                    color: darkMode ? "#94a3b8" : "#64748b",
                    marginTop: "2px",
                  }}
                >
                  Ciudadanía
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}