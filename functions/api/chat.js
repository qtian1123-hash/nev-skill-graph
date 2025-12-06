export async function onRequestPost(context) {
  try {
    // 1. 从前端请求中获取数据
    const { messages, prompt, context: systemContext } = await context.request.json();
    
    // 2. 构造发送给 Google 的消息内容
    let contents = [];
    
    // ✅ 修复点：先统一添加系统提示词 (无论是对话还是单次指令)
    // 这里的策略是把 System Context 伪装成第一轮对话，确保 Gemini 遵循设定
    if (systemContext) {
      contents.push({ 
        role: 'user', 
        parts: [{ text: `System Instruction: ${systemContext}\n(Please act accordingly)` }] 
      });
      contents.push({ 
        role: 'model', 
        parts: [{ text: "Understood. I will follow these instructions." }] 
      });
    }

    // 3. 拼接用户消息
    if (messages && Array.isArray(messages)) {
      // 聊天模式：拼接历史记录
      const history = messages.map(msg => ({
        role: msg.role === 'ai' ? 'model' : 'user',
        parts: [{ text: msg.content || msg.text }]
      }));
      contents = contents.concat(history);
    } 
    else if (prompt) {
      // 单次指令模式：直接添加 prompt
      contents.push({ role: 'user', parts: [{ text: prompt }] });
    }

    // 4. 从环境变量获取 API Key (记得在 Cloudflare 后台配置 GOOGLE_API_KEY)
    const apiKey = context.env.GOOGLE_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Server Error: API Key missing in Cloudflare settings" }), { status: 500 });
    }

    // 5. 调用 Google Gemini API
    const model = "gemini-1.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents })
    });

    const data = await response.json();

    // 6. 处理返回数据
    if (data.candidates && data.candidates[0].content) {
      const reply = data.candidates[0].content.parts[0].text;
      return new Response(JSON.stringify({ reply }), {
        headers: { "Content-Type": "application/json" }
      });
    } else {
      // 打印详细错误日志，方便调试
      console.error("Gemini API Error:", JSON.stringify(data));
      return new Response(JSON.stringify({ error: data.error?.message || "Google API returned an error" }), { status: 400 });
    }

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
}