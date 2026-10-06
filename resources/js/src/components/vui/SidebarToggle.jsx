import { X, Loader2 } from 'lucide-react';

export default function SidebarToggle({ open, onClose, title, subTitle, children, loading, handleSave, footer=true, cancelText = 'Cancel', saveText = 'Save' }) {

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/10 backdrop-blur-[2px]" onClick={onClose}>
            <div onClick={(e) => e.stopPropagation()} className="relative h-full w-full max-w-2xl overflow-y-auto bg-white shadow-2xl border-l border-zinc-200 animate-in slide-in-from-right duration-300 flex flex-col">

                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-5 shrink-0">
                    <div>
                        <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
                            {title}
                        </p>
                        <h3 className="text-lg font-bold text-zinc-900 mt-0.5">
                            {subTitle}
                        </h3>
                    </div>
                    <button onClick={onClose} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 px-6 py-6 space-y-6 overflow-y-auto">
                    {children}
                </div>

                {/* Footer */}
                {
                    footer &&
                    <div className="sticky bottom-0 border-t border-zinc-200 bg-white px-6 py-4 flex items-center justify-end gap-3 shrink-0">
                        <button onClick={onClose} disabled={loading} className="px-5 py-2.5 text-sm font-bold text-zinc-500 hover:text-zinc-700 disabled:opacity-50 transition-colors">
                            {cancelText}
                        </button>
                        <button onClick={handleSave} disabled={loading} className="flex items-center gap-1.5 cursor-pointer rounded-lg bg-[#0a0a0a] px-3 py-2 text-sm font-medium text-white hover:bg-[#1a1a1a] transition-colors">
                            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                            {saveText}
                        </button>
                    </div>
                }
            </div>
        </div>
    );
}