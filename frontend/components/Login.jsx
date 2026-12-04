import React, { useState } from "react";
import { loginUser } from "../services/api";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Login({ onLogin, navigateTo, showToast }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("ciudadano");
  const [loading, setLoading] = useState(false);

  // Estados para recuperación de contraseña
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: pedir correo, 2: código + nueva clave
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);

  const notify = (msg, type = "success") => {
    if (showToast) {
      showToast(msg, type);
    } else {
      alert(msg);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      notify("Por favor ingresa correo y contraseña", "error");
      return;
    }

    setLoading(true);
    try {
      const roleToSend = role === "admin" ? "administrador" : role;

      const response = await loginUser({ email, password, role: roleToSend });

      const userObj = response.user || response;
      const normalizedUser = {
        ...userObj,
        role: userObj.role || userObj.rol || roleToSend,
        name: userObj.name || userObj.nombre || "Usuario",
      };

      if (onLogin) {
        onLogin(normalizedUser);
      }
    } catch (error) {
      notify(error.message || "Error al iniciar sesión", "error");
    } finally {
      setLoading(false);
    }
  };

  const openForgotModal = () => {
    setForgotEmail(email || "");
    setResetCode("");
    setNewPassword("");
    setShowNewPassword(false);
    setForgotStep(1);
    setShowForgotModal(true);
  };

  const handleSendCode = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      notify("Ingresa tu correo electrónico", "error");
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: forgotEmail.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "No se pudo enviar el código");
      }

      notify(data.message || "Código enviado. Revisa tu correo.", "success");
      setForgotStep(2);
    } catch (error) {
      notify(error.message || "Error al solicitar el código", "error");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!resetCode.trim() || !newPassword.trim()) {
      notify("Ingresa el código y la nueva contraseña", "error");
      return;
    }
    if (newPassword.length < 8) {
      notify("La nueva contraseña debe tener al menos 8 caracteres", "error");
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: forgotEmail.trim(),
          codigo: resetCode.trim(),
          newPassword,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "No se pudo actualizar la contraseña");
      }

      notify(data.message || "Contraseña actualizada correctamente", "success");
      setShowForgotModal(false);
      setEmail(forgotEmail.trim());
      setPassword("");
    } catch (error) {
      notify(error.message || "Error al restablecer la contraseña", "error");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <>
      <div style={{ maxWidth: "440px", margin: "40px auto", padding: "32px 24px", backgroundColor: "#ffffff", borderRadius: "20px", border: "1px solid #e2e8f0", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", fontFamily: "sans-serif" }}>

        <h2 style={{ fontSize: "28px", fontWeight: "bold", textAlign: "center", color: "#000000", margin: "0 0 8px 0" }}>
          Iniciar Sesión
        </h2>

        <p style={{ textAlign: "center", color: "#64748b", fontSize: "15px", margin: "0 0 24px 0" }}>
          Accede a tu cuenta de NotiApp Bogotá
        </p>

        {/* SELECTOR DE ROL */}
        <div style={{ display: "flex", gap: "6px", marginBottom: "20px", backgroundColor: "#f1f5f9", padding: "4px", borderRadius: "10px" }}>
          <button
            type="button"
            onClick={() => setRole("ciudadano")}
            style={{
              flex: 1,
              padding: "8px 4px",
              borderRadius: "8px",
              border: "none",
              fontSize: "12px",
              fontWeight: "bold",
              cursor: "pointer",
              backgroundColor: role === "ciudadano" ? "#0265d2" : "transparent",
              color: role === "ciudadano" ? "#ffffff" : "#64748b",
              transition: "all 0.2s"
            }}
          >
            👤 Ciudadano
          </button>

          <button
            type="button"
            onClick={() => setRole("entidad")}
            style={{
              flex: 1,
              padding: "8px 4px",
              borderRadius: "8px",
              border: "none",
              fontSize: "12px",
              fontWeight: "bold",
              cursor: "pointer",
              backgroundColor: role === "entidad" ? "#0265d2" : "transparent",
              color: role === "entidad" ? "#ffffff" : "#64748b",
              transition: "all 0.2s"
            }}
          >
            🏢 Entidad
          </button>

          <button
            type="button"
            onClick={() => setRole("administrador")}
            style={{
              flex: 1,
              padding: "8px 4px",
              borderRadius: "8px",
              border: "none",
              fontSize: "12px",
              fontWeight: "bold",
              cursor: "pointer",
              backgroundColor: (role === "administrador" || role === "admin") ? "#0265d2" : "transparent",
              color: (role === "administrador" || role === "admin") ? "#ffffff" : "#64748b",
              transition: "all 0.2s"
            }}
          >
            🛡️ Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          <div>
            <label style={{ display: "block", fontSize: "14px", fontWeight: "bold", color: "#1e293b", marginBottom: "6px" }}>
              Correo electrónico
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="correo@ejemplo.com"
              style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1", boxSizing: "border-box", fontSize: "14px", outline: "none" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "14px", fontWeight: "bold", color: "#1e293b", marginBottom: "6px" }}>
              Contraseña
            </label>

            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: "100%",
                  padding: "12px 44px 12px 12px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  boxSizing: "border-box",
                  fontSize: "14px",
                  outline: "none"
                }}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-pressed={showPassword}
                title={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                  color: "#64748b",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                    <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 7 9 7a15.5 15.5 0 01-3 3.8" />
                    <path d="M6.2 6.2C3.5 8 2 12 2 12s4 7 10 7a9.8 9.8 0 004.1-.9" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {role === "ciudadano" && (
            <div style={{ textAlign: "right" }}>
              <button
                type="button"
                onClick={openForgotModal}
                style={{
                  background: "none",
                  border: "none",
                  color: "#0265d2",
                  fontSize: "13px",
                  fontWeight: "600",
                  cursor: "pointer"
                }}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ backgroundColor: loading ? "#94a3b8" : "#0265d2", color: "#ffffff", fontWeight: "bold", padding: "12px", borderRadius: "10px", border: "none", cursor: loading ? "not-allowed" : "pointer", fontSize: "15px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginTop: "4px" }}
          >
            <span>➔</span> {loading ? "Verificando..." : "Iniciar Sesión"}
          </button>
        </form>

        {/* SECCIÓN CREAR CUENTA */}
        <div style={{ marginTop: "28px", paddingTop: "20px", borderTop: "1px solid #f1f5f9", textAlign: "center" }}>
          <p style={{ fontSize: "15px", color: "#64748b", margin: "0 0 12px 0" }}>
            ¿No tienes una cuenta?
          </p>
          <button
            type="button"
            onClick={() => navigateTo("register")}
            style={{ width: "100%", padding: "10px", borderRadius: "10px", border: "1px solid #e2e8f0", backgroundColor: "#f8fafc", color: "#1e293b", fontWeight: "bold", fontSize: "14px", cursor: "pointer" }}
          >
            Crear una cuenta
          </button>
        </div>
      </div>

      {/* MODAL RECUPERAR CONTRASEÑA */}
      {showForgotModal && (
        <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(15, 23, 42, 0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "16px", fontFamily: "sans-serif" }}>
          <div style={{ backgroundColor: "#ffffff", padding: "28px 24px", borderRadius: "20px", maxWidth: "400px", width: "100%", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.15)" }}>
            <h3 style={{ fontSize: "20px", fontWeight: "bold", color: "#0f172a", margin: "0 0 8px 0" }}>
              {forgotStep === 1 ? "Recuperar contraseña" : "Ingresa tu código"}
            </h3>
            <p style={{ fontSize: "13px", color: "#64748b", margin: "0 0 20px 0", lineHeight: "1.4" }}>
              {forgotStep === 1
                ? "Te enviaremos un código de 6 dígitos a tu correo registrado."
                : `Ingresa el código enviado a ${forgotEmail} y tu nueva contraseña.`}
            </p>

            {forgotStep === 1 ? (
              <form onSubmit={handleSendCode} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  required
                  style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1", boxSizing: "border-box", fontSize: "14px", outline: "none" }}
                />
                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "6px" }}>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    style={{ padding: "10px 16px", borderRadius: "10px", border: "1px solid #cbd5e1", backgroundColor: "#ffffff", color: "#475569", fontWeight: "600", cursor: "pointer", fontSize: "14px" }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    style={{ padding: "10px 18px", borderRadius: "10px", border: "none", backgroundColor: forgotLoading ? "#94a3b8" : "#0265d2", color: "#ffffff", fontWeight: "600", cursor: forgotLoading ? "not-allowed" : "pointer", fontSize: "14px" }}
                  >
                    {forgotLoading ? "Enviando..." : "Enviar código"}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <input
                  type="text"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Código de 6 dígitos"
                  maxLength={6}
                  required
                  style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1", boxSizing: "border-box", fontSize: "14px", outline: "none", letterSpacing: "2px", textAlign: "center", fontWeight: "bold" }}
                />

                <div style={{ position: "relative" }}>
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Nueva contraseña (mín. 8 caracteres)"
                    required
                    style={{
                      width: "100%",
                      padding: "12px 44px 12px 12px",
                      borderRadius: "10px",
                      border: "1px solid #cbd5e1",
                      boxSizing: "border-box",
                      fontSize: "14px",
                      outline: "none"
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? "Ocultar nueva contraseña" : "Mostrar nueva contraseña"}
                    aria-pressed={showNewPassword}
                    title={showNewPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: "4px",
                      color: "#64748b",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}
                  >
                    {showNewPassword ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 7 9 7a15.5 15.5 0 01-3 3.8" />
                        <path d="M6.2 6.2C3.5 8 2 12 2 12s4 7 10 7a9.8 9.8 0 004.1-.9" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>

                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end", marginTop: "6px" }}>
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    style={{ padding: "10px 16px", borderRadius: "10px", border: "1px solid #cbd5e1", backgroundColor: "#ffffff", color: "#475569", fontWeight: "600", cursor: "pointer", fontSize: "14px" }}
                  >
                    Atrás
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    style={{ padding: "10px 18px", borderRadius: "10px", border: "none", backgroundColor: forgotLoading ? "#94a3b8" : "#0265d2", color: "#ffffff", fontWeight: "600", cursor: forgotLoading ? "not-allowed" : "pointer", fontSize: "14px" }}
                  >
                    {forgotLoading ? "Guardando..." : "Cambiar contraseña"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}