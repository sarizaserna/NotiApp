
import bcrypt from 'bcrypt';
import pool from '../config/db.js';

const ROLES = ['ciudadano', 'entidad', 'administrador'];
const ESTADOS = ['activo', 'inactivo', 'suspendido'];

const asyncHandler = (handler) => async (req, res) => {
  try {
    await handler(req, res);
  } catch (error) {
    console.error('Error administrativo:', error);

    if (error.code === '23505') {
      return res.status(409).json({
        message: 'Ya existe una cuenta o institución con esos datos.'
      });
    }

    res.status(500).json({
      message: 'Ocurrió un error interno al procesar la solicitud.'
    });
  }
};

// POST: solicitud pública de inscripción institucional.
export const createEntityApplication = asyncHandler(async (req, res) => {
  const {
    nombre_entidad,
    sigla,
    nit,
    descripcion,
    nombre_responsable,
    correo,
    telefono,
    password
  } = req.body;

  if (
    !nombre_entidad?.trim() ||
    !nit?.trim() ||
    !nombre_responsable?.trim() ||
    !correo?.trim() ||
    !password
  ) {
    return res.status(400).json({
      message: 'Completa los datos obligatorios de la institución y del responsable.'
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      message: 'La contraseña debe tener al menos 8 caracteres.'
    });
  }

  const email = correo.trim().toLowerCase();
  const taxId = nit.trim();

  const existingUser = await pool.query(
    'SELECT id FROM usuarios WHERE LOWER(correo) = $1',
    [email]
  );

  if (existingUser.rowCount) {
    return res.status(409).json({
      message: 'Este correo ya está asociado a una cuenta.'
    });
  }

  const existingEntity = await pool.query(
    `SELECT id FROM entidades
     WHERE nit = $1 OR LOWER(nombre) = LOWER($2)`,
    [taxId, nombre_entidad.trim()]
  );

  if (existingEntity.rowCount) {
    return res.status(409).json({
      message: 'La institución ya se encuentra registrada.'
    });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const result = await pool.query(
    `INSERT INTO solicitudes_entidad (
      nombre_entidad, sigla, nit, descripcion,
      nombre_responsable, correo, telefono, contrasena_hash
    )
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    RETURNING id, nombre_entidad, estado, creado_en`,
    [
      nombre_entidad.trim(),
      sigla?.trim() || null,
      taxId,
      descripcion?.trim() || null,
      nombre_responsable.trim(),
      email,
      telefono?.trim() || null,
      passwordHash
    ]
  );

  res.status(201).json({
    message: 'Solicitud enviada. Podrás acceder cuando sea aprobada.',
    solicitud: result.rows[0]
  });
});

// GET: solicitudes institucionales. Solo administradores.
export const getEntityApplications = asyncHandler(async (req, res) => {
  const { estado } = req.query;

  const allowedStates = ['pendiente', 'aprobada', 'rechazada'];

  if (estado && !allowedStates.includes(estado)) {
    return res.status(400).json({ message: 'Filtro de estado no válido.' });
  }

  const result = await pool.query(
    `SELECT
       id, nombre_entidad, sigla, nit, descripcion,
       nombre_responsable, correo, telefono, estado,
       observaciones_revision, revisado_por, entidad_id,
       creado_en, actualizado_en, revisado_en
     FROM solicitudes_entidad
     WHERE ($1::varchar IS NULL OR estado = $1)
     ORDER BY creado_en DESC`,
    [estado || null]
  );

  res.json({ solicitudes: result.rows });
});

// PATCH: aprobar una solicitud y crear entidad y cuenta en una transacción.
export const approveEntityApplication = asyncHandler(async (req, res) => {
  const requestId = Number(req.params.id);
  const adminId = Number(req.user.id);

  if (!Number.isSafeInteger(requestId) || requestId <= 0) {
    return res.status(400).json({ message: 'Identificador no válido.' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const requestResult = await client.query(
      `SELECT *
       FROM solicitudes_entidad
       WHERE id = $1
       FOR UPDATE`,
      [requestId]
    );

    if (!requestResult.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Solicitud no encontrada.' });
    }

    const application = requestResult.rows[0];

    if (application.estado !== 'pendiente') {
      await client.query('ROLLBACK');
      return res.status(409).json({
        message: 'Esta solicitud ya fue revisada.'
      });
    }

    const duplicateEmail = await client.query(
      'SELECT id FROM usuarios WHERE LOWER(correo) = LOWER($1)',
      [application.correo]
    );

    if (duplicateEmail.rowCount) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        message: 'El correo ya pertenece a una cuenta. No se creó la entidad.'
      });
    }

    const duplicateEntity = await client.query(
      `SELECT id FROM entidades
       WHERE nit = $1 OR LOWER(nombre) = LOWER($2)`,
      [application.nit, application.nombre_entidad]
    );

    if (duplicateEntity.rowCount) {
      await client.query('ROLLBACK');
      return res.status(409).json({
        message: 'La institución ya existe. No se creó una cuenta duplicada.'
      });
    }

    const entityResult = await client.query(
      `INSERT INTO entidades (
        nombre, sigla, descripcion, nit,
        correo_contacto, telefono_contacto, nombre_contacto
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7)
      RETURNING id, nombre, sigla`,
      [
        application.nombre_entidad,
        application.sigla,
        application.descripcion,
        application.nit,
        application.correo,
        application.telefono,
        application.nombre_responsable
      ]
    );

    const entity = entityResult.rows[0];

    const userResult = await client.query(
      `INSERT INTO usuarios (
        nombre_completo, correo, contrasena_hash,
        rol, entidad_id, entidad_nombre, estado,
        creado_en, actualizado_en
      )
      VALUES ($1,$2,$3,'entidad',$4,$5,'activo',NOW(),NOW())
      RETURNING id, nombre_completo, correo, rol, entidad_id, estado`,
      [
        application.nombre_responsable,
        application.correo.toLowerCase(),
        application.contrasena_hash,
        entity.id,
        entity.nombre
      ]
    );

    await client.query(
      `UPDATE solicitudes_entidad
       SET estado = 'aprobada',
           revisado_por = $1,
           entidad_id = $2,
           revisado_en = NOW(),
           actualizado_en = NOW(),
           observaciones_revision = NULL
       WHERE id = $3`,
      [adminId, entity.id, requestId]
    );

    await client.query('COMMIT');

    res.json({
      message: 'Solicitud aprobada. Se creó la institución y su cuenta.',
      entidad: entity,
      usuario: userResult.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

// PATCH: rechazar una solicitud con observación obligatoria.
export const rejectEntityApplication = asyncHandler(async (req, res) => {
  const requestId = Number(req.params.id);
  const adminId = Number(req.user.id);
  const observation = req.body.observaciones?.trim();

  if (!Number.isSafeInteger(requestId) || requestId <= 0) {
    return res.status(400).json({ message: 'Identificador no válido.' });
  }

  if (!observation) {
    return res.status(400).json({
      message: 'Debes indicar el motivo del rechazo.'
    });
  }

  const result = await pool.query(
    `UPDATE solicitudes_entidad
     SET estado = 'rechazada',
         observaciones_revision = $1,
         revisado_por = $2,
         revisado_en = NOW(),
         actualizado_en = NOW()
     WHERE id = $3 AND estado = 'pendiente'
     RETURNING id, nombre_entidad, estado, observaciones_revision`,
    [observation, adminId, requestId]
  );

  if (!result.rowCount) {
    return res.status(404).json({
      message: 'Solicitud pendiente no encontrada o ya revisada.'
    });
  }

  res.json({
    message: 'Solicitud rechazada.',
    solicitud: result.rows[0]
  });
});

// GET: usuarios sin contraseñas ni hashes.
export const getUsers = asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT
       u.id, u.nombre_completo, u.correo,
       u.rol, u.estado, u.entidad_id, u.entidad_nombre,
       u.creado_en, u.actualizado_en,
       e.nombre AS nombre_institucion
     FROM usuarios u
     LEFT JOIN entidades e ON e.id = u.entidad_id
     ORDER BY u.creado_en DESC`
  );

  res.json({ usuarios: result.rows });
});

// PATCH: cambiar estado de una cuenta.
export const updateUserStatus = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const { estado } = req.body;

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: 'Identificador no válido.' });
  }

  if (!ESTADOS.includes(estado)) {
    return res.status(400).json({ message: 'Estado no válido.' });
  }

  if (userId === Number(req.user.id)) {
    return res.status(400).json({
      message: 'No puedes cambiar el estado de tu propia cuenta.'
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const target = await client.query(
      'SELECT id, rol::text AS rol, estado::text AS estado FROM usuarios WHERE id = $1 FOR UPDATE',
      [userId]
    );

    if (!target.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    if (
      target.rows[0].rol === 'administrador' &&
      target.rows[0].estado === 'activo' &&
      estado !== 'activo'
    ) {
      const count = await client.query(
        `SELECT COUNT(*)::int AS total
         FROM usuarios
         WHERE rol = 'administrador' AND estado = 'activo'`
      );

      if (count.rows[0].total <= 1) {
        await client.query('ROLLBACK');
        return res.status(409).json({
          message: 'No puedes suspender al último administrador activo.'
        });
      }
    }

    const updated = await client.query(
      `UPDATE usuarios
       SET estado = $1::estado_usuario, actualizado_en = NOW()
       WHERE id = $2
       RETURNING id, nombre_completo, correo, rol, estado, entidad_id`,
      [estado, userId]
    );

    await client.query('COMMIT');
    res.json({ message: 'Estado actualizado.', usuario: updated.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

// PATCH: cambiar el rol de una cuenta.
export const updateUserRole = asyncHandler(async (req, res) => {
  const userId = Number(req.params.id);
  const { rol, entidad_id } = req.body;

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    return res.status(400).json({ message: 'Identificador no válido.' });
  }

  if (!ROLES.includes(rol)) {
    return res.status(400).json({ message: 'Rol no válido.' });
  }

  if (userId === Number(req.user.id)) {
    return res.status(400).json({
      message: 'No puedes cambiar tu propio rol.'
    });
  }

  const entityId = rol === 'entidad' ? Number(entidad_id) : null;

  if (rol === 'entidad' && (!Number.isSafeInteger(entityId) || entityId <= 0)) {
    return res.status(400).json({
      message: 'Debes indicar una institución válida para el rol entidad.'
    });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const target = await client.query(
      'SELECT id, rol::text AS rol, estado::text AS estado FROM usuarios WHERE id = $1 FOR UPDATE',
      [userId]
    );

    if (!target.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    if (
      target.rows[0].rol === 'administrador' &&
      target.rows[0].estado === 'activo' &&
      rol !== 'administrador'
    ) {
      const count = await client.query(
        `SELECT COUNT(*)::int AS total
         FROM usuarios
         WHERE rol = 'administrador' AND estado = 'activo'`
      );

      if (count.rows[0].total <= 1) {
        await client.query('ROLLBACK');
        return res.status(409).json({
          message: 'No puedes quitar el rol al último administrador activo.'
        });
      }
    }

    if (rol === 'entidad') {
      const entity = await client.query(
        'SELECT id, nombre FROM entidades WHERE id = $1',
        [entityId]
      );

      if (!entity.rowCount) {
        await client.query('ROLLBACK');
        return res.status(404).json({ message: 'Institución no encontrada.' });
      }
    }

    const updated = await client.query(
      `UPDATE usuarios
       SET rol = $1::rol_usuario,
           entidad_id = $2,
           entidad_nombre = (
             SELECT nombre FROM entidades WHERE id = $2
           ),
           actualizado_en = NOW()
       WHERE id = $3
       RETURNING id, nombre_completo, correo, rol, estado, entidad_id, entidad_nombre`,
      [rol, entityId, userId]
    );

    await client.query('COMMIT');
    res.json({ message: 'Rol actualizado.', usuario: updated.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});
