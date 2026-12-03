
import React, { useState } from "react";
import { AlertTriangle, UserPlus } from "lucide-react";
import { registerUser } from "../services/api";

function Register({ navigateTo, showToast }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    // Validaciones básicas
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirmPassword) {
      const msg = "Por favor completa todos los campos.";
      setError(msg);
      if (showToast) showToast(msg, "error");
      return;
    }

    if (form.password !== form.confirmPassword) {
      const msg = "Las contraseñas no coinciden.";
      setError(msg);
      if (showToast) showToast(msg, "error");
      return;
    }

    setLoading(true);

    try {
      // Petición real al backend mediante la API
      await registerUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: "ciudadano",
      });

      if (showToast) {
        showToast("¡Cuenta creada con éxito! Por favor inicia sesión.", "success");
      }

      // Redirigir al login tras registrarse
      if (navigateTo) navigateTo("login");
    } catch (err) {
      const errorMsg = err.message || "Error al registrar la cuenta";
      setError(errorMsg);
      if (showToast) showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="noti-card max-w-md mx-auto w-full">

        {/* Encabezado */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-black text-slate-900">
            Crear Cuenta
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Regístrate para reportar y hacer seguimiento en Bogotá
          </p>
        </div>

        {/* Alerta de error si existe */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="noti-form">

          <div className="noti-form-group">
            <label htmlFor="register-name" className="noti-label">
              Nombre completo
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Ej. Ana María Gómez"
              className="noti-input"
            />
          </div>

          <div className="noti-form-group">
            <label htmlFor="register-email" className="noti-label">
              Correo electrónico
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="correo@ejemplo.com"
              className="noti-input"
              autoComplete="email"
            />
          </div>

          {/* CONTRASEÑA */}
          <div className="noti-form-group">
            <label htmlFor="register-password" className="noti-label">
              Contraseña
            </label>

            <div className="relative">
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="noti-input"
                autoComplete="new-password"
                style={{ paddingRight: "44px" }}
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

          {/* CONFIRMAR CONTRASEÑA */}
          <div className="noti-form-group">
            <label htmlFor="register-confirmPassword" className="noti-label">
              Confirmar contraseña
            </label>

            <div className="relative">
              <input
                id="register-confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className="noti-input"
                autoComplete="new-password"
                style={{ paddingRight: "44px" }}
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Ocultar confirmación de contraseña" : "Mostrar confirmación de contraseña"}
                aria-pressed={showConfirmPassword}
                title={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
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
                {showConfirmPassword ? (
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

          <button
            type="submit"
            disabled={loading}
            className="noti-btn noti-btn-primary w-full flex items-center justify-center gap-2 mt-2"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? "Creando cuenta..." : "Registrarme"}
          </button>
        </form>

        {/* Pie de la tarjeta */}
        <div className="auth-footer text-center mt-6 pt-4 border-t border-slate-100">
          <p className="text-xs text-slate-500 mb-2">
            ¿Ya tienes una cuenta?
          </p>
          <button
            type="button"
            onClick={() => navigateTo && navigateTo("login")}
            className="noti-btn noti-btn-secondary w-full"
          >
            Iniciar Sesión
          </button>
        </div>

      </div>
    </div>
  );
}

export default Register;
