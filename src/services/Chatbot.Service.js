const crypto = require("crypto");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

class ChatbotService {
  constructor(apiKey) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.chatModel = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    this.mensajes = [];
    this.idioma = null;
  }

  // Obtener todos los mensajes
  getAll() {
    return this.mensajes;
  }

  // Obtener un mensaje por ID
  getById(id) {
    const index = this.mensajes.findIndex(m => m.id === id);
    return index === -1 ? null : this.mensajes[index];
  }

  // Crear un nuevo mensaje con respuesta de Gemini
  create(mensaje, idioma) {
    const createMensaje = { mensaje, idioma };
    if (!mensaje) {
      throw new Error("Mensaje es requerido");
    }

    try {
      const result =  this.chatModel.generateContent(mensaje);
      const respuesta = result.response.text();

      const nuevoMensaje = {
        id: crypto.randomUUID(),
        mensaje,
        respuesta,
        fecha: new Date().toISOString(),
      };

      this.mensajes.push(nuevoMensaje);
      return nuevoMensaje;
    } catch (error) {
      console.error("Error en Gemini:", error.message);
      throw new Error("Error al obtener respuesta de la IA.");
    }
  }

  // Actualizar un mensaje
  update(id, nuevoMensaje, nuevaRespuesta) {
    const index = this.mensajes.findIndex(m => m.id === id);
    if (index === -1) return null;

    if (nuevoMensaje) this.mensajes[index].mensaje = nuevoMensaje;
    if (nuevaRespuesta) this.mensajes[index].respuesta = nuevaRespuesta;

    return this.mensajes[index];
  }

  // Eliminar mensaje
  delete(id) {
    const index = this.mensajes.findIndex(m => m.id === id);
    if (index === -1) return null;

    const eliminado = this.mensajes[index];
    this.mensajes.splice(index, 1);
    return eliminado;
  }
  
}

module.exports = ChatbotService;
