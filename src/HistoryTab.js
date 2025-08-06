import { confirmAlert } from 'react-confirm-alert';
import React, { useState, useEffect } from "react";

export default function HistoryTab({ history, setTab, startExam, reviewWords, setHistory }) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    const [filterLevel, setFilterLevel] = useState('');
    const [filterCategory, setFilterCategory] = useState('');

    const filteredHistory = history.filter((h) => {
        const matchLevel = filterLevel ? h.level === filterLevel : true;
        const matchCategory = filterCategory ? h.category?.toLowerCase().includes(filterCategory.toLowerCase()) : true;
        return matchLevel && matchCategory;
    });

    const totalPages = Math.ceil(filteredHistory.length / itemsPerPage);
    const paginatedHistory = filteredHistory.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    // Reset to first page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [filterLevel, filterCategory]);

    const handleDelete = () => {
        confirmAlert({
            customUI: ({ onClose }) => {
                return (
                    <div className="bg-white p-6 rounded-2xl shadow-lg max-w-md mx-auto text-center border border-gray-200">
                        <h2 className="text-xl font-semibold text-gray-800 mb-2">Xác nhận xóa?</h2>
                        <p className="text-gray-600 mb-6">Bạn có chắc muốn xóa toàn bộ lịch sử học từ?</p>
                        <div className="flex justify-center space-x-4">
                            <button
                                className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-medium transition"
                                onClick={onClose}
                            >
                                Hủy
                            </button>
                            <button
                                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition"
                                onClick={() => {
                                    setHistory([]);
                                    localStorage.removeItem('history');
                                    onClose();
                                }}
                            >
                                Xóa
                            </button>
                        </div>
                    </div>
                );
            },
        });
    };

    const clearFilters = () => {
        setFilterLevel('');
        setFilterCategory('');
    };

    return (
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl p-8 shadow-xl border border-white/20">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800 mb-2">📚 Lịch sử từ đã học</h2>
                <p className="text-gray-600">Xem lại và ôn tập các từ vựng đã học</p>
            </div>

            {history.length === 0 ? (
                <div className="text-center py-12">
                    <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-4xl">📝</span>
                    </div>
                    <p className="text-gray-500 text-lg">Chưa có lịch sử học tập nào</p>
                    <button
                        onClick={() => setTab("learn")}
                        className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
                    >
                        Bắt đầu học từ đầu tiên →
                    </button>
                </div>
            ) : (
                <>
                    {/* Enhanced Filter Section */}
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-6 border border-blue-100 shadow-sm">
                        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                            <div className="flex flex-col sm:flex-row gap-4 flex-1">
                                {/* Level Filter */}
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                        <span>🎯</span>
                                        Độ khó
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={filterLevel}
                                            onChange={(e) => setFilterLevel(e.target.value)}
                                            className="appearance-none bg-white border-2 border-gray-200 rounded-lg px-4 py-2.5 pr-8 text-sm font-medium text-gray-700 hover:border-blue-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-200 shadow-sm"
                                        >
                                            <option value="">Tất cả độ khó</option>
                                            <option value="easy">🟢 Dễ</option>
                                            <option value="medium">🟡 Trung bình</option>
                                            <option value="hard">🔴 Khó</option>
                                        </select>
                                        <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                                            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>

                                {/* Category Filter */}
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                        <span>📚</span>
                                        Chủ đề
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={filterCategory}
                                            onChange={(e) => setFilterCategory(e.target.value)}
                                            placeholder="Tìm kiếm chủ đề..."
                                            className="bg-white border-2 border-gray-200 rounded-lg px-4 py-2.5 pl-10 text-sm font-medium text-gray-700 hover:border-blue-300 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-200 shadow-sm w-full sm:w-48"
                                        />
                                        <div className="absolute inset-y-0 left-0 flex items-center px-3 pointer-events-none">
                                            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Filter Actions */}
                            <div className="flex gap-2">
                                {(filterLevel || filterCategory) && (
                                    <button
                                        onClick={clearFilters}
                                        className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 shadow-sm"
                                    >
                                        <span>↺</span>
                                        Xóa bộ lọc
                                    </button>
                                )}
                                <button
                                    onClick={handleDelete}
                                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 shadow-sm"
                                >
                                    <span>🗑️</span>
                                    Xóa lịch sử
                                </button>
                            </div>
                        </div>

                        {/* Filter Results Info */}
                        {(filterLevel || filterCategory) && (
                            <div className="mt-4 pt-4 border-t border-blue-200">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-600">
                                        Hiển thị <span className="font-semibold text-blue-600">{filteredHistory.length}</span> / {history.length} kết quả
                                    </span>
                                    <div className="flex gap-2">
                                        {filterLevel && (
                                            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
                                                Độ khó: {filterLevel}
                                            </span>
                                        )}
                                        {filterCategory && (
                                            <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs font-medium">
                                                Chủ đề: {filterCategory}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Table */}
                    <div className="overflow-hidden rounded-2xl shadow-lg">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gradient-to-r from-gray-50 to-gray-100">
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Lần</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Các từ</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Chủ đề</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Độ khó</th>
                                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">Hành động</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white">
                                {paginatedHistory.map((h, idx) => (
                                    <tr key={h.id} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition-colors duration-200`}>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                                    {h.id}
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {h.words.map((w, i) => (
                                                    <span key={i} className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                                        {w.word}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>

                                        <td className="px-6 py-4">
                                            <span className="inline-block px-2 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                                                {h.category || 'easy'}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${h.level === 'easy'
                                                    ? 'bg-green-100 text-green-800'
                                                    : h.level === 'medium'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-red-100 text-red-800'
                                                    }`}
                                            >
                                                {h.level || 'easy'}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4">
                                            <div className="flex justify-center space-x-2">
                                                <button
                                                    onClick={() => startExam(h.words)}
                                                    className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-green-600 transition-colors duration-300 flex items-center space-x-1"
                                                >
                                                    <span>✅</span>
                                                    <span>Kiểm tra</span>
                                                </button>
                                                <button
                                                    onClick={() => reviewWords(h.words)}
                                                    className="bg-purple-500 text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-purple-600 transition-colors duration-300 flex items-center space-x-1"
                                                >
                                                    <span>🔄</span>
                                                    <span>Học lại</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Enhanced Pagination */}
                    {totalPages > 1 && (
                        <div className="mt-8">
                            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 border border-gray-200 shadow-sm">
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                    {/* Page Info */}
                                    <div className="text-sm text-gray-600 font-medium">
                                        Trang <span className="font-bold text-blue-600">{currentPage}</span> / {totalPages} 
                                        <span className="mx-2">•</span>
                                        Hiển thị <span className="font-bold text-blue-600">{(currentPage - 1) * itemsPerPage + 1}</span> - {Math.min(currentPage * itemsPerPage, filteredHistory.length)} / {filteredHistory.length}
                                    </div>

                                    {/* Pagination Controls */}
                                    <div className="flex items-center gap-2">
                                        {/* First Page */}
                                        <button
                                            onClick={() => setCurrentPage(1)}
                                            className={`p-2 rounded-lg text-sm font-medium transition-all duration-200 ${currentPage === 1 
                                                ? 'text-gray-400 cursor-not-allowed' 
                                                : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'}`}
                                            disabled={currentPage === 1}
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                                            </svg>
                                        </button>

                                        {/* Previous Page */}
                                        <button
                                            onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${currentPage === 1 
                                                ? 'text-gray-400 cursor-not-allowed' 
                                                : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'}`}
                                            disabled={currentPage === 1}
                                        >
                                            ← Trước
                                        </button>

                                        {/* Page Numbers */}
                                        <div className="flex gap-1">
                                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                let pageNum;
                                                if (totalPages <= 5) {
                                                    pageNum = i + 1;
                                                } else if (currentPage <= 3) {
                                                    pageNum = i + 1;
                                                } else if (currentPage >= totalPages - 2) {
                                                    pageNum = totalPages - 4 + i;
                                                } else {
                                                    pageNum = currentPage - 2 + i;
                                                }
                                                
                                                return (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => setCurrentPage(pageNum)}
                                                        className={`w-10 h-10 rounded-lg text-sm font-semibold transition-all duration-200 ${currentPage === pageNum 
                                                            ? 'bg-blue-500 text-white shadow-md transform scale-105' 
                                                            : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'}`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {/* Next Page */}
                                        <button
                                            onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${currentPage === totalPages 
                                                ? 'text-gray-400 cursor-not-allowed' 
                                                : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'}`}
                                            disabled={currentPage === totalPages}
                                        >
                                            Sau →
                                        </button>

                                        {/* Last Page */}
                                        <button
                                            onClick={() => setCurrentPage(totalPages)}
                                            className={`p-2 rounded-lg text-sm font-medium transition-all duration-200 ${currentPage === totalPages 
                                                ? 'text-gray-400 cursor-not-allowed' 
                                                : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'}`}
                                            disabled={currentPage === totalPages}
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    )
}