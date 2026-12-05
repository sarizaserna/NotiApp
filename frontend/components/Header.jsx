import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";

export default function Header({ user = null, onLogout = () => {}, onNavigate = () => {} }) {
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setMenuOpen(false);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const confirmLogout = () => {
    setShowLogoutModal(false);
    onLogout();
  };

  const handleNav = (route) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  const userRole = user?.role ? String(user.role).toLowerCase() : "";

  return (
    <>
      <header
        style={{
          backgroundColor: "#0265d2",
          color: "#ffffff",
          padding: isMobile ? "12px 16px" : "12px 24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative",
          zIndex: 40,
        }}
      >
        {/* LOGO Y NOMBRE DE NOTIAPP BOGOTÁ */}
        <div
          style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer" }}
          onClick={() => handleNav("home")}
        >
          <img
            src="/img/logo.jpeg"
            alt="Logo NotiApp Bogotá"
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "8px",
              objectFit: "cover",
              border: "2px solid #0066cc",
              boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
            }}
          />

          <div>
            <h1 style={{ fontSize: "18px", fontWeight: "bold", margin: 0 }}>
              NotiApp{" "}
              <span
                style={{
                  fontSize: "10px",
                  backgroundColor: "#004899",
                  padding: "2px 6px",
                  borderRadius: "4px",
                }}
              >
                BOG
              </span>
            </h1>
            <p style={{ fontSize: "10px", margin: 0, opacity: 0.8 }}>INFRAESTRUCTURA URBANA</p>
          </div>
        </div>

        {/* BOTÓN HAMBURGUESA (SOLO CELULAR) */}
        {isMobile ? (
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            style={{
              background: "rgba(255, 255, 255, 0.15)",
              border: "1px solid rgba(255, 255, 255, 0.3)",
              color: "#ffffff",
              borderRadius: "8px",
              padding: "6px 12px",
              fontSize: "20px",
              cursor: "pointer",
              lineHeight: 1,
            }}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        ) : (
          /* NAVEGACIÓN PRINCIPAL (ESCRITORIO) */
          <nav style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <button
              onClick={() => handleNav("home")}
              style={{ background: "none", border: "none", color: "#ffffff", cursor: "pointer", fontWeight: "500", fontSize: "14px" }}
            >
              Inicio
            </button>

            {userRole !== "entidad" && (
              <>
                <button
                  onClick={() => handleNav("report")}
                  style={{ background: "none", border: "none", color: "#ffffff", cursor: "pointer", fontWeight: "500", fontSize: "14px" }}
                >
                  Reportar Daño
                </button>
                <button
                  onClick={() => handleNav("reports")}
                  style={{ background: "none", border: "none", color: "#ffffff", cursor: "pointer", fontWeight: "500", fontSize: "14px" }}
                >
                  Consultar Reportes
                </button>
              </>
            )}

            {userRole === "entidad" && (
              <button
                onClick={() => handleNav("entity")}
                style={{ background: "none", border: "none", color: "#ffffff", cursor: "pointer", fontWeight: "500", fontSize: "14px" }}
              >
                Entidad Gestora
              </button>
            )}

            {userRole === "admin" && (
              <button
                onClick={() => handleNav("admin")}
                style={{ background: "none", border: "none", color: "#ffffff", cursor: "pointer", fontWeight: "500", fontSize: "14px" }}
              >
                Administrador
              </button>
            )}

            {Boolean(user) ? (
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginLeft: "12px" }}>
                <span style={{ fontSize: "13px", fontWeight: "600" }}>
                  {user.nombre || user.name || "Usuario"} {userRole ? `(${userRole})` : ""}
                </span>
                <button
                  onClick={() => setShowLogoutModal(true)}
                  style={{ background: "none", border: "none", color: "#ffffff", cursor: "pointer", textDecoration: "underline", fontSize: "12px" }}
                >
                  Cerrar Sesión
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: "8px", marginLeft: "12px" }}>
                <button
                  onClick={() => handleNav("login")}
                  style={{ background: "none", border: "none", color: "#ffffff", cursor: "pointer", fontSize: "14px" }}
                >
                  Iniciar Sesión
                </button>
                <button
                  onClick={() => handleNav("register")}
                  style={{ backgroundColor: "#ffffff", color: "#0265d2", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" }}
                >
                  Registrarse
                </button>
              </div>
            )}
          </nav>
        )}
      </header>

      {/* MENÚ DESPLEGABLE PARA CELULAR */}
      {isMobile && menuOpen && (
        <div
          style={{
            backgroundColor: "#0152ad",
            color: "#ffffff",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.2)",
            position: "relative",
            zIndex: 39,
          }}
        >
          <button
            onClick={() => handleNav("home")}
            style={{ background: "none", border: "none", color: "#ffffff", textAlign: "left", padding: "8px 4px", fontSize: "15px", fontWeight: "500", cursor: "pointer" }}
          >
            Inicio
          </button>

          {userRole !== "entidad" && (
            <>
              <button
                onClick={() => handleNav("report")}
                style={{ background: "none", border: "none", color: "#ffffff", textAlign: "left", padding: "8px 4px", fontSize: "15px", fontWeight: "500", cursor: "pointer" }}
              >
                Reportar Daño
              </button>
              <button
                onClick={() => handleNav("reports")}
                style={{ background: "none", border: "none", color: "#ffffff", textAlign: "left", padding: "8px 4px", fontSize: "15px", fontWeight: "500", cursor: "pointer" }}
              >
                Consultar Reportes
              </button>
            </>
          )}

          {userRole === "entidad" && (
            <button
              onClick={() => handleNav("entity")}
              style={{ background: "none", border: "none", color: "#ffffff", textAlign: "left", padding: "8px 4px", fontSize: "15px", fontWeight: "500", cursor: "pointer" }}
            >
              Entidad Gestora
            </button>
          )}

          {userRole === "admin" && (
            <button
              onClick={() => handleNav("admin")}
              style={{ background: "none", border: "none", color: "#ffffff", textAlign: "left", padding: "8px 4px", fontSize: "15px", fontWeight: "500", cursor: "pointer" }}
            >
              Administrador
            </button>
          )}

          <hr style={{ border: "none", borderTop: "1px solid rgba(255, 255, 255, 0.2)", margin: "4px 0" }} />

          {Boolean(user) ? (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px" }}>
              <span style={{ fontSize: "14px", fontWeight: "600" }}>
                {user.nombre || user.name || "Usuario"} {userRole ? `(${userRole})` : ""}
              </span>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  setShowLogoutModal(true);
                }}
                style={{ backgroundColor: "#ef4444", border: "none", color: "#ffffff", padding: "6px 12px", borderRadius: "6px", fontSize: "13px", fontWeight: "600", cursor: "pointer" }}
              >
                Cerrar Sesión
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "4px" }}>
              <button
                onClick={() => handleNav("login")}
                style={{ backgroundColor: "rgba(255, 255, 255, 0.15)", border: "1px solid rgba(255, 255, 255, 0.3)", color: "#ffffff", padding: "10px", borderRadius: "8px", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}
              >
                Iniciar Sesión
              </button>
              <button
                onClick={() => handleNav("register")}
                style={{ backgroundColor: "#ffffff", color: "#0265d2", border: "none", padding: "10px", borderRadius: "8px", fontSize: "14px", fontWeight: "bold", cursor: "pointer" }}
              >
                Registrarse
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN DE CERRAR SESIÓN (PORTAL AL BODY) */}
      {showLogoutModal &&
        createPortal(
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 9999,
            }}
          >
            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "24px",
                borderRadius: "16px",
                maxWidth: "360px",
                width: "90%",
                textAlign: "center",
                boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
              }}
            >
              <h3 style={{ fontSize: "18px", fontWeight: "bold", color: "#0f172a", marginBottom: "8px" }}>
                ¿Cerrar Sesión?
              </h3>
              <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "20px" }}>
                ¿Estás seguro de que deseas salir de tu cuenta NotiApp?
              </p>
              <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
                <button
                  onClick={() => setShowLogoutModal(false)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    backgroundColor: "#ffffff",
                    color: "#475569",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmLogout}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#ef4444",
                    color: "#ffffff",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Sí, Cerrar Sesión
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}