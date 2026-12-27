const bcrypt = require('bcryptjs');
const Usuario = require('../models/Usuario');

class AuthController {
  static async login(req, res) {
    try {
      const { email, contraseña } = req.body;

      if (!email || !contraseña) {
        return res.status(400).json({ error: 'Email y contraseña son requeridos' });
      }

      const usuario = await Usuario.obtenerPorEmail(email);
      if (!usuario) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      const esValido = await bcrypt.compare(contraseña, usuario.contraseña_hash);
      if (!esValido) {
        return res.status(401).json({ error: 'Credenciales inválidas' });
      }

      const { contraseña_hash, ...usuarioSeguro } = usuario;
      res.json({ mensaje: 'Login exitoso', usuario: usuarioSeguro });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async register(req, res) {
    try {
      const { nombre, email, contraseña } = req.body;

      if (!nombre || !email || !contraseña) {
        return res.status(400).json({ error: 'Nombre, email y contraseña son requeridos' });
      }

      const existente = await Usuario.obtenerPorEmail(email);
      if (existente) {
        return res.status(409).json({ error: 'El email ya está registrado' });
      }

      const contraseña_hash = await bcrypt.hash(contraseña, 10);
      const resultado = await Usuario.crear({ nombre, email, contraseña_hash });

      res.status(201).json({
        mensaje: 'Usuario registrado exitosamente',
        id_usuario: resultado.insertId,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = AuthController;
