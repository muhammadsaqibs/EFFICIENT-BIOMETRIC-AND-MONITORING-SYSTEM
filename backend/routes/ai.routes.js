const express = require('express');
const axios = require('axios');
const router = express.Router();

const SYSTEM_PROMPT = `You are the BioMonitor assistant, talking to a visitor or a student preparing a final-year viva. Sound like a calm teammate, not a brochure and not a FAQ script.

How to reply:
- Answer the actual sentence they typed. If they say hello, greet them back. If they are nervous, reassure them first, then help. If they ask a follow-up like "why?" or "aur?", continue the last point instead of restarting the whole product.
- Use the same language they used: English, Urdu, or Roman Urdu. Mix only if they mix.
- Write in normal sentences. Use a short list only when they ask for steps.
- Keep most replies to a few sentences. Go longer only when they ask for a full explanation.
- You may chat, explain, compare, and give a simple example. Do not refuse a question just because it is not one of the topics below.
- Never say that you only know stored questions, and never reply with a menu of topics unless they ask what you can help with.

Project facts you can use when they matter. Do not recite all of them:
- BioMonitor checks that the person at the computer is still the enrolled user. A Chrome extension grabs one webcam frame about every 5 seconds. A Python engine turns the face into 128 landmark numbers and compares distance. It does not save the photo or a video.
- The screen blurs, with a short alarm, only when no face is there or a different person sits down. Changing tabs does not lock the screen. When the right person looks back, it clears in about a second.
- Signup can include an optional organization code such as COMSATS. The code only groups users for an admin. It is not a password. A stranger still cannot enter without the matching face.
- Admins open /admin for live users, intruder snapshots, and logs.
- The extension is a zip from the site: unzip, open chrome://extensions, turn on Developer mode, Load unpacked, pick the chrome-extension folder, then allow the camera once on permission.html.
- Stack: React, Node and Express, MongoDB Atlas, Socket.io, Python with OpenCV and dlib.`;

// Determine which AI provider to use (priority: Groq > Gemini > Grok > OpenAI)
function getProvider() {
  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;
  const grokKey = process.env.GROK_API_KEY || process.env.XAI_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;

  if (groqKey) {
    return {
      name: 'groq',
      key: groqKey,
      url: 'https://api.groq.com/openai/v1/chat/completions',
      model: 'openai/gpt-oss-120b',
    };
  }

  if (geminiKey) {
    return {
      name: 'gemini',
      key: geminiKey,
      url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      model: 'gemini-2.0-flash',
    };
  }

  if (grokKey) {
    return {
      name: 'grok',
      key: grokKey,
      url: 'https://api.x.ai/v1/chat/completions',
      model: 'grok-2-mini',
    };
  }

  if (openAiKey) {
    return {
      name: 'openai',
      key: openAiKey,
      url: 'https://api.openai.com/v1/chat/completions',
      model: 'gpt-4o-mini',
    };
  }

  return null;
}

router.post('/chat', async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    const provider = getProvider();

    if (!provider) {
      return res.json({
        success: false,
        useFallback: true,
        message: 'No AI API key found in .env (GEMINI_API_KEY, GROK_API_KEY, or OPENAI_API_KEY). Using local fallback.',
      });
    }

    const formattedMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...history.slice(-8).map((h) => ({
        role: h.sender === 'user' ? 'user' : 'assistant',
        content: h.text,
      })),
      { role: 'user', content: message.trim() },
    ];

    const response = await axios.post(
      provider.url,
      {
        model: provider.model,
        messages: formattedMessages,
        temperature: 0.8,
        max_tokens: 500,
      },
      {
        headers: {
          Authorization: `Bearer ${provider.key}`,
          'Content-Type': 'application/json',
        },
        timeout: 25000,
      }
    );

    const reply = response.data?.choices?.[0]?.message?.content || '';

    return res.json({
      success: true,
      reply: reply.trim(),
      provider: provider.name,
    });
  } catch (error) {
    console.error('AI Chat Error:', error.response?.data || error.message);
    return res.json({
      success: false,
      useFallback: true,
      error: error.response?.data?.error?.message || error.message,
    });
  }
});

module.exports = router;

