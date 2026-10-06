import React, { useState, useEffect } from "react";
import { Search, ChevronDown, ChevronUp, Filter } from "lucide-react";
import TableActionButtons from "@/components/DataTables/TableActionButtons";

export default function MCard1({ showLoader, tableData, rows, actionButtons }) {

    const [expandedCards, setExpandedCards] = useState({});

    const toggleCardExpand = (index) => {
        setExpandedCards(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    return(
        <div>

            {/* Mobile Cards */}
            {showLoader && (
                <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-sm text-gray-500">Fetching data...</p>
                </div>
            )}

            {!showLoader && tableData?.length > 0 && tableData?.map((tdata, tdindex) => {
                
                const isExpanded = expandedCards[tdindex];
                const primaryRow = rows[0];
                const visibleRows = isExpanded ? rows : rows.slice(0, 3);
                const hasMore = rows.length > 3;

                return (
                    <div key={tdindex} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        {/* Card Header with Primary Info */}
                        <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                            <div className="flex items-center justify-between">
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs text-gray-500 uppercase tracking-wide font-medium mb-1">
                                        {primaryRow.title}
                                    </p>
                                    <p className={`text-base font-semibold text-gray-900 truncate ${primaryRow.className?.(tdata)}`} style={primaryRow.style?.(tdata)}>
                                        {tdata[primaryRow.column]}
                                    </p>
                                </div>
                                {actionButtons && (
                                    <div className="ml-3 flex-shrink-0">
                                        <TableActionButtons tactions={actionButtons} tdata={tdata}/>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Card Body */}
                        <div className="p-4">
                            <div className="grid grid-cols-2 gap-4">
                                {visibleRows.slice(1).map((row, rindex) => (
                                    <div key={rindex} className={row.fullWidth ? 'col-span-2' : ''}>
                                        <p className="text-xs text-gray-500 mb-1">{row.title}</p>
                                        <p className={`text-sm font-medium text-gray-900 ${row.className?.(tdata)}`} style={row.style?.(tdata)}>
                                            {tdata[row.column] || '-'}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Expand/Collapse Button */}
                            {hasMore && (
                                <button
                                    onClick={() => toggleCardExpand(tdindex)}
                                    className="mt-4 w-full flex items-center justify-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium py-2 rounded-md hover:bg-blue-50 transition-colors"
                                >
                                    {isExpanded ? (
                                        <>
                                            Show Less <ChevronUp className="h-4 w-4" />
                                        </>
                                    ) : (
                                        <>
                                            Show More ({rows.length - 3} more) <ChevronDown className="h-4 w-4" />
                                        </>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                );
            })}

            {/* No data found */}
            {!showLoader && tableData?.length === 0 && (
                <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
                    <div className="text-gray-400 mb-2">
                        <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-gray-500 font-medium">No data found</p>
                    <p className="text-sm text-gray-400 mt-1">Try adjusting your filters</p>
                </div>
            )}
        </div>
    )
}