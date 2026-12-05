
import pool from '../config/db.js';
import crypto from 'crypto';

const TIPOS_PERMITIDOS = [
  'hueco_malla_vial',
  'alumbrado_publico',
  'semaforo_averiado',
  'parques_zonas_verdes',
  'alcantarillado_fuga'
];

const ESTADOS_PERMITIDOS = [
  'pendiente',
  'asignado',
  'en_proceso',
  'resuelto',
  'rechazado'
];

const normalizarTexto = (valor) => {
  if (typeof valor !== 'string') return '';
  return valor.trim();
};

const obtenerTipo = (valor) => {
  const tipo = normalizarTexto(valor).toLowerCase();

  const equivalencias = {
    'hueco': 'hueco_malla_vial',
    'malla vial': 'hueco_malla_vial',
    'huecos en la vía': 'hueco_malla_vial',
    'alumbrado público': 'alumbrado_publico',
    'semaforo': 'semaforo_averiado',
    'semáforo': 'semaforo_averiado',
    'parques': 'parques_zonas_verdes',
    'zonas verdes': 'parques_zonas_verdes',
    'alcantarillado': 'alcantarillado_fuga',
    'fuga de agua': 'alcantarillado_fuga'
  };

  return equivalencias[tipo] || tipo;
};

const obtenerCodigo = () => {
  return `REP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
};

const formatearReporte = (fila) => {
  const codigo = fila.codigo || fila.codigo_reporte || null;
  const tipo = fila.tipo || fila.categoria || null;
  const ubicacion = fila.ubicacion_texto || fila.direccion || '';

  return {
    id: fila.id,
    codigo,
    codigo_reporte: codigo,
    tipo,
    categoria: fila.categoria || tipo,
    titulo: fila.titulo || tipo,
    descripcion: fila.descripcion || '',
    ubicacion_texto: ubicacion,
    ubicacion,
    direccion: fila.direccion || ubicacion,
    latitud: fila.latitud === null ? null : Number(fila.latitud),
    longitud: fila.longitud === null ? null : Number(fila.longitud),
    url_imagen: fila.url_imagen,
    evidencia: fila.url_imagen,
    estado: fila.estado,
    prioridad: fila.prioridad,
    cuadrilla: fila.cuadrilla,
    observacion_tecnica: fila.observacion_tecnica,
    es_duplicado: fila.es_duplicado,
    creado_en: fila.creado_en,
    actualizado_en: fila.actualizado_en
  };
};

const consultaBase = `
  SELECT
    r.id,
    r.codigo,
    r.codigo_reporte,
    r.tipo,
    r.categoria,
    r.titulo,
    r.descripcion,
    r.ubicacion_texto,
    r.direccion,
    r.latitud,
    r.longitud,
    r.url_imagen,
    r.estado,
    r.prioridad,
    r.cuadrilla,
    r.observacion_tecnica,
    r.es_duplicado,
    r.creado_en,
    r.actualizado_en
  FROM reportes r
`;

// GET /api/reports
// Consulta pública. No devuelve datos personales del ciudadano.
export const getReports = async (req, res) => {
  try {
    const resultado = await pool.query(
      `${consultaBase}
       ORDER BY r.creado_en DESC`
    );

    return res.json({
      reports: resultado.rows.map(formatearReporte)
    });
  } catch (error) {
    console.error('Error consultando reportes:', error.message);

    return res.status(500).json({
      message: 'No fue posible consultar los reportes.'
    });
  }
};

// GET /api/reports/mine
// Consulta privada del ciudadano autenticado.
export const getMisReportes = async (req, res) => {
  try {
    const resultado = await pool.query(
      `${consultaBase}
       WHERE r.ciudadano_id = $1
       ORDER BY r.creado_en DESC`,
      [req.user.id]
    );

    return res.json({
      reports: resultado.rows.map(formatearReporte)
    });
  } catch (error) {
    console.error('Error consultando reportes del usuario:', error.message);

    return res.status(500).json({
      message: 'No fue posible consultar tus reportes.'
    });
  }
};

// GET /api/reports/entity
// Consulta exclusivamente los reportes asignados a la entidad del usuario.
export const getEntityReports = async (req, res) => {
  try {
    const usuario = await pool.query(
      `SELECT entidad_id
       FROM usuarios
       WHERE id = $1
         AND rol = 'entidad'
         AND estado = 'activo'`,
      [req.user.id]
    );

    if (
      usuario.rowCount === 0 ||
      usuario.rows[0].entidad_id === null
    ) {
      return res.status(403).json({
        message: 'Tu cuenta no tiene una entidad activa asignada.'
      });
    }

    const entidadId = usuario.rows[0].entidad_id;

    const resultado = await pool.query(
      `${consultaBase}
       WHERE r.entidad_id = $1
       ORDER BY r.creado_en DESC`,
      [entidadId]
    );

    return res.json({
      reports: resultado.rows.map(formatearReporte)
    });
  } catch (error) {
    console.error('Error consultando reportes de entidad:', error.message);

    return res.status(500).json({
      message: 'No fue posible consultar los reportes de tu entidad.'
    });
  }
};

// GET /api/reports/:id/history
export const getReportHistory = async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();

    if (!id) {
      return res.status(400).json({
        message: 'Debes indicar un reporte.'
      });
    }

    const usuario = await pool.query(
      `SELECT rol, entidad_id
       FROM usuarios
       WHERE id = $1
         AND estado = 'activo'
       LIMIT 1`,
      [req.user.id]
    );

    if (usuario.rowCount === 0) {
      return res.status(403).json({
        message: 'Tu cuenta no está activa.'
      });
    }

    const datosUsuario = usuario.rows[0];

    if (datosUsuario.rol !== req.user.rol) {
      return res.status(403).json({
        message: 'Tu sesión ya no tiene los permisos actuales.'
      });
    }

    if (!['administrador', 'entidad'].includes(datosUsuario.rol)) {
      return res.status(403).json({
        message: 'No tienes permisos para consultar este historial.'
      });
    }

    if (
      datosUsuario.rol === 'entidad' &&
      datosUsuario.entidad_id === null
    ) {
      return res.status(403).json({
        message: 'Tu cuenta no tiene una entidad asignada.'
      });
    }

    const esNumerico = /^\d+$/.test(id);

    const condicion = esNumerico
      ? 'r.id = $1'
      : '(r.codigo = $1 OR r.codigo_reporte = $1)';

    const valores = [id];
    let condicionEntidad = '';

    if (datosUsuario.rol === 'entidad') {
      valores.push(datosUsuario.entidad_id);
      condicionEntidad = `AND r.entidad_id = $${valores.length}`;
    }

    const reporte = await pool.query(
      `SELECT r.id
       FROM reportes r
       WHERE ${condicion}
       ${condicionEntidad}
       LIMIT 1`,
      valores
    );

    if (reporte.rowCount === 0) {
      return res.status(404).json({
        message: 'No se encontró el reporte o no tienes acceso a él.'
      });
    }

    const historial = await pool.query(
      `SELECT
         h.id,
         h.reporte_id,
         h.estado_anterior,
         h.estado_nuevo,
         h.cambiado_por,
         h.nota,
         h.cambiado_en,
         u.nombre_completo AS nombre_responsable
       FROM historial_estados_reporte h
       LEFT JOIN usuarios u ON u.id = h.cambiado_por
       WHERE h.reporte_id = $1
       ORDER BY h.cambiado_en DESC`,
      [reporte.rows[0].id]
    );

    return res.json({
      history: historial.rows
    });
  } catch (error) {
    console.error('Error consultando historial:', error.message);

    return res.status(500).json({
      message: 'No fue posible consultar el historial del reporte.'
    });
  }
};

// POST /api/reports
// El ciudadano se toma exclusivamente del token.
export const createReport = async (req, res) => {
  try {
    const tipo = obtenerTipo(
      req.body.tipo ?? req.body.type ?? req.body.categoria
    );

    const descripcion = normalizarTexto(
      req.body.descripcion ?? req.body.description
    );

    const ubicacion = normalizarTexto(
      req.body.ubicacion_texto ??
      req.body.location ??
      req.body.direccion
    );

    const latitudTexto = req.body.latitud ?? req.body.lat;
    const longitudTexto = req.body.longitud ?? req.body.lng;

    const latitud =
      latitudTexto === undefined || latitudTexto === ''
        ? null
        : Number(latitudTexto);

    const longitud =
      longitudTexto === undefined || longitudTexto === ''
        ? null
        : Number(longitudTexto);

    if (!TIPOS_PERMITIDOS.includes(tipo)) {
      return res.status(400).json({
        message: 'El tipo de reporte seleccionado no es válido.'
      });
    }

    if (!descripcion || descripcion.length < 10) {
      return res.status(400).json({
        message: 'La descripción debe tener al menos 10 caracteres.'
      });
    }

    if (descripcion.length > 5000) {
      return res.status(400).json({
        message: 'La descripción es demasiado larga.'
      });
    }

    if (!ubicacion || ubicacion.length > 500) {
      return res.status(400).json({
        message: 'Debes indicar una ubicación válida.'
      });
    }

    if (
      latitud !== null &&
      (!Number.isFinite(latitud) || latitud < -90 || latitud > 90)
    ) {
      return res.status(400).json({
        message: 'La latitud no es válida.'
      });
    }

    if (
      longitud !== null &&
      (!Number.isFinite(longitud) || longitud < -180 || longitud > 180)
    ) {
      return res.status(400).json({
        message: 'La longitud no es válida.'
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: 'Debes adjuntar una fotografía o video como evidencia.'
      });
    }

    const titulos = {
      hueco_malla_vial: 'Hueco / Malla Vial',
      alumbrado_publico: 'Alumbrado Público',
      semaforo_averiado: 'Semáforo Averiado',
      parques_zonas_verdes: 'Parques y Zonas Verdes',
      alcantarillado_fuga: 'Alcantarillado / Fuga de Agua'
    };

    const titulo = titulos[tipo];
    const categoria = tipo;

    const codigo = obtenerCodigo();
    const urlImagen = `/uploads/${req.file.filename}`;

    const resultado = await pool.query(
      `INSERT INTO reportes (
        codigo,
        codigo_reporte,
        tipo,
        categoria,
        titulo,
        descripcion,
        ubicacion_texto,
        latitud,
        longitud,
        url_imagen,
        ciudadano_id
      )
      VALUES ($1, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING
        id,
        codigo,
        codigo_reporte,
        tipo,
        categoria,
        titulo,
        descripcion,
        ubicacion_texto,
        direccion,
        latitud,
        longitud,
        url_imagen,
        estado,
        prioridad,
        cuadrilla,
        observacion_tecnica,
        es_duplicado,
        creado_en,
        actualizado_en`,
      [
        codigo,
        tipo,
        categoria,
        titulo,
        descripcion,
        ubicacion,
        latitud,
        longitud,
        urlImagen,
        req.user.id
      ]
    );

    return res.status(201).json({
      message: 'Reporte creado correctamente.',
      report: formatearReporte(resultado.rows[0])
    });
  } catch (error) {
    console.error('Error creando reporte:', error.message);

    if (error.code === '22P02') {
      return res.status(400).json({
        message: 'Uno de los valores enviados no es válido.'
      });
    }

    if (error.code === '23503') {
      return res.status(400).json({
        message: 'No se pudo asociar el reporte con tu cuenta.'
      });
    }

    return res.status(500).json({
      message: 'No fue posible crear el reporte.'
    });
  }
};

// PATCH /api/reports/:id/status
export const updateReportStatus = async (req, res) => {
  const client = await pool.connect();
  let transaccionIniciada = false;

  try {
    const id = String(req.params.id || '').trim();

    const estado = normalizarTexto(
      req.body.estado ?? req.body.status
    ).toLowerCase();

    const observacion = normalizarTexto(
      req.body.observacion_tecnica ?? req.body.observacion ?? ''
    );

    const cuadrilla = normalizarTexto(req.body.cuadrilla ?? '');

    if (!id) {
      return res.status(400).json({
        message: 'Debes indicar el reporte que deseas actualizar.'
      });
    }

    if (!ESTADOS_PERMITIDOS.includes(estado)) {
      return res.status(400).json({
        message: 'El estado indicado no es válido.'
      });
    }

    if (observacion.length > 5000 || cuadrilla.length > 250) {
      return res.status(400).json({
        message: 'La observación o el nombre de la cuadrilla son demasiado largos.'
      });
    }

    const usuarioActual = await client.query(
      `SELECT rol, entidad_id
       FROM usuarios
       WHERE id = $1
         AND estado = 'activo'
       LIMIT 1`,
      [req.user.id]
    );

    if (usuarioActual.rowCount === 0) {
      return res.status(403).json({
        message: 'Tu cuenta no está activa.'
      });
    }

    const datosUsuario = usuarioActual.rows[0];

    if (datosUsuario.rol !== req.user.rol) {
      return res.status(403).json({
        message: 'Tu sesión ya no tiene los permisos actuales.'
      });
    }

    let entidadId = null;

    if (datosUsuario.rol === 'entidad') {
      if (datosUsuario.entidad_id === null) {
        return res.status(403).json({
          message: 'Tu cuenta no tiene una entidad asignada.'
        });
      }

      entidadId = datosUsuario.entidad_id;
    } else if (datosUsuario.rol !== 'administrador') {
      return res.status(403).json({
        message: 'No tienes permisos para actualizar reportes.'
      });
    }

    await client.query('BEGIN');
    transaccionIniciada = true;

    const esNumerico = /^\d+$/.test(id);
    const valores = [id];

    const condicionIdentificador = esNumerico
      ? 'id = $1'
      : '(codigo = $1 OR codigo_reporte = $1)';

    let condicionEntidad = '';

    if (entidadId !== null) {
      valores.push(entidadId);
      condicionEntidad = ` AND entidad_id = $${valores.length}`;
    }

    const reporteActual = await client.query(
      `SELECT id, estado
       FROM reportes
       WHERE ${condicionIdentificador}${condicionEntidad}
       FOR UPDATE`,
      valores
    );

    if (reporteActual.rowCount === 0) {
      await client.query('ROLLBACK');
      transaccionIniciada = false;

      return res.status(404).json({
        message: 'No se encontró el reporte o no pertenece a tu entidad.'
      });
    }

    const reporte = reporteActual.rows[0];
    const estadoAnterior = reporte.estado;

    const resultado = await client.query(
      `UPDATE reportes
       SET
         estado = $1::estado_reporte,
         cuadrilla = COALESCE($2, cuadrilla),
         observacion_tecnica = COALESCE($3, observacion_tecnica),
         actualizado_en = NOW()
       WHERE id = $4
       RETURNING
         id,
         codigo,
         codigo_reporte,
         tipo,
         categoria,
         titulo,
         descripcion,
         ubicacion_texto,
         direccion,
         latitud,
         longitud,
         url_imagen,
         estado,
         prioridad,
         cuadrilla,
         observacion_tecnica,
         es_duplicado,
         creado_en,
         actualizado_en`,
      [
        estado,
        cuadrilla || null,
        observacion || null,
        reporte.id
      ]
    );

    if (estadoAnterior !== estado) {
      await client.query(
        `INSERT INTO historial_estados_reporte (
          reporte_id,
          estado_anterior,
          estado_nuevo,
          cambiado_por,
          nota,
          cambiado_en
        )
        VALUES ($1, $2::estado_reporte, $3::estado_reporte, $4, $5, NOW())`,
        [
          reporte.id,
          estadoAnterior,
          estado,
          req.user.id,
          observacion || null
        ]
      );
    }

    await client.query('COMMIT');
    transaccionIniciada = false;

    return res.json({
      message: 'Reporte actualizado correctamente y su historial fue registrado.',
      report: formatearReporte(resultado.rows[0])
    });
  } catch (error) {
    if (transaccionIniciada) {
      await client.query('ROLLBACK');
    }

    console.error('Error actualizando reporte:', error.message);

    if (error.code === '22P02') {
      return res.status(400).json({
        message: 'Uno de los valores enviados no es válido.'
      });
    }

    return res.status(500).json({
      message: 'No fue posible actualizar el reporte y su historial.'
    });
  } finally {
    client.release();
  }
};

// DELETE /api/reports/:id
// El ciudadano solo puede eliminar sus propios reportes pendientes.
// No se elimina el historial ni los registros relacionados.
export const deleteReport = async (req, res) => {
  let client;

  try {
    client = await pool.connect();

    const id = String(req.params.id || '').trim();
    const userId = req.user.id;

    if (!id || !/^\d+$/.test(id)) {
      return res.status(400).json({
        message: 'El identificador del reporte no es válido.'
      });
    }

    await client.query('BEGIN');

    // Verificar que la cuenta siga activa y tenga rol ciudadano.
    const usuario = await client.query(
      `SELECT rol
       FROM usuarios
       WHERE id = $1
         AND estado = 'activo'
       LIMIT 1`,
      [userId]
    );

    if (
      usuario.rowCount === 0 ||
      usuario.rows[0].rol !== 'ciudadano' ||
      req.user.rol !== 'ciudadano'
    ) {
      await client.query('ROLLBACK');

      return res.status(403).json({
        message: 'No tienes permisos para eliminar reportes.'
      });
    }

    // Bloquear el reporte y verificar que pertenezca al ciudadano.
    const reporte = await client.query(
      `SELECT id, estado
       FROM reportes
       WHERE id = $1
         AND ciudadano_id = $2
       FOR UPDATE`,
      [id, userId]
    );

    if (reporte.rowCount === 0) {
      await client.query('ROLLBACK');

      return res.status(404).json({
        message: 'No se encontró un reporte tuyo con ese identificador.'
      });
    }

    if (reporte.rows[0].estado !== 'pendiente') {
      await client.query('ROLLBACK');

      return res.status(409).json({
        message: 'No puedes eliminar este reporte porque su gestión ya comenzó.'
      });
    }

    // No se borran registros de historial ni órdenes de trabajo.
    // Si existen relaciones que impiden eliminar el reporte,
    // PostgreSQL rechazará la operación y se conservarán los datos.
    const eliminacion = await client.query(
      `DELETE FROM reportes
       WHERE id = $1
         AND ciudadano_id = $2
         AND estado = 'pendiente'
       RETURNING id`,
      [id, userId]
    );

    if (eliminacion.rowCount === 0) {
      await client.query('ROLLBACK');

      return res.status(409).json({
        message: 'El reporte ya no se encuentra disponible para eliminar.'
      });
    }

    await client.query('COMMIT');

    return res.json({
      message: 'Reporte eliminado correctamente.',
      id: eliminacion.rows[0].id
    });
  } catch (error) {
    if (client) {
      await client.query('ROLLBACK').catch(() => {});
    }

    if (error.code === '23503') {
      return res.status(409).json({
        message: 'No se puede eliminar este reporte porque tiene registros relacionados. Su información se ha conservado.'
      });
    }

    console.error('Error al eliminar reporte:', error.message);

    return res.status(500).json({
      message: 'Ocurrió un error al eliminar el reporte.'
    });
  } finally {
    if (client) {
      client.release();
    }
  }
};
