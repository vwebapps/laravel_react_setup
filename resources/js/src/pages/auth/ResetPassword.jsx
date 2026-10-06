import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import VInputGroupPassword from "@/components/vui/VInputGroupPassword";
import { Button } from "@/components/ui/button";
import { cn } from "cn";
import axios from "@/services/axios";
import {
    ArrowRight,
    Lock,
    CheckCircle2,
    Circle,
    AlertTriangle,
    ArrowLeft,
} from "lucide-react";

const PASSWORD_RULES = [
    {
        id: "min",
        label: "At least 8 characters",
        test: (p) => p.length >= 8,
    },
    {
        id: "upper",
        label: "One uppercase letter (A–Z)",
        test: (p) => /[A-Z]/.test(p),
    },
    {
        id: "lower",
        label: "One lowercase letter (a–z)",
        test: (p) => /[a-z]/.test(p),
    },
    {
        id: "number",
        label: "One number (0–9)",
        test: (p) => /[0-9]/.test(p),
    },
    {
        id: "special",
        label: "One special character (!@#$…)",
        test: (p) => /[^A-Za-z0-9]/.test(p),
    },
];

function apiBase() {
    return window.auth?.apiUrl?.replace(/\/$/, "") || "";
}

export default function ResetPassword() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const email = searchParams.get("email")?.trim() || "";
    const token = searchParams.get("token")?.trim() || "";

    const [linkState, setLinkState] = useState("checking"); // checking | valid | invalid
    const [password, setPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    const ruleResults = useMemo(
        () => PASSWORD_RULES.map((rule) => ({ ...rule, met: rule.test(password) })),
        [password]
    );

    const allRulesMet = ruleResults.every((r) => r.met);
    const passwordsMatch =
        passwordConfirmation.length > 0 && password === passwordConfirmation;

    useEffect(() => {
        if (!email || !token) {
            setLinkState("invalid");
            return;
        }

        let cancelled = false;

        (async () => {
            try {
                const res = await axios.post(`${apiBase()}/api/admin/validate-reset-link`, {
                    email,
                    token,
                });
                if (cancelled) return;
                if (res.data?.code === 200) {
                    setLinkState("valid");
                } else {
                    setLinkState("invalid");
                }
            } catch {
                if (!cancelled) setLinkState("invalid");
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [email, token]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setFieldErrors({});

        if (!allRulesMet) {
            setError("Please meet all password requirements.");
            return;
        }
        if (password !== passwordConfirmation) {
            setError("Password and confirmation do not match.");
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post(`${apiBase()}/api/admin/confirm-reset`, {
                email,
                token,
                password,
                password_confirmation: passwordConfirmation,
            });

            if (res.data?.code === 200) {
                setDone(true);
            } else {
                setError(res.data?.message || "Unable to reset password.");
                if (res.data?.data && typeof res.data.data === "object") {
                    setFieldErrors(res.data.data);
                }
            }
        } catch (err) {
            const data = err.response?.data;
            setError(data?.message || "Unable to reset password. The link may have expired.");
            if (data?.data && typeof data.data === "object") {
                setFieldErrors(data.data);
            }
        } finally {
            setLoading(false);
        }
    };

    if (linkState === "checking") {
        return (
            <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-8 text-center shadow-2xl shadow-primary/10">
                <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-sm text-muted-foreground">Verifying reset link…</p>
            </div>
        );
    }

    if (linkState === "invalid") {
        return (
            <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-5 sm:p-6 shadow-2xl shadow-primary/10">
                <div className="mb-4 flex justify-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
                        <AlertTriangle className="size-7" />
                    </div>
                </div>
                <h2 className="font-heading text-center text-xl font-bold text-foreground">
                    Invalid or expired link
                </h2>
                <p className="mt-2 text-center text-sm text-muted-foreground">
                    This password reset link is invalid or has expired. Request a new link from the
                    forgot password page.
                </p>
                <Button
                    type="button"
                    variant="brand"
                    size="xl"
                    className="mt-6 w-full gap-2"
                    onClick={() => navigate("/auth/forgot-password")}
                >
                    Request new link
                </Button>
                <p className="mt-4 text-center text-sm">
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

    if (done) {
        return (
            <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-5 sm:p-6 shadow-2xl shadow-primary/10">
                <div className="mb-4 flex justify-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-success-muted text-success">
                        <CheckCircle2 className="size-7" />
                    </div>
                </div>
                <h2 className="font-heading text-center text-2xl font-bold text-foreground">
                    Password updated
                </h2>
                <p className="mt-2 text-center text-sm text-muted-foreground">
                    Your password has been reset. You can now sign in with your new password.
                </p>
                <Button
                    type="button"
                    variant="brand"
                    size="xl"
                    className="mt-6 w-full gap-2"
                    onClick={() => navigate("/auth/login")}
                >
                    <span>Go to sign in</span>
                    <ArrowRight className="size-4 shrink-0" />
                </Button>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-5 shadow-2xl shadow-primary/10 ring-1 ring-black/[0.03] sm:p-6">
            <div className="mb-4">
                <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                    Set new password
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Choose a strong password for{" "}
                    <span className="font-medium text-foreground">{email}</span>.
                </p>
            </div>

            {error && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-xs font-medium text-destructive">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-destructive" />
                    <span className="flex-1 leading-relaxed">{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <VInputGroupPassword
                    id="new_password"
                    name="password"
                    label="New password"
                    autoComplete="new-password"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError("");
                    }}
                    icon={<Lock className="h-4 w-4 text-muted-foreground" />}
                    error={fieldErrors.password}
                />

                <VInputGroupPassword
                    id="confirm_password"
                    name="password_confirmation"
                    label="Confirm password"
                    autoComplete="new-password"
                    placeholder="Re-enter new password"
                    value={passwordConfirmation}
                    onChange={(e) => {
                        setPasswordConfirmation(e.target.value);
                        if (error) setError("");
                    }}
                    icon={<Lock className="h-4 w-4 text-muted-foreground" />}
                    error={
                        fieldErrors.password_confirmation ||
                        (passwordConfirmation && !passwordsMatch
                            ? "Passwords do not match"
                            : undefined)
                    }
                />

                <ul className="space-y-2 rounded-xl border border-border/80 bg-muted/20 px-3.5 py-3">
                    {ruleResults.map((rule) => (
                        <li
                            key={rule.id}
                            className={cn(
                                "flex items-center gap-2 text-xs transition-colors",
                                rule.met ? "font-medium text-success" : "text-muted-foreground"
                            )}
                        >
                            {rule.met ? (
                                <CheckCircle2 className="size-4 shrink-0 text-success" />
                            ) : (
                                <Circle className="size-4 shrink-0 text-muted-foreground/50" />
                            )}
                            <span>{rule.label}</span>
                        </li>
                    ))}
                </ul>

                <Button
                    type="submit"
                    variant="brand"
                    size="xl"
                    disabled={
                        loading ||
                        !allRulesMet ||
                        !passwordsMatch ||
                        !password ||
                        !passwordConfirmation
                    }
                    className="group w-full gap-2"
                >
                    {loading ? (
                        <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                            <span>Updating…</span>
                        </>
                    ) : (
                        <>
                            <span>Reset password</span>
                            <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" />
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
