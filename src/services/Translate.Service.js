const { GoogleGenerativeAI } = require("@google/generative-ai");

class TranslateService {
  constructor(apiKey) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  }

  async run(texto, idioma) {
    if (!texto || !idioma) throw new Error("Texto e idioma son requeridos");
    const prompt = `Traduce el siguiente texto al idioma ${idioma}:\n\n${texto}`;
    const result = await this.model.generateContent(prompt);
    return result.response.text();
  }
}

module.exports = TranslateService;
