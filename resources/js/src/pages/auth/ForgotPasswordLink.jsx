import { useState } from "react";
import { Link, useNavigate } from "react-router";
import VInputGroup from "@/components/vui/VInputGroup";
import { Button } from "@/components/ui/button";
import { ArrowRight, Mail, CheckCircle2, ArrowLeft } from "lucide-react";
import axios from "@/services/axios";

export default function ForgotPasswordLink() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmed = email.trim().toLowerCase();

        if (!trimmed) {
            setError("Please enter your email address.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setError("Please enter a valid email address.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const base = window.auth?.apiUrl?.replace(/\/$/, "") || "";
            const res = await axios.post(`${base}/api/admin/forgot-password`, {
                username: trimmed,
            });

            if (res.data?.code === 200) {
                setSent(true);
            } else {
                setError(res.data?.message || "Unable to send reset link. Please try again.");
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to send reset link. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    if (sent) {
        return (
            <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-5 shadow-2xl shadow-primary/10 ring-1 ring-black/[0.03] sm:p-6">
                <div className="mb-4 flex justify-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-success-muted text-success">
                        <CheckCircle2 className="size-7" />
                    </div>
                </div>
                <h2 className="font-heading text-center text-2xl font-bold tracking-tight text-foreground">
                    Check your email
                </h2>
                <p className="mt-3 text-center text-sm leading-relaxed text-muted-foreground">
                    If an account exists for{" "}
                    <span className="font-semibold text-foreground">{email.trim()}</span>, we sent a
                    password reset link. The link expires in 30 minutes.
                </p>
                <p className="mt-3 text-center text-xs text-muted-foreground">
                    Did not receive it? Check spam or try again in a minute.
                </p>
                <Button
                    type="button"
                    variant="outline"
                    size="xl"
                    className="mt-6 w-full gap-2"
                    onClick={() => navigate("/auth/login")}
                >
                    <ArrowLeft className="size-4 shrink-0" />
                    <span>Back to sign in</span>
                </Button>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-5 shadow-2xl shadow-primary/10 ring-1 ring-black/[0.03] sm:p-6">
            <div className="mb-4">
                <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                    Forgot password?
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Enter the email linked to your admin account. We will send you a secure link to
                    reset your password.
                </p>
            </div>

            {error && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-xs font-medium text-destructive animate-in fade-in duration-150">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-destructive" />
                    <span className="flex-1 leading-relaxed">{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <VInputGroup
                    id="forgot_email"
                    name="email"
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError("");
                    }}
                    icon={<Mail className="h-4 w-4 text-muted-foreground" />}
                    autoFocus
                />

                <Button
                    type="submit"
                    variant="brand"
                    size="xl"
                    disabled={loading || !email.trim()}
                    className="group w-full"
                >
                    {loading ? (
                        <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                            <span>Sending link...</span>
                        </>
                    ) : (
                        <>
                            <span>Send reset link</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </>
                    )}
                </Button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
                <Link
                    to="/auth/login"
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                    <ArrowLeft className="size-3.5" />
                    Back to sign in
                </Link>
            </p>
        </div>
    );
}
