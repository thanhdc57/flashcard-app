// pages/api/exam.ts


async function fetchWithRetry(url, options, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            const res = await fetch(url, options);
            if (!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);
            return await res.json(); // nếu thành công thì return luôn
        } catch (err) {
            console.warn(`Lỗi khi gọi API (attempt ${attempt}):`, err.message);
            if (attempt === maxRetries) throw err;
            await new Promise(r => setTimeout(r, 500 * attempt)); // delay tăng dần
        }
    }
}

async function fetchImageForWord(word) {
    const res = await fetch(`https://api.pexels.com/v1/search?query=${encodeURIComponent(word)}&per_page=1`, {
        headers: {
            Authorization: process.env.PEXELS_API_KEY, // hoặc dùng trực tiếp: 'Bearer YOUR_API_KEY'
        },
    });

    if (!res.ok) throw new Error(`Lỗi khi gọi Pexels API: ${res.statusText}`);
    const data = await res.json();

    if (data.photos && data.photos.length > 0) {
        return data.photos[0].src.medium; // Có thể dùng: original, large, medium, small,...
    } else {
        return null; // Không tìm thấy ảnh phù hợp
    }
}

async function attachImagesToExamWords(examWords) {
    const wordsWithImages = [];

    for (const wordObj of examWords) {
        try {
            const imageUrl = await fetchImageForWord(wordObj.word);
            wordsWithImages.push({
                ...wordObj,
                image: imageUrl || '', // hoặc gán ảnh mặc định nếu không có
            });
        } catch (error) {
            console.error(`Lỗi khi tải ảnh cho từ '${wordObj.word}':`, error);
            wordsWithImages.push({
                ...wordObj,
                image: '', // fallback nếu lỗi
            });
        }
    }

    return wordsWithImages;
}

export default async function handler(req, res) {
    const wordList = req.body.wordList || [];

    const prompt = `
Cho trước danh sách từ vựng (wordList) với cấu trúc:
${JSON.stringify(wordList, null, 2)}

Hãy tạo một mảng JSON gồm các object, mỗi object là một câu hỏi trắc nghiệm cho từ tương ứng, với các trường:
- "word": từ tiếng Anh.
- "example": một câu ví dụ bằng tiếng Anh có chứa từ đó.
- "definition": nghĩa tiếng Việt đúng của từ.
- "options": mảng gồm 4 đáp án tiếng Việt (1 đúng, 3 sai) được xáo trộn ngẫu nhiên. Các đáp án sai phải:
   1. Cùng từ loại (danh từ, động từ...) với đáp án đúng.
   2. Có nghĩa gần giống, dễ gây nhầm lẫn về ngữ cảnh với từ đúng.
   3. Không được là từ vô nghĩa hoặc không liên quan đến từ đúng.
- "correctAnswer": giá trị bằng đúng trường "definition".
- "explanation": giải thích chi tiết tại sao đáp án đúng là chính xác hơn các đáp án sai (bằng tiếng Việt). Cụ thể:
   1. Nêu rõ bản dịch tiếng Anh–Việt của đáp án đúng (ví dụ: “'happy' nghĩa là 'vui vẻ'”).  
   2. Giải thích nghĩa tiếng Việt của từng phương án sai.  

**Lưu ý**:
- Chỉ trả về **mảng JSON** hoàn chỉnh.  
- Không thêm bất cứ lời chú thích, tiêu đề hay văn bản nào ngoài JSON.
ví dụ:
[
  {
    "word": "happy",
    "example": "She felt happy when she received the gift.",
    "definition": "vui vẻ",
    "options": ["vui vẻ", "buồn bã", "lo lắng", "mệt mỏi"],
    "correctAnswer": "vui vẻ",
    "explanation": "Đáp án đúng là 'vui vẻ' vì 'happy' có nghĩa là cảm thấy vui sướng, hài lòng. 'buồn bã': nghĩa là 'sad' – trái nghĩa với 'happy'. 'lo lắng': nghĩa là 'worried' – thể hiện sự căng thẳng. 'mệt mỏi': nghĩa là 'tired' – nói về trạng thái kiệt sức."
  },
] 
`;
    try {
        const aiData = await fetchWithRetry("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "moonshotai/kimi-k2-instruct",
                messages: [
                    { role: "system", content: "Bạn là trợ lý tạo bài kiểm tra tiếng Anh dạng trắc nghiệm." },
                    { role: "user", content: prompt }
                ],
                temperature: 0.6,
                max_completion_tokens: 4096,
            }),
        });

        const raw = aiData.choices?.[0]?.message?.content || "";

        const startIdx = raw.indexOf("[");
        const endIdx = raw.lastIndexOf("]");
        if (startIdx === -1 || endIdx === -1) throw new Error("Không tìm thấy mảng JSON trong phản hồi.");

        const jsonString = raw.slice(startIdx, endIdx + 1);
        const questions = JSON.parse(jsonString);

        const questionsWithImages = await attachImagesToExamWords(questions);

        res.status(200).json({ questions: questionsWithImages });

    } catch (error) {
        console.error("Lỗi phân tích JSON từ AI hoặc gọi API thất bại:", error);
        res.status(500).json({ error: `Lỗi khi xử lý dữ liệu từ AI. ${error.message}` });
    }
}
