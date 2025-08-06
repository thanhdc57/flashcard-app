export default async function handler(req, res) {
  const learned = req.body.learned || [];
  const category = req.body.category || "all";
  const level = req.body.level || "easy";
  const prompt = `
Hãy tạo một mảng JSON gồm 5 object, mỗi object là một từ vựng tiếng Anh đơn giản, thuộc chủ đề **"${category}"** và cấp độ **"${level}"**, đảm bảo KHÔNG nằm trong danh sách sau:
${learned.join(", ")}

Mỗi object phải có đúng 7 trường:
1. "word": từ tiếng Anh.
2. "pronounce": cách phát âm theo ký hiệu IPA (ví dụ: /ˈæp.əl/).
3. "type": loại từ (ví dụ: noun, verb, adjective, v.v.).
4. "definition": nghĩa tiếng Việt.
5. "example": một câu ví dụ ngắn bằng tiếng Anh sử dụng từ đó.
6. "category": chủ đề (ví dụ: animal, weather, activity, time, all...).
7. "level": độ khó (ví dụ: easy, medium, hard).

Ví dụ định dạng kết quả:
[
  {
    "word": "apple",
    "pronounce": "/ˈæp.əl/",
    "type": "noun",
    "definition": "quả táo",
    "example": "I eat an apple every morning.",
    "category": "food",
    "level": "easy"
  },
  …
]

**Lưu ý**:
- Chỉ trả về đúng **mảng JSON** như mẫu, không thêm bất cứ văn bản, tiêu đề hay chú thích nào khác.
- Không escape thêm ký tự, không đưa ra bình luận hay gạch đầu dòng ngoài JSON.
`;

  const aiRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "moonshotai/kimi-k2-instruct",
      messages: [
        {
          role: "system",
          content: "Bạn là một trợ lý tạo từ mới trong một ứng dụng học tiếng anh cho người Việt Nam.",
        },
        { role: "user", content: prompt }
      ],
      temperature: 0.6,
      max_completion_tokens: 4096,
    }),
  });

  const aiData = await aiRes.json();

  try {
    const raw = aiData.choices?.[0]?.message?.content || "";

    const startIdx = raw.indexOf("[");
    const endIdx = raw.lastIndexOf("]");
    if (startIdx === -1 || endIdx === -1) throw new Error("Không tìm thấy mảng JSON trong phản hồi.");

    const jsonString = raw.slice(startIdx, endIdx + 1);
    const words = JSON.parse(jsonString);
    res.status(200).json({ words });
  } catch (e) {
    res.status(500).json({ error: `Lỗi khi lấy từ vựng từ AI: ${e}` });
  }
}
