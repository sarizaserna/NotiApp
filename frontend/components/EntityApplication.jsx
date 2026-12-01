
import React, { useState } from 'react';
import { createEntityApplication } from '../services/api';

export default function EntityApplication({ onNavigate, showToast }) {
  const [form, setForm] = useState({
    nombre_entidad: '',
    sigla: '',
    nit: '',
    descripcion: '',
    nombre_responsable: '',
    correo: '',
    telefono: '',
    contrasena: '',
    confirmarContrasena: '',
  });

  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();

    if (form.contrasena.length < 8) {
      showToast?.('La contraseña debe tener al menos 8 caracteres.', 'error');
      return;
    }

    if (form.contrasena !== form.confirmarContrasena) {
      showToast?.('Las contraseñas no coinciden.', 'error');
      return;
    }

    const payload = {
      nombre_entidad: form.nombre_entidad.trim(),
      sigla: form.sigla.trim(),
      nit: form.nit.trim(),
      descripcion: form.descripcion.trim(),
      nombre_responsable: form.nombre_responsable.trim(),
      correo: form.correo.trim().toLowerCase(),
      telefono: form.telefono.trim(),
      contrasena: form.contrasena,
    };

    try {
      setLoading(true);
      await createEntityApplication(payload);

      showToast?.(
        'Solicitud enviada. El administrador revisará la información.',
        'success'
      );

      setForm({
        nombre_entidad: '',
        sigla: '',
        nit: '',
        descripcion: '',
        nombre_responsable: '',
        correo: '',
        telefono: '',
        contrasena: '',
        confirmarContrasena: '',
      });

      onNavigate?.('login');
    } catch (error) {
      showToast?.(error.message || 'No se pudo enviar la solicitud.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%',
    boxSizing: 'border-box',
    padding: '11px 12px',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '14px',
  };

  const labelStyle = {
    display: 'block',
    marginBottom: '6px',
    fontWeight: '600',
    fontSize: '13px',
    color: '#334155',
  };

  return (
    <section style={{
      maxWidth: '760px',
      margin: '30px auto',
      padding: '25px',
      background: '#fff',
      border: '1px solid #e2e8f0',
      borderRadius: '14px',
      color: '#0f172a',
    }}>
      <h1 style={{ marginTop: 0 }}>Registro de entidad gestora</h1>

      <p style={{ color: '#64748b', lineHeight: 1.5 }}>
        Completa la información institucional. Tu solicitud será revisada
        por un administrador. La cuenta de acceso se habilitará únicamente
        si la solicitud es aprobada.
      </p>

      <form onSubmit={submit}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '15px',
        }}>
          <label>
            <span style={labelStyle}>Nombre de la entidad *</span>
            <input
              style={inputStyle}
              name="nombre_entidad"
              value={form.nombre_entidad}
              onChange={updateField}
              required
              maxLength={180}
            />
          </label>

          <label>
            <span style={labelStyle}>Sigla</span>
            <input
              style={inputStyle}
              name="sigla"
              value={form.sigla}
              onChange={updateField}
              maxLength={30}
            />
          </label>

          <label>
            <span style={labelStyle}>NIT *</span>
            <input
              style={inputStyle}
              name="nit"
              value={form.nit}
              onChange={updateField}
              required
              maxLength={30}
            />
          </label>

          <label>
            <span style={labelStyle}>Nombre del responsable *</span>
            <input
              style={inputStyle}
              name="nombre_responsable"
              value={form.nombre_responsable}
              onChange={updateField}
              required
              maxLength={150}
            />
          </label>

          <label>
            <span style={labelStyle}>Correo institucional *</span>
            <input
              style={inputStyle}
              type="email"
              name="correo"
              value={form.correo}
              onChange={updateField}
              required
              maxLength={150}
            />
          </label>

          <label>
            <span style={labelStyle}>Teléfono de contacto</span>
            <input
              style={inputStyle}
              name="telefono"
              value={form.telefono}
              onChange={updateField}
              maxLength={30}
            />
          </label>
        </div>

        <label style={{ display: 'block', marginTop: '15px' }}>
          <span style={labelStyle}>Descripción de la entidad</span>
          <textarea
            style={inputStyle}
            name="descripcion"
            value={form.descripcion}
            onChange={updateField}
            rows={3}
          />
        </label>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '15px',
          marginTop: '15px',
        }}>
          <label>
            <span style={labelStyle}>Contraseña de acceso *</span>
            <input
              style={inputStyle}
              type="password"
              name="contrasena"
              value={form.contrasena}
              onChange={updateField}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </label>

          <label>
            <span style={labelStyle}>Confirmar contraseña *</span>
            <input
              style={inputStyle}
              type="password"
              name="confirmarContrasena"
              value={form.confirmarContrasena}
              onChange={updateField}
              required
              minLength={8}
              autoComplete="new-password"
            />
          </label>
        </div>

        <div style={{
          display: 'flex',
          gap: '10px',
          flexWrap: 'wrap',
          marginTop: '22px',
        }}>
          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '11px 18px',
              border: 0,
              borderRadius: '8px',
              background: '#2563eb',
              color: '#fff',
              fontWeight: 'bold',
              cursor: loading ? 'wait' : 'pointer',
            }}
          >
            {loading ? 'Enviando solicitud...' : 'Enviar solicitud'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate?.('login')}
            style={{
              padding: '11px 18px',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              background: '#fff',
              cursor: 'pointer',
            }}
          >
            Volver al inicio de sesión
          </button>
        </div>
      </form>
    </section>
  );
}
