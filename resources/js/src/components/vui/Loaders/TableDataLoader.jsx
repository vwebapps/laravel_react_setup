import { Loader2 } from 'lucide-react';

export default function TableDataLoader({ colSpan = 1, message = "Loading data..." }) {
    return (
        <tr>
            <td colSpan={colSpan} className="px-4 py-8 text-center">
                <div className="flex flex-col items-center justify-center gap-3">
                    {/* Spinner */}
                    <div className="relative">
                        <Loader2 className="w-8 h-8 text-primary animate-spin" strokeWidth={2} />
                    </div>

                    {/* Message */}
                    <span className="text-sm text-gray-600 font-medium">
                        {message}
                    </span>

                    {/* Animated dots */}
                    <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                </div>
            </td>
        </tr>
    );
}