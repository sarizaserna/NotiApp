
import express from 'express';
import pool from '../config/db.js';

import {
  verificarToken,
  permitirRoles
} from '../middleware/authMiddleware.js';

import {
  createEntityApplication,
  getEntityApplications,
  approveEntityApplication,
  rejectEntityApplication,
  getUsers,
  updateUserStatus,
  updateUserRole
} from '../controllers/adminController.js';

const router = express.Router();

// Verificación pública: no requiere iniciar sesión.
router.post('/solicitudes-entidad', createEntityApplication);

// Comprueba el token y el rol.
router.use(verificarToken, permitirRoles('administrador'));

// Comprueba que el administrador siga activo en la base de datos.
const verificarAdministradorActivo = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT rol::text AS rol, estado::text AS estado
       FROM usuarios
       WHERE id = $1`,
      [req.user.id]
    );

    if (
      !result.rowCount ||
      result.rows[0].rol !== 'administrador' ||
      result.rows[0].estado !== 'activo'
    ) {
      return res.status(403).json({
        message: 'No tienes permisos activos para administrar el sistema.'
      });
    }

    next();
  } catch (error) {
    console.error('Error verificando administrador:', error);
    res.status(500).json({
      message: 'No se pudo verificar el acceso administrativo.'
    });
  }
};

router.use(verificarAdministradorActivo);

// Solicitudes institucionales.
router.get('/solicitudes-entidad', getEntityApplications);
router.patch('/solicitudes-entidad/:id/aprobar', approveEntityApplication);
router.patch('/solicitudes-entidad/:id/rechazar', rejectEntityApplication);

// Usuarios.
router.get('/usuarios', getUsers);
router.patch('/usuarios/:id/estado', updateUserStatus);
router.patch('/usuarios/:id/rol', updateUserRole);

export default router;
