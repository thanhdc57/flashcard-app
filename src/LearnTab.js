import Select from 'react-select';
import React, { useState, useEffect } from "react";


const categories = [
    { value: 'all', label: 'All' },
    { value: 'animal', label: 'Animal' },
    { value: 'weather', label: 'Weather' },
    { value: 'time/date/day', label: 'Time/Date/Day' },
    { value: 'activity', label: 'Activity' },
    { value: 'food', label: 'Food' },
    { value: 'emotion', label: 'Emotion' },
    { value: 'transport', label: 'Transport' },
    { value: 'nature', label: 'Nature' },
    { value: 'color', label: 'Color' },
    { value: 'body', label: 'Body' },
    { value: 'number', label: 'Number' },
    { value: 'school', label: 'School' },
    { value: 'family', label: 'Family' },
    { value: 'clothing', label: 'Clothing' },
    { value: 'technology', label: 'Technology' },
    { value: 'job', label: 'Job' },
    { value: 'place', label: 'Place' },
    { value: 'sport', label: 'Sport' },
    { value: 'daily', label: 'Daily Life' },
];

const levels = [
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' },
];

const speakWord = (word) => {
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
};

function FlashCard({ word, definition, example, flipped, setFlipped, type, pronounce }) {
    return (
        <div className="perspective-1000 w-full max-w-md mx-auto">
            <div
                className={`relative w-full cursor-pointer transition-transform duration-700 transform-style-preserve-3d ${flipped ? 'rotate-y-180' : ''
                    }`}
                onClick={() => setFlipped(!flipped)}
                style={{height: '25rem'}}
            >
                {/* Front of card */}
                <div className={`absolute inset-0 w-full h-full backface-hidden ${flipped ? 'opacity-0' : 'opacity-100'}`}>
                    <div className="w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl shadow-xl border border-blue-200 p-8 flex flex-col justify-center items-center hover:shadow-2xl transition-shadow duration-300">
                        <div className="text-center space-y-4">
                            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-2">
                                <span className="text-2xl">📚</span>
                            </div>
                            <h2 className="text-3xl font-bold text-gray-800 mb-1 mt-1">{word}</h2>
                            <span className="text-gray-600 text-lg italic pr-2">{pronounce}</span>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation(); 
                                    speakWord(word);
                                }}
                            >
                            🔊
                        </button>
                        <p className="text-blue-600 font-semibold capitalize text-sm mb-1 mt-1">{type}</p>
                        <div className="bg-white/50 rounded-lg p-4 backdrop-blur-sm">
                            <p className="italic text-gray-700 text-lg leading-relaxed">{example}</p>
                        </div>
                        <div className="mt-6 flex items-center justify-center space-x-2 text-blue-600">
                            <span className="text-sm font-medium">Nhấn để xem nghĩa</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Back of card */}
            <div className={`absolute inset-0 w-full h-full backface-hidden rotate-y-180 ${flipped ? 'opacity-100' : 'opacity-0'}`}>
                <div className="w-full h-full bg-gradient-to-br from-green-50 to-emerald-100 rounded-2xl shadow-xl border border-green-200 p-8 flex flex-col justify-center items-center hover:shadow-2xl transition-shadow duration-300">
                    <div className="text-center space-y-4">
                        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-2xl">💡</span>
                        </div>
                        <h3 className="text-xl font-bold text-green-800 mb-4">Định nghĩa:</h3>
                        <div className="bg-white/50 rounded-lg p-6 backdrop-blur-sm">
                            <p className="text-gray-800 text-lg leading-relaxed">{definition}</p>
                        </div>
                        <div className="mt-6 flex items-center justify-center space-x-2 text-green-600">
                            <span className="text-sm font-medium">Nhấn để quay lại</span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        </div >
    );
}
export default function LearnTab({ setTab, startExam, setLoading, finished, setFinished, history, setHistory, words, setWords }) {
    const [index, setIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);

    const [selectedCategory, setSelectedCategory] = useState(categories[0]);
    const [selectedLevel, setSelectedLevel] = useState(levels[0]);

    useEffect(() => {
        setIndex(0);
        setFlipped(false);
    }, [words])

    const fetchWords = async () => {
        setLoading(true);
        setFinished(false);
        const res = await fetch("/api/words", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                learned: history.flatMap(h => h.words.map(w => w.word)),
                category: selectedCategory.value,
                level: selectedLevel.value,
            })
        });
        const data = await res.json();
        const newWords = data.words || [];

        setWords(newWords);
        setIndex(0);
        setFlipped(false);
        setLoading(false);
        if (newWords != []) {
            setHistory([...history, { id: history.length + 1, words: newWords, category: newWords[0].category, level: newWords[0].level }]);
        }
    };

    const handleNext = () => {
        if (index < words.length - 1) {
            setIndex(index + 1);
            setFlipped(false);
        } else {
            setFinished(true);
        }
    };

    const handleBack = () => {
        if (index > 0) {
            setIndex(index - 1);
            setFlipped(false);
        }
    };

    return (
        <div className="space-y-8">
            {words.length === 0 ? (
                <div className="text-center">
                    <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-xl border border-white/20 max-w-md mx-auto">
                        <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <span className="text-4xl">🚀</span>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-4">Sẵn sàng học từ mới?</h3>
                        <p className="text-gray-600 mb-8">Bắt đầu hành trình học 5 từ vựng mới cùng flashcard tương tác</p>
                        {/* Dropdowns */}
                        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
                            {/* Category */}
                            <div className="w-full sm:w-1/2">
                                <label className="block text-sm text-left text-gray-700 mb-1">Chủ đề</label>
                                <Select
                                    options={categories}
                                    value={selectedCategory}
                                    onChange={setSelectedCategory}
                                    styles={{
                                        menu: (base) => ({
                                            ...base,
                                            maxHeight: 180,
                                        }),
                                        menuList: (base) => ({
                                            ...base,
                                            maxHeight: 180,
                                            overflowY: 'auto',
                                        }),
                                    }}
                                />
                            </div>

                            {/* Level */}
                            <div className="w-full sm:w-1/2">
                                <label className="block text-sm text-left text-gray-700 mb-1">Độ khó</label>
                                <Select
                                    options={levels}
                                    value={selectedLevel}
                                    onChange={setSelectedLevel}
                                />
                            </div>
                        </div>
                        <button
                            onClick={fetchWords}
                            className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                        >
                            Bắt đầu học 5 từ mới ✨
                        </button>
                    </div>
                </div>
            ) : finished ? (
                <div className="text-center">
                    <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-xl border border-white/20 max-w-md mx-auto">
                        <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <span className="text-4xl">🎉</span>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-4">Xuất sắc!</h3>
                        <p className="text-gray-600 mb-8">Bạn đã hoàn thành việc học 5 từ vựng mới</p>
                        <div className="space-y-3">
                            <button
                                onClick={() => setTab("history")}
                                className="w-full bg-blue-500 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-600 transition-colors duration-300 flex items-center justify-center space-x-2"
                            >
                                <span>📘</span>
                                <span>Xem lịch sử</span>
                            </button>
                            <button
                                onClick={() => startExam([...words])}
                                className="w-full bg-green-500 text-white px-6 py-3 rounded-full font-medium hover:bg-green-600 transition-colors duration-300 flex items-center justify-center space-x-2"
                            >
                                <span>✅</span>
                                <span>Làm bài kiểm tra</span>
                            </button>
                            <button
                                onClick={() => setWords([])}
                                className="w-full bg-purple-500 text-white px-6 py-3 rounded-full font-medium hover:bg-purple-600 transition-colors duration-300 flex items-center justify-center space-x-2"
                            >
                                <span>🔁</span>
                                <span>Học 5 từ khác</span>
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-8">
                    {/* Progress bar */}
                    <div className="max-w-md mx-auto">
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                            <span>Tiến độ</span>
                            <span>{index + 1}/{words.length}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${((index + 1) / words.length) * 100}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* Flashcard */}
                    <FlashCard {...words[index]} flipped={flipped} setFlipped={setFlipped} />

                    {/* Navigation */}
                    <div className="flex justify-between items-center max-w-md mx-auto">
                        <button
                            onClick={handleBack}
                            disabled={index === 0}
                            className={`flex items-center space-x-2 px-6 py-3 rounded-full font-medium transition-all duration-300 ${index === 0
                                ? 'text-gray-400 cursor-not-allowed'
                                : 'text-gray-700 hover:bg-white/50 hover:shadow-md'
                                }`}
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                            <span>Trước</span>
                        </button>

                        <button
                            onClick={handleNext}
                            className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-full font-medium hover:shadow-lg transform hover:scale-105 transition-all duration-300"
                        >
                            <span>{index < words.length - 1 ? "Tiếp theo" : "Hoàn thành"}</span>
                            {index < words.length - 1 ? (
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            ) : (
                                <span>✅</span>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}