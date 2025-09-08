const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const users = require('../models/User'); // Base de datos simulada

const logoutTokens = new Set(); // Para invalidar tokens al cerrar sesión

// Caso de prueba 1: Registro de usuario
exports.register = async (req, res) => {
  const { username, password, email } = req.body;

  if (users.find(u => u.username === username)) {
    return res.status(400).json({ message: 'El usuario ya existe.' });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = {
    id: users.length + 1,
    username,
    password: hashedPassword,
    email,
  };
  users.push(newUser);

  res.status(201).json({ message: 'Usuario registrado exitosamente', user: newUser });
};

// Caso de prueba 2: Inicio de sesión
exports.login = async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(400).json({ message: 'Credenciales inválidas.' });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(400).json({ message: 'Credenciales inválidas.' });
  }

  const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '1h' });

  res.status(200).json({ message: 'Inicio de sesión exitoso', token });
};

// Caso de prueba 3: Recurso protegido
exports.protectedResource = (req, res) => {
  // Simular la verificación de token para logout
  const token = req.headers.authorization.split(' ')[1];
  if (logoutTokens.has(token)) {
    return res.status(401).json({ message: 'Token invalidado. Por favor, inicie sesión de nuevo.' });
  }
  
  res.status(200).json({ message: 'Acceso concedido a un recurso protegido.', data: `Bienvenido, ${req.user.username}` });
};

// Caso de prueba 4: Cierre de sesión
exports.logout = (req, res) => {
  const token = req.headers.authorization.split(' ')[1];
  // En un sistema real, no es necesario invalidar tokens JWT directamente,
  // ya que su validez depende de la fecha de expiración. Sin embargo,
  // para cumplir con la prueba, simularemos la invalidación en memoria.
  logoutTokens.add(token);
  res.status(200).json({ message: 'Cierre de sesión exitoso.' });
};