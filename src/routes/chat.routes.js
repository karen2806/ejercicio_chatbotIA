const express = require('express');
const crypto = require('crypto'); // para generar IDs
const router = express.Router();

const ChatbotService = require('../services/Chatbot.Service');
const TranslateService = require('../services/Translate.Service');
const ExplainCodeService = require('../services/ExplainCode.Service');

const chatbot = new ChatbotService(process.env.GEMINI_API_KEY);
const translator = new TranslateService(process.env.GEMINI_API_KEY);
const explainCode = new ExplainCodeService(process.env.GEMINI_API_KEY);

// Función para detectar si el mensaje contiene código
function isCodeMessage(mensaje) {
  const codePattern = /(```[\s\S]*```)|(\bfunction\b|\bclass\b|\bif\b|\bfor\b|\bwhile\b|\bdef\b|\bimport\b|\b#include\b)/i;
  return codePattern.test(mensaje);
}

router.post('/', (req, res) => {
  const mensaje = "function sumar(a, b) { return a + b; }"
  const idioma = req.body;
  const createMensaje = chatbot.create(mensaje, idioma);

  try {
    let nuevo;

    // Detectar si es código y explicarlo
    if (isCodeMessage(mensaje)) {
      const explicacion = explainCode.run(mensaje);

      nuevo = {
        id: crypto.randomUUID(),
        mensaje,
        respuesta: explicacion,
        fecha: new Date().toISOString(),
      };

      chatbot.mensajes.push(nuevo); // Guardamos también en historial
    } 
    // Si es texto normal chat normal
    else {
      nuevo =  chatbot.create(mensaje);
    }

    // Si el usuario pidió traducción traducir mensaje y respuesta
    if (idioma) {
      const mensajeTraducido = translator.run(mensaje, idioma);
      const respuestaTraducida =  translator.run(nuevo.respuesta, idioma);

      nuevo.traducciones = {
        idioma,
        mensajeTraducido,
        respuestaTraducida
      };
    }

    res.status(201).json(nuevo);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Obtener historial completo
router.get('/', (req, res) => res.json(chatbot.getAll()));

// Obtener mensaje por ID
router.get('/:id', (req, res) => {
  const mensaje = chatbot.getById(req.params.id);
  if (!mensaje) return res.status(404).json({ error: 'Mensaje no encontrado' });
  res.json(mensaje);
});

// Actualizar mensaje
router.put('/:id', (req, res) => {
  const actualizado = chatbot.update(req.params.id, req.body.mensaje, req.body.respuesta);
  if (!actualizado) return res.status(404).json({ error: 'Mensaje no encontrado' });
  res.json(actualizado);
});

// Eliminar mensaje
router.delete('/:id', (req, res) => {
  const eliminado = chatbot.delete(req.params.id);
  if (!eliminado) return res.status(404).json({ error: 'Mensaje no encontrado' });
  res.json({ eliminado });
});

module.exports = router;

