const { GoogleGenerativeAI } = require("@google/generative-ai");

class ExplainCodeService {
  constructor(apiKey) {
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  }

  async run(codigo) {
    if (!codigo) throw new Error("Código es requerido");
    const prompt = `Explica detalladamente qué hace el siguiente código:\n\n${codigo}`;
    const result = await this.model.generateContent(prompt);
    return result.response.text();
  }
}

module.exports = ExplainCodeService;
