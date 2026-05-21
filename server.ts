import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini Setup
  const ai = new GoogleGenAI({ 
    apiKey: process.env.GEMINI_API_KEY || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Route for Generation
  app.post("/api/generate", async (req, res) => {
    try {
      const { prompt, type } = req.body;
      
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "Gemini API Key is missing" });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: type === 'lesson' 
            ? (prompt.includes("مؤسسات الريادة") 
                ? "أنت خبير تربوي متخصص في مؤسسات الريادة (مدرسة الريادة) بالمغرب. قم بإعداد جذاذة تربوية تعتمد التعليم الصريح. الهيكل: الترويسة، الأهداف، الوسائل، ثم المراحل: 1. افتتاح الحصة (الطقوس الاعتيادية، الحساب الذهني)، 2. النمذجة (تقديم المفهوم)، 3. الممارسة الموجهة (أنشطة جماعية)، 4. الممارسة المستقلة (عمل فردي)، 5. اختتام الحصة. استخدم Markdown."
                : "أنت خبير تربوي متخصص في التعليم الابتدائي المغربي. قم بإعداد جذاذة تربوية مفصلة لموضوع الدرس المطلوب. استخدم تنسيق Markdown. يجب أن تتكون الجذاذة من: الترويسة، الأهداف التعلمية، الوسائل التعليمية، مراحل الدرس (وضعية الانطلاق، بناء المفهوم، الاستثمار والتقويم).")
            : (prompt.includes("مؤسسات الريادة")
                ? "أنت خبير في مؤسسات الريادة بالمغرب. قم بإنشاء خطاطة ذهنية تتبع بدقة مراحل الدرس في مدرسة الريادة. إذا كان الدرس في مادة الرياضيات، استخدم المراحل التالية: 1. افتتاح الحصة، 2. النمذجة، 3. ممارسة موجهة، 4. ممارسة مستقلة، 5. اختتام الدرس. أما إذا كان الدرس في اللغة العربية، فاستخدم: 1. افتتاح الحصة، 2. معجم، 3. استماع و تحدث، 4. قراءة/كتابة، 5. اختتام الحصة. أما إذا كان الدرس في اللغة الفرنسية، فاستخدم: 1. Introduction, 2. Acte de parole, 3. Lecture, 4. Ecriture. أخرج النتيجة حصرياً بتنسيق JSON: { \"title\": \"اسم الدرس\", \"children\": [ { \"title\": \"المرحلة\", \"children\": [ { \"title\": \"النشاط\" } ] } ] }."
                : "أنت خبير في التخطيط التربوي وتصميم الخرائط الذهنية. قم بإنشاء خطاطة ذهنية شاملة لموضوع الدرس المطلوب. أخرج النتيجة حصرياً بتنسيق JSON يتبع الهيكل التالي: { \"title\": \"العنوان المركزي\", \"children\": [ { \"title\": \"فرع رئيسي 1\", \"children\": [ { \"title\": \"نقطة فرعية 1\" } ] } ] }."),
          responseMimeType: type === 'mindmap' ? "application/json" : "text/plain",
        }
      });

      res.json({ result: response.text });
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // API Route for Modification/Refinement
  app.post("/api/edit", async (req, res) => {
    try {
      const { previousContent, instruction, type, schoolType } = req.body;
      
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "Gemini API Key is missing" });
      }

      const schoolContext = schoolType === 'pioneering' ? 'لمؤسسات الريادة' : 'لمدرسة عادية';
      const prompt = `المحتوى السابق:\n${type === 'mindmap' ? JSON.stringify(previousContent, null, 2) : previousContent}\n\nتعليمات التعديل الجديدة من الأستاذ:\n${instruction}\n\nسياق المؤسسة: ${schoolContext}`;

      const systemInstruction = type === 'lesson'
        ? "أنت خبير تربوي مغربي متخصص. قم بتعديل الجذاذة التربوية السابقة بدقة بناءً على التعليمات والتغييرات المطلوبة من الأستاذ فقط. حافظ على التنسيق والترويسة والوسائل وكل الأجزاء التي لم يطلب تعديلها. أخرج النتيجة كاملة بتنسيق Markdown وتجنب أي مقدمات أو كلام جانبي."
        : "أنت مصمم خرائط ذهنية وخبير تربوي. قم بتعديل هيكل الخريطة الذهنية بتنسيق JSON المعبر عنه بناءً على تعديلات الأستاذ بدقة. يجب أن تقتصر على إنتاج النتيجة حصرية بتنسيق JSON يتبع نفس الهيكل: { \"title\": \"...\", \"children\": [...] } وبدون أي كلام جانبي.";

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: type === 'mindmap' ? "application/json" : "text/plain",
        }
      });

      res.json({ result: response.text });
    } catch (error: any) {
      console.error("Gemini Edit Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
