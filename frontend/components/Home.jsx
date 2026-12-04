import React from "react";

function Home({ navigateTo }) {
  return (
    <section
      className="home"
      style={{
        position: "relative",
        minHeight: "calc(100vh - 64px)",
        width: "100%",
        backgroundImage:
          "linear-gradient(90deg, rgba(15, 23, 42, 0.78) 0%, rgba(15, 23, 42, 0.45) 55%, rgba(15, 23, 42, 0.25) 100%), url('/img/monserrate.jpg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "40px",
        padding: "48px 6%",
        boxSizing: "border-box",
        flexWrap: "wrap",
      }}
    >
      <div
        className="home-content"
        style={{
          maxWidth: "560px",
          color: "#ffffff",
          zIndex: 1,
        }}
      >
        <span
          className="home-badge"
          style={{
            display: "inline-block",
            backgroundColor: "rgba(255, 255, 255, 0.92)",
            color: "#0265d2",
            padding: "6px 14px",
            borderRadius: "999px",
            fontSize: "12px",
            fontWeight: "700",
            letterSpacing: "0.5px",
            marginBottom: "18px",
          }}
        >
          INFRAESTRUCTURA URBANA · BOGOTÁ D.C.
        </span>

        <h1
          style={{
            fontSize: "clamp(2.2rem, 4vw, 3.3rem)",
            fontWeight: "800",
            lineHeight: "1.12",
            margin: "0 0 18px 0",
            color: "#ffffff",
            textShadow: "0 2px 12px rgba(0, 0, 0, 0.35)",
          }}
        >
          Reporta, consulta y
          <span style={{ color: "#38bdf8" }}> mejora tu ciudad.</span>
        </h1>

        <p
          style={{
            fontSize: "16px",
            lineHeight: "1.6",
            color: "#e2e8f0",
            margin: "0 0 28px 0",
            textShadow: "0 1px 6px rgba(0, 0, 0, 0.4)",
          }}
        >
          NotiApp Bogotá conecta a la ciudadanía con las entidades responsables
          del mantenimiento de la infraestructura urbana.
        </p>

        <div
          className="home-actions"
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          {/* Botón 1: Reportar un daño */}
          <button
            onClick={() => navigateTo && navigateTo("report")}
            className="noti-btn noti-btn-primary"
            style={{
              backgroundColor: "#0265d2",
              color: "#ffffff",
              border: "none",
              padding: "12px 22px",
              borderRadius: "10px",
              fontWeight: "700",
              fontSize: "14px",
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(2, 101, 210, 0.4)",
            }}
          >
            Reportar un daño
          </button>

          {/* Botón 2: Consultar reportes */}
          <button
            onClick={() => navigateTo && navigateTo("reports")}
            className="noti-btn noti-btn-secondary"
            style={{
              backgroundColor: "rgba(255, 255, 255, 0.14)",
              color: "#ffffff",
              border: "1px solid rgba(255, 255, 255, 0.45)",
              backdropFilter: "blur(6px)",
              padding: "12px 22px",
              borderRadius: "10px",
              fontWeight: "600",
              fontSize: "14px",
              cursor: "pointer",
            }}
          >
            Consultar reportes
          </button>
        </div>
      </div>

      <div
        className="home-card"
        style={{
          backgroundColor: "rgba(255, 255, 255, 0.88)",
          backdropFilter: "blur(12px)",
          borderRadius: "20px",
          padding: "28px",
          maxWidth: "360px",
          width: "100%",
          boxShadow: "0 18px 40px rgba(0, 0, 0, 0.22)",
          border: "1px solid rgba(255, 255, 255, 0.6)",
          zIndex: 1,
        }}
      >
        <div
          className="home-card-icon"
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "10px",
            backgroundColor: "#dbeafe",
            color: "#0265d2",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "800",
            fontSize: "18px",
            marginBottom: "16px",
          }}
        >
          !
        </div>

        <h2
          style={{
            margin: "0 0 10px 0",
            fontSize: "20px",
            fontWeight: "700",
            color: "#0f172a",
          }}
        >
          Tu reporte importa
        </h2>

        <p
          style={{
            margin: "0 0 22px 0",
            fontSize: "14px",
            lineHeight: "1.55",
            color: "#475569",
          }}
        >
          Registra daños en vías, señalización, iluminación y otros elementos de
          infraestructura urbana.
        </p>

        <div
          className="home-stats"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "12px",
            paddingTop: "18px",
            borderTop: "1px solid rgba(148, 163, 184, 0.35)",
            textAlign: "center",
          }}
        >
          <div>
            <strong style={{ display: "block", color: "#0265d2", fontSize: "16px" }}>
              24/7
            </strong>
            <span style={{ fontSize: "12px", color: "#64748b" }}>Disponible</span>
          </div>

          <div>
            <strong style={{ display: "block", color: "#0265d2", fontSize: "16px" }}>
              100%
            </strong>
            <span style={{ fontSize: "12px", color: "#64748b" }}>En línea</span>
          </div>

          <div>
            <strong style={{ display: "block", color: "#0265d2", fontSize: "16px" }}>
              BOG
            </strong>
            <span style={{ fontSize: "12px", color: "#64748b" }}>Ciudadanía</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Home;