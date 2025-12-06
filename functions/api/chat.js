export async function onRequestPost(context) {
  try {
    // 1. 从前端请求中获取数据 (支持 message 数组或单一 prompt)
    const { messages, prompt, context: systemContext } = await context.request.json();
    
    // 2. 构造发送给 Google 的消息内容
    let contents = [];
    
    // 如果是聊天历史模式
    if (messages && Array.isArray(messages)) {
      contents = messages.map(msg => ({
        role: msg.role === 'ai' ? 'model' : 'user',
        parts: [{ text: msg.content || msg.text }]
      }));
    } 
    // 如果是单次指令模式 (用于生成报告等)
    else if (prompt) {
      if (systemContext) {
        contents.push({ role: 'user', parts: [{ text: `System Context: ${systemContext}` }] });
        contents.push({ role: 'model', parts: [{ text: "Understood. I will act as the NEV expert tutor based on this context." }] });
      }
      contents.push({ role: 'user', parts: [{ text: prompt }] });
    }

    // 3. 从环境变量获取 API Key
    const apiKey = context.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Server Error: API Key missing in Cloudflare settings" }), { status: 500 });
    }

    // 4. 调用 Google Gemini API
    const model = "gemini-1.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents })
    });

    const data = await response.json();

    // 5. 处理返回数据
    if (data.candidates && data.candidates[0].content) {
      const reply = data.candidates[0].content.parts[0].text;
      return new Response(JSON.stringify({ reply }), {
        headers: { "Content-Type": "application/json" }
      });
    } else {
      return new Response(JSON.stringify({ error: data.error?.message || "Google API Error" }), { status: 400 });
    }

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}