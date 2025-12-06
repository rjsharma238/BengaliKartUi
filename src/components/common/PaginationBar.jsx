import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const PaginationBar = ({ pagination, onPageChange }) => {
    if (!pagination || pagination.total <= pagination.limit) {
        return null;
    }

    const { page, pages, total, limit } = pagination;

    const handlePageClick = (newPage) => {
        if (newPage >= 1 && newPage <= pages) {
            onPageChange(newPage);
        }
    };

    const renderPageNumbers = () => {
        const pageNumbers = [];
        const maxPagesToShow = 5;
        const halfPagesToShow = Math.floor(maxPagesToShow / 2);

        if (pages <= maxPagesToShow + 2) {
            for (let i = 1; i <= pages; i++) {
                pageNumbers.push(i);
            }
        } else {
            pageNumbers.push(1);
            if (page > halfPagesToShow + 2) {
                pageNumbers.push('...');
            }

            let startPage = Math.max(2, page - halfPagesToShow);
            let endPage = Math.min(pages - 1, page + halfPagesToShow);

            if (page <= halfPagesToShow + 1) {
                endPage = maxPagesToShow;
            }

            if (page >= pages - halfPagesToShow) {
                startPage = pages - maxPagesToShow + 1;
            }

            for (let i = startPage; i <= endPage; i++) {
                pageNumbers.push(i);
            }

            if (page < pages - halfPagesToShow - 1) {
                pageNumbers.push('...');
            }
            pageNumbers.push(pages);
        }

        return pageNumbers.map((number, index) =>
            typeof number === 'number' ? (
                <button key={index} onClick={() => handlePageClick(number)} className={`h-9 w-9 rounded-lg border text-sm font-semibold transition-colors ${page === number ? 'border-black dark:border-white bg-black dark:bg-white text-white dark:text-black' : 'border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#4B4B4B] dark:text-[#B0B0B0] hover:bg-gray-100 dark:hover:bg-gray-700'}`}>
                    {number}
                </button>
            ) : (
                <span key={index} className="flex items-center justify-center h-9 w-9 text-[#6F6F6F] dark:text-[#AAAAAA]">{number}</span>
            )
        );
    };

    return (
        <div className="flex flex-col sm:flex-row justify-between items-center mt-6 gap-4">
            <p className="text-sm text-[#6F6F6F] dark:text-[#AAAAAA] font-inter">
                Showing <span className="font-semibold text-black dark:text-white">{Math.min((page - 1) * limit + 1, total)}</span> to <span className="font-semibold text-black dark:text-white">{Math.min(page * limit, total)}</span> of <span className="font-semibold text-black dark:text-white">{total}</span> results
            </p>
            <div className="flex items-center gap-2">
                <button onClick={() => handlePageClick(page - 1)} disabled={page <= 1} className="h-9 px-3 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-sm font-semibold text-[#4B4B4B] dark:text-[#B0B0B0] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"><ChevronLeft size={16} /> Prev</button>
                <div className="hidden md:flex items-center gap-2">{renderPageNumbers()}</div>
                <button onClick={() => handlePageClick(page + 1)} disabled={page >= pages} className="h-9 px-3 rounded-lg border border-[#D9D9D9] dark:border-[#404040] bg-white dark:bg-[#262626] text-sm font-semibold text-[#4B4B4B] dark:text-[#B0B0B0] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1">Next <ChevronRight size={16} /></button>
            </div>
        </div>
    );
};

export default PaginationBar;