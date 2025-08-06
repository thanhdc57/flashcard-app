import React, { useState, useEffect } from "react";
import HistoryTab from "./HistoryTab";
import LearnTab from "./LearnTab";
import ExamTab from "./ExamTab";


export default function App() {
  const [tab, setTab] = useState("learn");
  const [words, setWords] = useState([]);
  const [history, setHistory] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("history");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });

  const [loading, setLoading] = useState(false);
  const [finished, setFinished] = useState(false);

  // Exam state
  const [examWords, setExamWords] = useState([]);

  useEffect(() => {
    localStorage.setItem("history", JSON.stringify(history));
  }, [history]);

  const reviewWords = (wordList) => {
    setWords(wordList);
    setFinished(false);
    setTab("learn");
  };

  // Start exam with selected words
  const startExam = async (wordList) => {
    setLoading(true);
    try {
      const res = await fetch("/api/exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wordList })
      });
      const data = await res.json();
      var examQuestions = data.questions || [];
      setExamWords(examQuestions);

      setTab("exam");
    } catch (e) {
      alert("Lỗi khi tải bài kiểm tra");
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4 mx-auto"></div>
          <p className="text-lg font-medium text-gray-700">Đang tải từ vựng...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            Flashcard Từ Vựng
          </h1>
          <p className="text-gray-600">Học từ vựng tiếng Anh một cách thú vị</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-white/70 backdrop-blur-sm rounded-full p-1 shadow-lg border border-white/20">
            <button
              onClick={() => setTab("learn")}
              className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${tab === "learn"
                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105"
                : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
                }`}
            >
              <span className="flex items-center space-x-2">
                <span>📖</span>
                <span>Học từ</span>
              </span>
            </button>
            <button
              onClick={() => setTab("history")}
              className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${tab === "history"
                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105"
                : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
                }`}
            >
              <span className="flex items-center space-x-2">
                <span>📚</span>
                <span>Lịch sử</span>
              </span>
            </button>
            <button
              onClick={() => setTab("exam")}
              className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${tab === "exam"
                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105"
                : "text-gray-600 hover:text-gray-800 hover:bg-white/50"
                }`}
            >
              <span className="flex items-center space-x-2">
                <span>✅</span>
                <span>Kiểm tra</span>
              </span>
            </button>
          </div>
        </div>

        {/* Learn Tab */}
        {tab === "learn" && (
          <LearnTab
            setTab={setTab}
            startExam={startExam}
            setLoading={setLoading}
            finished={finished}
            setFinished={setFinished}
            history={history}
            setHistory={setHistory}
            words={words}
            setWords={setWords}
          />
        )}

        {/* Exam Tab */}
        {tab === "exam" && (
          <ExamTab
            examWords={examWords}
            setExamWords={setExamWords}
            setTab={setTab}
            startExam={startExam}
          />
        )}

        {/* History Tab */}
        {tab === "history" && (
          <HistoryTab
            history={history}
            setTab={setTab}
            startExam={startExam}
            reviewWords={reviewWords}
            setHistory={setHistory}
          />
        )}
      </div>

      <style jsx>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .transform-style-preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}