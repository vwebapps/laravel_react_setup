import { Loader2 } from 'lucide-react';

export default function PageLoader({ show = false, message = "Loading..." }) {
    if (!show) return null;
    return (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
            {/* Animated Spinner Container */}
            <div className="relative">
                {/* Outer rotating ring */}
                <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />

                {/* Inner spinning loader */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-10 h-10 text-primary animate-spin" strokeWidth={2} />
                </div>
            </div>

            {/* Loading Message */}
            <div className="mt-6 text-center">
                <h3 className="text-lg font-semibold text-gray-800">
                    {message}
                </h3>
                {/* Animated dots */}
                <div className="flex justify-center gap-1 mt-2">
                    <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
            </div>
        </div>
    );
}