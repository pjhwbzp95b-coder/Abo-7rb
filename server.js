const express = require('express');
const OpenAI = require('openai');
const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(express.static('public'));

app.post('/api/chat', async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'أضف OPENAI_API_KEY في Environment Variables.' });
    }
    const message = String(req.body.message || '').trim();
    if (!message) return res.status(400).json({ error: 'اكتب رسالة أولاً.' });
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      instructions: 'أنت ABO 7RB AI، مساعد عربي واضح وودود. أجب بدقة وباختصار مناسب. ساعد في التعلم والبرمجة والاستخدامات المشروعة، ولا تساعد على اختراق الحسابات أو إيذاء الآخرين أو تعطيل الخدمات.',
      input: message
    });
    res.json({ reply: response.output_text || 'ما قدرت أطلع رد.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'صار خطأ في الاتصال بالذكاء الاصطناعي. تحقق من مفتاح API وإعدادات الخدمة.' });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`ABO 7RB AI running on ${port}`));
