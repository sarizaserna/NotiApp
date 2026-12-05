
const API_URL = `${(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '')}/api`;

const handleResponse = async (response, fallbackErrorMsg) => {
  const contentType = response.headers.get('content-type');

  if (!contentType || !contentType.includes('application/json')) {
    if (response.status === 413) {
      throw new Error('El archivo es demasiado pesado para el servidor.');
    }
    if (response.status === 404) {
      throw new Error(`Ruta no encontrada (404): ${response.url}`);
    }
    throw new Error(`Error del servidor (${response.status}).`);
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || data.error || fallbackErrorMsg);
  }

  return data;
};

const getHeaders = (isFormData = false) => {
  const token = localStorage.getItem('token');
  const headers = {};

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

const request = async (path, options = {}, errorMessage = 'Error en la solicitud') => {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...getHeaders(options.body instanceof FormData),
      ...options.headers,
    },
  });

  return handleResponse(response, errorMessage);
};

// -------------------------------------------------------------------------
// AUTENTICACIÓN
// -------------------------------------------------------------------------

export const loginUser = async (credentials) => {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  }, 'Error al iniciar sesión');

  if (data.token) {
    localStorage.setItem('token', data.token);
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
    }
  }

  return data;
};

export const registerUser = async (userData) => {
  const payload = {
    nombre: userData.name || userData.nombre,
    email: userData.email,
    password: userData.password || userData.contrasena,
    rol: 'ciudadano',
  };

  const data = await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  }, 'Error al registrarse');

  if (data.token) {
    localStorage.setItem('token', data.token);
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
    }
  }

  return data;
};

export const getProfile = async () => {
  return request('/auth/me', {}, 'Error al consultar el perfil');
};

export const logoutUser = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// -------------------------------------------------------------------------
// SOLICITUDES PÚBLICAS DE ENTIDADES
// -------------------------------------------------------------------------

export const createEntityApplication = async (applicationData) => {
  return request('/admin/solicitudes-entidad', {
    method: 'POST',
    body: JSON.stringify(applicationData),
  }, 'No se pudo enviar la solicitud de entidad');
};

// -------------------------------------------------------------------------
// ADMINISTRACIÓN DE SOLICITUDES DE ENTIDADES
// -------------------------------------------------------------------------

export const fetchEntityApplications = async (estado = '') => {
  const query = estado
    ? `?estado=${encodeURIComponent(estado)}`
    : '';

  return request(`/admin/solicitudes-entidad${query}`, {},
    'Error al consultar las solicitudes de entidades');
};

export const approveEntityApplication = async (applicationId) => {
  return request(`/admin/solicitudes-entidad/${applicationId}/aprobar`, {
    method: 'PATCH',
    body: JSON.stringify({}),
  }, 'No se pudo aprobar la solicitud');
};

export const rejectEntityApplication = async (applicationId, observaciones) => {
  return request(`/admin/solicitudes-entidad/${applicationId}/rechazar`, {
    method: 'PATCH',
    body: JSON.stringify({ observaciones }),
  }, 'No se pudo rechazar la solicitud');
};

// -------------------------------------------------------------------------
// ADMINISTRACIÓN DE USUARIOS
// -------------------------------------------------------------------------

export const fetchUsers = async () => {
  return request('/admin/usuarios', {},
    'Error al obtener la lista de usuarios');
};

export const updateUserRole = async (userId, newRole, entityId = null) => {
  return request(`/admin/usuarios/${userId}/rol`, {
    method: 'PATCH',
    body: JSON.stringify({
      rol: newRole,
      entidad_id: entityId,
    }),
  }, 'Error al actualizar el rol del usuario');
};

export const updateUserStatus = async (userId, estado) => {
  return request(`/admin/usuarios/${userId}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado }),
  }, 'Error al actualizar el estado del usuario');
};

// -------------------------------------------------------------------------
// REPORTES
// -------------------------------------------------------------------------

export const fetchReports = async () => {
  return request('/reports', {}, 'Error al consultar los reportes');
};

export const fetchMyReports = async () => {
  return request('/reports/mine', {}, 'Error al consultar tus reportes');
};

export const createReport = async (reportData) => {
  return request('/reports', {
    method: 'POST',
    body: reportData,
  }, 'Error al registrar el reporte');
};

export const updateReportStatus = async (reportId, statusData) => {
  return request(`/reports/${reportId}/status`, {
    method: 'PATCH',
    body: JSON.stringify(statusData),
  }, 'No se pudo actualizar el estado del reporte');
};

export const createReportAPI = createReport;

export const fetchEntityReports = async () =>
  request(
    '/reports/entity',
    {},
    'Error al consultar los reportes de tu entidad'
  );

export const fetchReportHistory = async (reportId) => {
  return request(
    `/reports/${encodeURIComponent(reportId)}/history`,
    {},
    'Error al consultar el historial del reporte'
  );
};

export const deleteReport = async (reportId) => {
  return request(
    `/reports/${encodeURIComponent(reportId)}`,
    {
      method: 'DELETE',
    },
    'No se pudo eliminar el reporte'
  );
};