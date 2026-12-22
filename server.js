const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

app.use(cors({
  origin: "https://pjhwbzp95b-coder.github.io"
}));

app.use(express.json());

const ai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message) {
      return res.status(400).json({ error: "اكتب رسالتك أولاً" });
    }

    const response = await ai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      instructions: "أنت شاجبتي، مساعد عربي ذكي. تحدث باللهجة السعودية، وافهم المستخدم وساعده في البرمجة والتعلم والأسئلة.",
      input: message
    });

    res.json({ reply: response.output_text });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "حدث خطأ في المساعد" });
  }
});

app.listen(process.env.PORT || 3000);
