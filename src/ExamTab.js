import React, { useState, useEffect } from "react";
export default function ExamTab({ setTab, startExam, examWords, setExamWords }) {

    const [examIndex, setExamIndex] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [showAnswer, setShowAnswer] = useState(false);
    const [examResults, setExamResults] = useState([]);
    const [examFinished, setExamFinished] = useState(false);

    const [shuffledOptions, setShuffledOptions] = useState([]);

    useEffect(() => {
        setExamIndex(0);
        setSelectedAnswer(null);
        setShowAnswer(false);
        setExamResults([]);
        setExamFinished(false);
    }, [examWords])
    
    useEffect(() => {
        if (examWords[examIndex]?.options) {
            const shuffled = shuffleArray(examWords[examIndex].options);
            setShuffledOptions(shuffled);
        }
    }, [examIndex, examWords]);


    // Handle answer selection
    const handleAnswerSelect = (answer) => {
        if (showAnswer) return;
        setSelectedAnswer(answer);
        setShowAnswer(true);

        const currentWord = examWords[examIndex];
        const isCorrect = answer === currentWord.correctAnswer;

        setExamResults([...examResults, {
            word: currentWord.word,
            selectedAnswer: answer,
            correctAnswer: currentWord.correctAnswer,
            isCorrect: isCorrect
        }]);
    };

    // Move to next question
    const handleNextQuestion = () => {
        if (examIndex < examWords.length - 1) {
            setExamIndex(examIndex + 1);
            setSelectedAnswer(null);
            setShowAnswer(false);
        } else {
            setExamFinished(true);
        }
    };

    // Reset exam
    const resetExam = () => {
        setExamWords([]);
        setExamIndex(0);
        setSelectedAnswer(null);
        setShowAnswer(false);
        setExamResults([]);
        setExamFinished(false);
        setTab("history");
    };

    function shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }
    return (<div className="space-y-8">
        {examWords.length === 0 ? (
            <div className="text-center">
                <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-12 shadow-xl border border-white/20 max-w-md mx-auto">
                    <div className="w-24 h-24 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <span className="text-4xl">📝</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-4">Chọn bài kiểm tra</h3>
                    <p className="text-gray-600 mb-8">Hãy quay lại phần lịch sử để chọn từ vựng muốn kiểm tra</p>
                    <button
                        onClick={() => setTab("history")}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                    >
                        Xem lịch sử học tập 📚
                    </button>
                </div>
            </div>
        ) : examFinished ? (
            <div className="max-w-2xl mx-auto">
                <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
                    <div className="text-center mb-8">
                        <div className="w-24 h-24 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <span className="text-4xl">🏆</span>
                        </div>
                        <h3 className="text-3xl font-bold text-gray-800 mb-4">Kết quả kiểm tra</h3>
                        <div className="flex justify-center space-x-8 mb-6">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-green-600">
                                    {examResults.filter(r => r.isCorrect).length}
                                </div>
                                <div className="text-sm text-gray-600">Đúng</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-red-500">
                                    {examResults.filter(r => !r.isCorrect).length}
                                </div>
                                <div className="text-sm text-gray-600">Sai</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-blue-600">
                                    {Math.round((examResults.filter(r => r.isCorrect).length / examResults.length) * 100)}%
                                </div>
                                <div className="text-sm text-gray-600">Điểm</div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 mb-8">
                        {examResults.map((result, idx) => (
                            <div key={idx} className={`p-4 rounded-2xl border-2 ${result.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <span className={`text-xl ${result.isCorrect ? 'text-green-600' : 'text-red-500'}`}>
                                                {result.isCorrect ? '✅' : '❌'}
                                            </span>
                                            <h4 className="font-bold text-lg text-gray-800">{result.word}</h4>
                                        </div>
                                        <div className="space-y-2 text-sm">
                                            <p className="text-gray-700">
                                                <span className="font-medium">Bạn chọn:</span>{' '}
                                                <span className={result.isCorrect ? 'text-green-700' : 'text-red-600'}>
                                                    {result.selectedAnswer}
                                                </span>
                                            </p>
                                            {!result.isCorrect && (
                                                <p className="text-gray-700">
                                                    <span className="font-medium">Đáp án đúng:</span>{' '}
                                                    <span className="text-green-700">{result.correctAnswer}</span>
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-center space-x-4">
                        <button
                            onClick={resetExam}
                            className="bg-blue-500 text-white px-6 py-3 rounded-full font-medium hover:bg-blue-600 transition-colors duration-300"
                        >
                            Quay lại lịch sử
                        </button>
                        <button
                            onClick={() => startExam(examWords)}
                            className="bg-green-500 text-white px-6 py-3 rounded-full font-medium hover:bg-green-600 transition-colors duration-300"
                        >
                            Làm lại bài kiểm tra
                        </button>
                    </div>
                </div>
            </div>
        ) : (
            <div className="max-w-2xl mx-auto space-y-8">
                {/* Progress */}
                <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>Câu hỏi</span>
                        <span>{examIndex + 1}/{examWords.length}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${((examIndex + 1) / examWords.length) * 100}%` }}
                        ></div>
                    </div>
                </div>

                {/* Question */}
                <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-2xl">🤔</span>
                        </div>
                        <h3 className="text-2xl font-bold text-gray-800 mb-4">Nghĩa của từ này là gì?</h3>
                        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-full inline-block">
                            <span className="text-2xl font-bold">{examWords[examIndex]?.word}</span>
                        </div>
                    </div>

                    {/* Image of the word */}
                    {examWords[examIndex]?.image && (
                        <div className="mb-6 flex justify-center">
                            <img
                                src={examWords[examIndex].image}
                                alt={`Image for ${examWords[examIndex].word}`}
                                className="w-64 h-40 object-cover rounded-xl shadow-md"
                            />
                        </div>
                    )}
                    {/* Example sentence */}
                    <div className="bg-blue-50 rounded-2xl p-4 mb-8">
                        <p className="text-blue-800 italic text-center">
                            "{examWords[examIndex]?.example}"
                        </p>
                    </div>

                    {/* Answer Options */}
                    <div className="space-y-3 mb-8">
                        {shuffledOptions.map((option, idx) => {
                            const letters = ['A', 'B', 'C', 'D'];
                            let buttonClass = "w-full p-4 rounded-2xl border-2 text-left transition-all duration-300 ";

                            if (!showAnswer) {
                                buttonClass += "border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer";
                                if (selectedAnswer === option) {
                                    buttonClass += " border-blue-500 bg-blue-100";
                                }
                            } else {
                                if (option === examWords[examIndex].correctAnswer) {
                                    buttonClass += " border-green-500 bg-green-100 text-green-800";
                                } else if (selectedAnswer === option && option !== examWords[examIndex].correctAnswer) {
                                    buttonClass += " border-red-500 bg-red-100 text-red-800";
                                } else {
                                    buttonClass += " border-gray-200 bg-gray-50 text-gray-600";
                                }
                            }

                            return (
                                <button
                                    key={idx}
                                    onClick={() => handleAnswerSelect(option)}
                                    className={buttonClass}
                                    disabled={showAnswer}
                                >
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${showAnswer && option === examWords[examIndex].correctAnswer
                                            ? 'bg-green-500 text-white'
                                            : showAnswer && selectedAnswer === option && option !== examWords[examIndex].correctAnswer
                                                ? 'bg-red-500 text-white'
                                                : 'bg-gray-200 text-gray-700'
                                            }`}>
                                            {letters[idx]}
                                        </div>
                                        <span className="flex-1">{option}</span>
                                        {showAnswer && option === examWords[examIndex].correctAnswer && (
                                            <span className="text-green-600 text-xl">✅</span>
                                        )}
                                        {showAnswer && selectedAnswer === option && option !== examWords[examIndex].correctAnswer && (
                                            <span className="text-red-500 text-xl">❌</span>
                                        )}
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Explanation */}
                    {showAnswer && (
                        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6 mb-6">
                            <h4 className="font-bold text-yellow-800 mb-2 flex items-center space-x-2">
                                <span>💡</span>
                                <span>Giải thích:</span>
                            </h4>
                            <p className="text-yellow-700">
                                {selectedAnswer === examWords[examIndex].correctAnswer
                                    ? `Chính xác! ${examWords[examIndex].explanation}`
                                    : `Không chính xác. ${examWords[examIndex].explanation}`
                                }
                            </p>
                        </div>
                    )}

                    {/* Next Button */}
                    {showAnswer && (
                        <div className="text-center">
                            <button
                                onClick={handleNextQuestion}
                                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
                            >
                                {examIndex < examWords.length - 1 ? 'Câu tiếp theo →' : 'Xem kết quả 🏆'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )}
    </div>)
}