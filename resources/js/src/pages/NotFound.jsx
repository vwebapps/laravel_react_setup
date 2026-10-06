import { authNavigate } from '@/hooks/authNavigate';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileQuestion } from 'lucide-react';

export default function NotFound() {
    const navigate = authNavigate();

    return (
        <div className="flex min-h-screen items-center justify-center bg-background px-4">
            <div className="w-full max-w-md text-center">
                {/* Illustration */}
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                    <FileQuestion className="size-10 text-muted-foreground" />
                </div>

                {/* 404 Label */}
                <p className="text-sm font-medium uppercase tracking-widest text-primary">
                    Error 404
                </p>

                {/* Heading */}
                <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                    Page not found
                </h1>

                {/* Description */}
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    The page you're looking for doesn't exist or has been moved.
                    Check the URL or head back to the dashboard.
                </p>

                {/* Actions */}
                <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                    <Button
                        variant="outline"
                        size="lg"
                        onClick={() => navigate(-1)}
                    >
                        <ArrowLeft className="size-4" />
                        Go back
                    </Button>

                    <Button
                        size="lg"
                        onClick={() => navigate('dashboard', { replace: true })}
                    >
                        Go to dashboard
                    </Button>
                </div>
            </div>
        </div>
    );
}
