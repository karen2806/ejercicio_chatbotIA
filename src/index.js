require('dotenv').config();
const express = require('express');

const ChatRoutes = require('./routes/chat.routes');

const app = express();
const port = process.env.PORT || 3000; // Usar PORT desde .env si está

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Chatbot con Gemini y herramientas IA 🚀');
});

app.use('/mensajes', ChatRoutes);

app.listen(port, () => {
  console.log(`Servidor corriendo con Gemini en http://localhost:${port}`);
});