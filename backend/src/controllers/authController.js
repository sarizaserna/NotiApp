// backend/src/controllers/authController.js
import pool from '../config/db.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';

const obtenerSecreto = () => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET no está configurado.');
  }

  return secret;
};

const generarToken = (usuario) => {
  return jwt.sign(
    {
      id: usuario.id,
      rol: usuario.rol
    },
    obtenerSecreto(),
    { expiresIn: '8h' }
  );
};

const formatearUsuario = (usuario) => ({
  id: usuario.id,
  nombre: usuario.nombre_completo,
  email: usuario.correo,
  rol: usuario.rol,
  entidadId: usuario.entidad_id ?? null
});

export const registerUser = async (req, res) => {
  try {
    const nombre = String(
      req.body.nombre_completo ?? req.body.nombre ?? ''
    ).trim();

    const correo = String(
      req.body.correo ?? req.body.email ?? ''
    ).trim().toLowerCase();

    const password = req.body.password;

    if (!nombre || !correo || typeof password !== 'string') {
      return res.status(400).json({
        message: 'Nombre, correo y contraseña son obligatorios.'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'La contraseña debe tener al menos 8 caracteres.'
      });
    }

    if (nombre.length > 150 || correo.length > 254) {
      return res.status(400).json({
        message: 'El nombre o el correo exceden la longitud permitida.'
      });
    }

    const existente = await pool.query(
      'SELECT id FROM usuarios WHERE LOWER(correo) = $1 LIMIT 1',
      [correo]
    );

    if (existente.rowCount > 0) {
      return res.status(409).json({
        message: 'Ya existe una cuenta registrada con ese correo.'
      });
    }

    const hash = await bcrypt.hash(password, 12);

    // El rol siempre se asigna en el servidor.
    const resultado = await pool.query(
      `INSERT INTO usuarios
        (nombre_completo, correo, contrasena_hash, rol, estado)
       VALUES ($1, $2, $3, 'ciudadano', 'activo')
       RETURNING id, nombre_completo, correo, rol, entidad_id`,
      [nombre, correo, hash]
    );

    const usuario = resultado.rows[0];
    const token = generarToken(usuario);

    return res.status(201).json({
      message: 'Cuenta creada correctamente.',
      token,
      user: formatearUsuario(usuario)
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        message: 'Ya existe una cuenta registrada con ese correo.'
      });
    }

    console.error('Error en registro:', error.message);

    return res.status(500).json({
      message: 'No fue posible crear la cuenta.'
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const correo = String(
      req.body.correo ?? req.body.email ?? ''
    ).trim().toLowerCase();

    const password = req.body.password;

    if (!correo || typeof password !== 'string' || !password) {
      return res.status(400).json({
        message: 'Debes ingresar tu correo y contraseña.'
      });
    }

    const resultado = await pool.query(
      `SELECT
         id,
         nombre_completo,
         correo,
         contrasena_hash,
         rol,
         entidad_id,
         estado
       FROM usuarios
       WHERE LOWER(correo) = $1
       LIMIT 1`,
      [correo]
    );

    if (resultado.rowCount === 0) {
      return res.status(401).json({
        message: 'Correo o contraseña incorrectos.'
      });
    }

    const usuario = resultado.rows[0];

    if (usuario.estado !== 'activo') {
      return res.status(403).json({
        message: 'Esta cuenta no está activa. Contacta al equipo de soporte.'
      });
    }

    if (!usuario.contrasena_hash) {
      return res.status(401).json({
        message: 'La cuenta no tiene una contraseña válida. Contacta al soporte.'
      });
    }

    const passwordValida = await bcrypt.compare(
      password,
      usuario.contrasena_hash
    );

    if (!passwordValida) {
      return res.status(401).json({
        message: 'Correo o contraseña incorrectos.'
      });
    }

    const token = generarToken(usuario);

    return res.status(200).json({
      message: 'Inicio de sesión correcto.',
      token,
      user: formatearUsuario(usuario)
    });
  } catch (error) {
    console.error('Error en inicio de sesión:', error.message);

    return res.status(500).json({
      message: 'No fue posible iniciar sesión.'
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const resultado = await pool.query(
      `SELECT id, nombre_completo, correo, rol, entidad_id, estado
       FROM usuarios
       WHERE id = $1
       LIMIT 1`,
      [req.user.id]
    );

    if (resultado.rowCount === 0) {
      return res.status(404).json({
        message: 'No se encontró el usuario.'
      });
    }

    const usuario = resultado.rows[0];

    if (usuario.estado !== 'activo') {
      return res.status(403).json({
        message: 'La cuenta no está activa.'
      });
    }

    return res.json({ user: formatearUsuario(usuario) });
  } catch (error) {
    console.error('Error consultando perfil:', error.message);

    return res.status(500).json({
      message: 'No fue posible consultar el perfil.'
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const correo = String(req.body.correo ?? req.body.email ?? '').trim().toLowerCase();

    if (!correo) {
      return res.status(400).json({ message: 'Debes ingresar tu correo electrónico.' });
    }

    const resultado = await pool.query(
      'SELECT id, nombre_completo, correo FROM usuarios WHERE LOWER(correo) = $1 AND estado = $2 LIMIT 1',
      [correo, 'activo']
    );

    if (resultado.rowCount === 0) {
      return res.status(200).json({
        message: 'Si el correo está registrado, recibirás un código de recuperación.'
      });
    }

    const usuario = resultado.rows[0];
    const codigo = Math.floor(100000 + Math.random() * 900000).toString();
    const expiraEn = new Date(Date.now() + 15 * 60 * 1000);

    await pool.query(
      'UPDATE tokens_recuperacion SET usado_en = now() WHERE usuario_id = $1 AND usado_en IS NULL',
      [usuario.id]
    );

    await pool.query(
      'INSERT INTO tokens_recuperacion (usuario_id, token, expira_en) VALUES ($1, $2, $3)',
      [usuario.id, codigo, expiraEn]
    );

    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });

      await transporter.sendMail({
        from: `"NotiApp Bogotá" <${process.env.EMAIL_USER}>`,
        to: usuario.correo,
        subject: 'Código de recuperación de contraseña - NotiApp',
        html: `
          <h3>Hola, ${usuario.nombre_completo}</h3>
          <p>Tu código para restablecer la contraseña es:</p>
          <h2 style="color: #0265d2; letter-spacing: 4px;">${codigo}</h2>
          <p>Este código expira en 15 minutos.</p>
        `
      });
    } else {
      console.log(`\n🔑 [MODO PRUEBA] Código de recuperación para ${usuario.correo}: ${codigo}\n`);
    }

    return res.status(200).json({
      message: 'Si el correo está registrado, recibirás un código de recuperación.'
    });
  } catch (error) {
    console.error('Error en forgotPassword:', error.message);
    return res.status(500).json({ message: 'No fue posible procesar la solicitud.' });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const correo = String(req.body.correo ?? req.body.email ?? '').trim().toLowerCase();
    const codigo = String(req.body.codigo ?? req.body.token ?? '').trim();
    const newPassword = req.body.newPassword ?? req.body.password;

    if (!correo || !codigo || typeof newPassword !== 'string') {
      return res.status(400).json({ message: 'Todos los campos son obligatorios.' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'La nueva contraseña debe tener al menos 8 caracteres.' });
    }

    const resultado = await pool.query(
      `SELECT t.id AS token_id, t.usuario_id
       FROM tokens_recuperacion t
       INNER JOIN usuarios u ON u.id = t.usuario_id
       WHERE LOWER(u.correo) = $1
         AND t.token = $2
         AND t.usado_en IS NULL
         AND t.expira_en > now()
       ORDER BY t.creado_en DESC
       LIMIT 1`,
      [correo, codigo]
    );

    if (resultado.rowCount === 0) {
      return res.status(400).json({ message: 'El código es inválido o ya expiró.' });
    }

    const { token_id, usuario_id } = resultado.rows[0];
    const hash = await bcrypt.hash(newPassword, 12);

    await pool.query(
      'UPDATE usuarios SET contrasena_hash = $1 WHERE id = $2',
      [hash, usuario_id]
    );

    await pool.query(
      'UPDATE tokens_recuperacion SET usado_en = now() WHERE id = $1',
      [token_id]
    );

    return res.status(200).json({ message: 'Contraseña actualizada correctamente.' });
  } catch (error) {
    console.error('Error en resetPassword:', error.message);
    return res.status(500).json({ message: 'No fue posible restablecer la contraseña.' });
  }
};