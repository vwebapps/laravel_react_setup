import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import TableActionButtons from "@/components/DataTables/TableActionButtons";
import DocViewModal from "@/components/vui/Dialogs/DocViewModal";

/* ─── Helpers ─────────────────────────────────── */
const AVATAR_PALETTE = [
    "bg-blue-100/80   text-blue-700   dark:bg-blue-900/30   dark:text-blue-400",
    "bg-emerald-100/80 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
    "bg-violet-100/80 text-violet-700  dark:bg-violet-900/30  dark:text-violet-400",
    "bg-amber-100/80  text-amber-700   dark:bg-amber-900/30   dark:text-amber-400",
    "bg-rose-100/80   text-rose-700    dark:bg-rose-900/30    dark:text-rose-400",
];

const getAvatarColor = (str) => AVATAR_PALETTE[(String(str ?? '').length) % AVATAR_PALETTE.length];
const getInitials = (str) => String(str ?? '').split(" ").map((n) => n[0]).join("").substring(0, 2).toUpperCase() || "?";

export default function MCard2({ showLoader, tableData, rows, actionButtons }) {

    const [expandedCard, setExpandedCard] = useState(null);
    const toggle = (id) => setExpandedCard((prev) => (prev === id ? null : id));
    const [openDocViewModal, setOpenDocViewModal] = useState(false);
    const [docData, setDocData] = useState(null);

    const displayRows = rows?.filter((row) => !row.filterOnly) ?? [];

    /* First row is treated as the "primary" (title/avatar source) */
    let primaryRow = null;
    let primaryImageColumn = null;
    
    if(displayRows?.[0]?.type == 'image'){
        primaryRow = displayRows?.[1];
        primaryImageColumn=displayRows?.[0]?.column;
    }
    else{
        primaryRow = displayRows?.[0];
    }
    
    const bodyRows    = displayRows?.slice(1) ?? [];

    return (
        <div className="grid grid-cols-1 gap-3">

            {/* Loader */}
            {showLoader && (
                <div className="bg-card rounded-2xl border border-border/50 p-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Fetching data...</p>
                </div>
            )}

            {/* Cards */}
            {!showLoader && tableData?.length > 0 && tableData.map((tdata, tdindex) => {
                
                const primaryValue = tdata[primaryRow?.column] ?? "—";
                const cardId       = tdata.id ?? tdindex;
                const isExpanded   = expandedCard === cardId;

                return (
                    <div key={tdindex} className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
                        
                        {/* ── Card Header: avatar | primary value + subtitle | ⋮ */}
                        <div className="flex items-center gap-3 px-4 pt-4 pb-3">
                            
                            {
                                primaryImageColumn && tdata[primaryImageColumn]
                                ?<img src={tdata[primaryImageColumn]} alt={primaryImageColumn} className="w-10 h-10 rounded-full" onClick={() => {setOpenDocViewModal(true); setDocData({type: 'image', url: tdata[primaryImageColumn]});}}/>
                                : <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center font-bold text-[15px] shadow-sm ${getAvatarColor(primaryValue)}`}>
                                    {getInitials(primaryValue)}
                                </div> 
                            }

                            <div className="flex-1 min-w-0">
                                <h3 className={`font-semibold text-[15px] text-foreground leading-snug truncate ${primaryRow?.className?.(tdata) ?? ""}`} style={primaryRow?.style?.(tdata)}>
                                    {primaryValue}
                                </h3>
                                {/* Show the second row as subtitle if available */}
                                {bodyRows[0] && (
                                    <p className={`text-[13px] text-muted-foreground mt-0.5 truncate ${bodyRows[0].className?.(tdata) ?? ""}`} style={bodyRows[0].style?.(tdata)}>
                                        {tdata[bodyRows[0].column] || "—"}
                                    </p>
                                )}
                            </div>

                            {/* Actions */}
                            {actionButtons && (
                                <div className="ml-3 flex-shrink-0">
                                    <TableActionButtons tactions={actionButtons} tdata={tdata} />
                                </div>
                            )}
                        </div>

                        {/* ── Expandable body */}
                        <div className={`transition-all duration-300 ease-in-out overflow-hidden ${isExpanded ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}>
                            <div className="px-4 pb-3 flex flex-col gap-3 border-t border-border/40 pt-3">
                                {/* Skip first two rows (primary + subtitle already shown in header) */}
                                {bodyRows.slice(1).map((row, rindex) => (
                                    <div key={rindex} className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-muted/50 border border-border/40 flex items-center justify-center shrink-0">
                                            {row.icon
                                                ? <row.icon className="w-3.5 h-3.5 text-foreground/60" />
                                                : <span className="text-[10px] font-bold text-muted-foreground">{row.title?.[0]}</span>
                                            }
                                        </div>
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                                {row.title}
                                            </span>
                                            <span
                                                className={`text-[13px] font-medium text-foreground truncate ${row.className?.(tdata) ?? ""}`}
                                                style={row.style?.(tdata)}
                                            >
                                                {tdata[row.column] || "—"}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* ── Card footer: remaining inline chips + expand chevron */}
                        <div className="flex items-center justify-between px-4 py-3 border-t border-border/40">
                            <div className="flex flex-wrap gap-1.5">
                                {/* Show up to 2 extra rows as mini-chips in footer when collapsed */}
                                {!isExpanded && bodyRows.slice(1, 3).map((row, rindex) => (
                                    <span
                                        key={rindex}
                                        className={`inline-flex items-center px-2 py-0.5 text-[11px] font-semibold rounded-full border border-border/40 bg-muted/40 text-foreground/70 ${row.className?.(tdata) ?? ""}`}
                                        style={row.style?.(tdata)}
                                    >
                                        {tdata[row.column] || "—"}
                                    </span>
                                ))}
                            </div>

                            {bodyRows.length > 1 && (
                                <button
                                    className={`p-1 rounded-full transition-all duration-300 text-muted-foreground hover:text-foreground ${isExpanded ? "rotate-180 text-primary" : ""}`}
                                    onClick={() => toggle(cardId)}
                                    aria-label="Toggle details"
                                >
                                    <ChevronDown className="w-5 h-5" />
                                </button>
                            )}
                        </div>

                        <DocViewModal 
                            open={openDocViewModal} 
                            onClose={() => setOpenDocViewModal(false)} 
                            docData={docData} 
                        />
                    </div>
                );
            })}

            {/* No data */}
            {!showLoader && tableData?.length === 0 && (
                <div className="bg-card rounded-2xl border border-border/50 p-8 text-center">
                    <div className="p-4 rounded-2xl bg-muted/30 mb-4 inline-block">
                        <svg className="h-10 w-10 text-muted-foreground/40 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <p className="text-foreground font-semibold">No data found</p>
                    <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters</p>
                </div>
            )}
        </div>
    );
}