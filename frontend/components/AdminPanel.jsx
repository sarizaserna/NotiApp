import React, { useEffect, useState } from 'react';
import {
  fetchUsers,
  updateUserRole,
  updateUserStatus,
  fetchEntityApplications,
  approveEntityApplication,
  rejectEntityApplication,
} from '../services/api';

const getList = (data, keys) => {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
};

export default function AdminPanel({
  reports = [],
  showToast,
  maintenanceNotice = { active: false, title: '', message: '' },
  setMaintenanceNotice,
}) {
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingApplications, setLoadingApplications] = useState(true);

  const [userSearch, setUserSearch] = useState('');
  const [filterRole, setFilterRole] = useState('todos');
  const [rejectionNotes, setRejectionNotes] = useState({});
  const [processingId, setProcessingId] = useState(null);

  // Estado para el modal de confirmación bonito
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    type: null, // 'approve' | 'reject'
    application: null,
  });

  const [announcementTitle, setAnnouncementTitle] = useState(
    maintenanceNotice?.title || ''
  );
  const [announcementMsg, setAnnouncementMsg] = useState(
    maintenanceNotice?.message || ''
  );

  const notify = (message, type = 'info') => {
    if (showToast) showToast(message, type);
  };

  const loadUsersList = async () => {
    setLoadingUsers(true);

    try {
      const data = await fetchUsers();
      setUsers(getList(data, ['usuarios', 'users', 'data']));
    } catch (error) {
      notify(error.message || 'No se pudieron cargar los usuarios', 'error');
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadApplications = async () => {
    setLoadingApplications(true);

    try {
      const data = await fetchEntityApplications('pendiente');
      setApplications(
        getList(data, ['solicitudes', 'applications', 'data'])
      );
    } catch (error) {
      notify(error.message || 'No se pudieron cargar las solicitudes', 'error');
    } finally {
      setLoadingApplications(false);
    }
  };

  useEffect(() => {
    loadUsersList();
    loadApplications();
  }, []);

  const handleRoleChange = async (user, newRole) => {
    let entityId = user.entidad_id || null;

    if (newRole === 'entidad' && !entityId) {
      const answer = window.prompt(
        'Ingresa el ID de la entidad a la que pertenecerá este usuario:'
      );

      if (!answer) return;

      entityId = Number(answer);

      if (!Number.isInteger(entityId) || entityId <= 0) {
        notify('El ID de entidad no es válido.', 'error');
        return;
      }
    }

    try {
      setProcessingId(user.id);

      await updateUserRole(user.id, newRole, entityId);

      notify('Rol actualizado correctamente.', 'success');
      await loadUsersList();
    } catch (error) {
      notify(error.message || 'No se pudo actualizar el rol.', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const handleStatusChange = async (userId, estado) => {
    try {
      setProcessingId(userId);

      await updateUserStatus(userId, estado);

      notify('Estado del usuario actualizado.', 'success');
      await loadUsersList();
    } catch (error) {
      notify(error.message || 'No se pudo actualizar el estado.', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  // Abre el modal bonito para aprobar
  const handleApprove = (application) => {
    setConfirmModal({
      open: true,
      type: 'approve',
      application,
    });
  };

  // Valida el motivo y abre el modal bonito para rechazar
  const handleReject = (application) => {
    const observaciones = (rejectionNotes[application.id] || '').trim();

    if (!observaciones) {
      notify('Escribe el motivo del rechazo.', 'error');
      return;
    }

    setConfirmModal({
      open: true,
      type: 'reject',
      application,
    });
  };

  const closeConfirmModal = () => {
    setConfirmModal({ open: false, type: null, application: null });
  };

  const executeConfirmAction = async () => {
    const { type, application } = confirmModal;
    if (!application) return;

    closeConfirmModal();

    if (type === 'approve') {
      try {
        setProcessingId(application.id);
        await approveEntityApplication(application.id);
        notify('Solicitud aprobada y cuenta de entidad creada.', 'success');
        await Promise.all([loadApplications(), loadUsersList()]);
      } catch (error) {
        notify(error.message || 'No se pudo aprobar la solicitud.', 'error');
      } finally {
        setProcessingId(null);
      }
    } else if (type === 'reject') {
      const observaciones = (rejectionNotes[application.id] || '').trim();
      try {
        setProcessingId(application.id);
        await rejectEntityApplication(application.id, observaciones);
        notify('Solicitud rechazada.', 'success');
        setRejectionNotes((prev) => ({
          ...prev,
          [application.id]: '',
        }));
        await loadApplications();
      } catch (error) {
        notify(error.message || 'No se pudo rechazar la solicitud.', 'error');
      } finally {
        setProcessingId(null);
      }
    }
  };

  const handleToggleMaintenance = (event) => {
    event.preventDefault();

    if (!setMaintenanceNotice) {
      notify('La función de avisos no está disponible.', 'error');
      return;
    }

    if (!maintenanceNotice.active) {
      if (!announcementTitle.trim() || !announcementMsg.trim()) {
        notify('Completa el título y el mensaje.', 'error');
        return;
      }

      setMaintenanceNotice({
        active: true,
        title: announcementTitle,
        message: announcementMsg,
      });

      notify('Aviso activado en esta sesión.', 'success');
    } else {
      setMaintenanceNotice({
        active: false,
        title: '',
        message: '',
      });

      setAnnouncementTitle('');
      setAnnouncementMsg('');

      notify('Aviso desactivado.', 'info');
    }
  };

  const filteredUsers = users.filter((user) => {
    const search = userSearch.toLowerCase();

    const name = (
      user.nombre_completo || user.nombre || ''
    ).toLowerCase();

    const email = (
      user.correo || user.email || ''
    ).toLowerCase();

    const matchesSearch =
      name.includes(search) || email.includes(search);

    const matchesRole =
      filterRole === 'todos' || user.rol === filterRole;

    return matchesSearch && matchesRole;
  });

  const inputStyle = {
    padding: '9px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '7px',
    width: '100%',
    boxSizing: 'border-box',
  };

  const buttonStyle = {
    padding: '8px 13px',
    border: 'none',
    borderRadius: '7px',
    cursor: 'pointer',
    fontWeight: '600',
  };

  return (
    <div
      style={{
        maxWidth: '1150px',
        margin: '0 auto',
        padding: '20px',
        fontFamily: 'sans-serif',
      }}
    >
      <header
        style={{
          background: '#111827',
          color: '#fff',
          padding: '25px',
          borderRadius: '12px',
          marginBottom: '24px',
        }}
      >
        <span style={{ color: '#f87171', fontSize: '12px', fontWeight: 'bold' }}>
          🛡️ PANEL DE ADMINISTRACIÓN
        </span>

        <h1 style={{ margin: '8px 0' }}>Gestión global NotiApp</h1>

        <p style={{ color: '#d1d5db', margin: 0 }}>
          Administración de entidades, usuarios y avisos del sistema.
        </p>
      </header>

      {/* SOLICITUDES DE ENTIDADES */}

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <div>
            <h2 style={headingStyle}>Solicitudes de entidades</h2>
            <p style={descriptionStyle}>
              Revisa las solicitudes de registro antes de habilitar sus cuentas.
            </p>
          </div>

          <button
            style={buttonStyle}
            onClick={loadApplications}
            disabled={loadingApplications}
          >
            Actualizar
          </button>
        </div>

        {loadingApplications ? (
          <p>Cargando solicitudes...</p>
        ) : applications.length === 0 ? (
          <p style={emptyStyle}>No hay solicitudes pendientes.</p>
        ) : (
          <div style={{ display: 'grid', gap: '14px' }}>
            {applications.map((application) => (
              <article
                key={application.id}
                style={applicationCardStyle}
              >
                <div>
                  <h3 style={{ margin: '0 0 8px' }}>
                    {application.nombre_entidad}
                  </h3>

                  <p style={detailStyle}>
                    <strong>Sigla:</strong> {application.sigla || 'No indicada'}
                  </p>

                  <p style={detailStyle}>
                    <strong>NIT:</strong> {application.nit}
                  </p>

                  <p style={detailStyle}>
                    <strong>Responsable:</strong> {application.nombre_responsable}
                  </p>

                  <p style={detailStyle}>
                    <strong>Correo:</strong> {application.correo}
                  </p>

                  <p style={detailStyle}>
                    <strong>Teléfono:</strong> {application.telefono || 'No indicado'}
                  </p>

                  <p style={detailStyle}>
                    <strong>Descripción:</strong> {application.descripcion || 'Sin descripción'}
                  </p>

                  <p style={detailStyle}>
                    <strong>Fecha:</strong>{' '}
                    {application.creado_en
                      ? new Date(application.creado_en).toLocaleDateString()
                      : 'No disponible'}
                  </p>
                </div>

                <textarea
                  rows="2"
                  value={rejectionNotes[application.id] || ''}
                  onChange={(event) =>
                    setRejectionNotes((prev) => ({
                      ...prev,
                      [application.id]: event.target.value,
                    }))
                  }
                  placeholder="Motivo u observaciones del rechazo..."
                  style={{ ...inputStyle, marginTop: '10px' }}
                />

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                  <button
                    style={{ ...buttonStyle, background: '#15803d', color: '#fff' }}
                    disabled={processingId === application.id}
                    onClick={() => handleApprove(application)}
                  >
                    Aprobar solicitud
                  </button>

                  <button
                    style={{ ...buttonStyle, background: '#b91c1c', color: '#fff' }}
                    disabled={processingId === application.id}
                    onClick={() => handleReject(application)}
                  >
                    Rechazar solicitud
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* AVISOS DEL SISTEMA */}

      <section style={sectionStyle}>
        <h2 style={headingStyle}>Avisos de mantenimiento</h2>

        <p style={descriptionStyle}>
          Configura el aviso que recibe el componente principal de la aplicación.
        </p>

        <form onSubmit={handleToggleMaintenance}>
          <div style={{ display: 'grid', gap: '12px' }}>
            <input
              style={inputStyle}
              value={announcementTitle}
              disabled={maintenanceNotice.active}
              onChange={(event) => setAnnouncementTitle(event.target.value)}
              placeholder="Título del aviso"
            />

            <textarea
              style={inputStyle}
              rows="3"
              value={announcementMsg}
              disabled={maintenanceNotice.active}
              onChange={(event) => setAnnouncementMsg(event.target.value)}
              placeholder="Mensaje del aviso"
            />
          </div>

          <button
            type="submit"
            style={{
              ...buttonStyle,
              marginTop: '12px',
              background: maintenanceNotice.active ? '#b91c1c' : '#2563eb',
              color: '#fff',
            }}
          >
            {maintenanceNotice.active ? 'Desactivar aviso' : 'Activar aviso'}
          </button>
        </form>

        <p style={{ ...descriptionStyle, marginTop: '10px' }}>
          Nota: esta función conserva el comportamiento local actual; todavía no
          guarda los avisos en la base de datos.
        </p>
      </section>

      {/* DIRECTORIO DE USUARIOS */}

      <section style={sectionStyle}>
        <div style={sectionHeaderStyle}>
          <div>
            <h2 style={headingStyle}>Directorio de usuarios</h2>
            <p style={descriptionStyle}>
              Consulta y administra los roles y estados de las cuentas.
            </p>
          </div>

          <button
            style={buttonStyle}
            onClick={loadUsersList}
            disabled={loadingUsers}
          >
            Actualizar
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
            gap: '10px',
            marginBottom: '16px',
          }}
        >
          <input
            style={inputStyle}
            value={userSearch}
            onChange={(event) => setUserSearch(event.target.value)}
            placeholder="Buscar por nombre o correo..."
          />

          <select
            style={inputStyle}
            value={filterRole}
            onChange={(event) => setFilterRole(event.target.value)}
          >
            <option value="todos">Todos los roles</option>
            <option value="ciudadano">Ciudadano</option>
            <option value="entidad">Entidad</option>
            <option value="administrador">Administrador</option>
          </select>
        </div>

        {loadingUsers ? (
          <p>Cargando usuarios...</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                  <th style={cellStyle}>Usuario</th>
                  <th style={cellStyle}>Correo</th>
                  <th style={cellStyle}>Rol</th>
                  <th style={cellStyle}>Estado</th>
                  <th style={cellStyle}>Cambiar rol</th>
                  <th style={cellStyle}>Cambiar estado</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                    <td style={cellStyle}>
                      {user.nombre_completo || user.nombre}
                    </td>

                    <td style={cellStyle}>
                      {user.correo || user.email}
                    </td>

                    <td style={cellStyle}>{user.rol}</td>

                    <td style={cellStyle}>{user.estado || 'activo'}</td>

                    <td style={cellStyle}>
                      <select
                        style={inputStyle}
                        value={user.rol}
                        disabled={processingId === user.id}
                        onChange={(event) =>
                          handleRoleChange(user, event.target.value)
                        }
                      >
                        <option value="ciudadano">Ciudadano</option>
                        <option value="entidad">Entidad</option>
                        <option value="administrador">Administrador</option>
                      </select>
                    </td>

                    <td style={cellStyle}>
                      <select
                        style={inputStyle}
                        value={user.estado || 'activo'}
                        disabled={processingId === user.id}
                        onChange={(event) =>
                          handleStatusChange(user.id, event.target.value)
                        }
                      >
                        <option value="activo">Activo</option>
                        <option value="inactivo">Inactivo</option>
                        <option value="suspendido">Suspendido</option>
                      </select>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan="6" style={cellStyle}>
                      No se encontraron usuarios.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* MODAL DE CONFIRMACIÓN PERSONALIZADO */}
      {confirmModal.open && confirmModal.application && (
        <div style={modalOverlayStyle} onClick={closeConfirmModal}>
          <div style={modalBoxStyle} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  background: confirmModal.type === 'approve' ? '#dcfce7' : '#fee2e2',
                }}
              >
                {confirmModal.type === 'approve' ? '✅' : '⚠️'}
              </span>
              <h3 style={{ margin: 0, fontSize: '18px', color: '#111827' }}>
                {confirmModal.type === 'approve'
                  ? 'Confirmar aprobación'
                  : 'Confirmar rechazo'}
              </h3>
            </div>

            <p style={{ margin: '0 0 20px', fontSize: '14px', color: '#4b5563', lineHeight: '1.5' }}>
              {confirmModal.type === 'approve' ? (
                <>
                  ¿Aprobar la solicitud de{' '}
                  <strong>{confirmModal.application.nombre_entidad}</strong>? Se
                  creará la entidad y su cuenta de acceso automáticamente.
                </>
              ) : (
                <>
                  ¿Rechazar la solicitud de{' '}
                  <strong>{confirmModal.application.nombre_entidad}</strong>?
                </>
              )}
            </p>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={closeConfirmModal}
                style={{
                  ...buttonStyle,
                  background: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                }}
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={executeConfirmAction}
                style={{
                  ...buttonStyle,
                  background: confirmModal.type === 'approve' ? '#15803d' : '#b91c1c',
                  color: '#fff',
                }}
              >
                {confirmModal.type === 'approve' ? 'Sí, aprobar' : 'Sí, rechazar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const sectionStyle = {
  background: '#fff',
  padding: '20px',
  borderRadius: '12px',
  border: '1px solid #e5e7eb',
  marginBottom: '24px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
};

const sectionHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '12px',
  flexWrap: 'wrap',
  marginBottom: '16px',
};

const headingStyle = {
  margin: '0 0 7px',
  fontSize: '19px',
  color: '#1f2937',
};

const descriptionStyle = {
  fontSize: '13px',
  color: '#6b7280',
  margin: '0 0 14px',
};

const detailStyle = {
  fontSize: '13px',
  color: '#4b5563',
  margin: '5px 0',
};

const emptyStyle = {
  padding: '18px',
  textAlign: 'center',
  color: '#6b7280',
};

const applicationCardStyle = {
  border: '1px solid #e5e7eb',
  borderRadius: '9px',
  padding: '16px',
  background: '#fafafa',
};

const cellStyle = {
  padding: '12px 10px',
  fontSize: '13px',
  verticalAlign: 'middle',
};

const modalOverlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.55)',
  backdropFilter: 'blur(3px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '16px',
  zIndex: 9999,
};

const modalBoxStyle = {
  background: '#ffffff',
  borderRadius: '14px',
  padding: '24px',
  width: '100%',
  maxWidth: '430px',
  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
  border: '1px solid #e5e7eb',
};