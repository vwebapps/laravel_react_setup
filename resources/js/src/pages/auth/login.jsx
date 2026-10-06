import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuthStore } from "@/store/auth";
import VInputGroup from "@/components/vui/VInputGroup";
import VInputGroupPassword from "@/components/vui/VInputGroupPassword";
import { Button } from "@/components/ui/button";
import { ArrowRight, User, Lock } from "lucide-react";

export default function Login() {
    const navigate = useNavigate();
    const loginAction = useAuthStore((s) => s.login);

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedUsername = username.trim();

        if (!trimmedUsername) {
            setError("Please enter your username.");
            return;
        }
        if (!password) {
            setError("Please enter your password.");
            return;
        }

        setLoading(true);
        setError("");

        try {
            await loginAction({ username: trimmedUsername, password });
            navigate("/auth/dashboard");
        } catch (err) {
            setError(
                err.response?.data?.message || "Invalid username or password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-md rounded-2xl border border-border/70 bg-card p-5 shadow-2xl shadow-primary/10 ring-1 ring-black/[0.03] sm:p-6">
            <div className="mb-4">
                <h2 className="font-heading text-2xl font-bold tracking-tight text-foreground">
                    Sign in
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Use your admin username and password to access the portal.
                </p>
            </div>

            {error && (
                <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-xs font-medium text-destructive animate-in fade-in duration-150">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-destructive" />
                    <span className="flex-1 leading-relaxed">{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
                <VInputGroup
                    id="username"
                    name="username"
                    label="Username"
                    type="text"
                    autoComplete="username"
                    placeholder="Email or registered ID"
                    value={username}
                    onChange={(e) => {
                        setUsername(e.target.value);
                        if (error) setError("");
                    }}
                    icon={<User className="h-4 w-4 text-muted-foreground" />}
                    autoFocus
                />
                
                <VInputGroupPassword
                    id="password"
                    name="password"
                    label="Password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError("");
                    }}
                    icon={<Lock className="h-4 w-4 text-muted-foreground" />}
                />

                <div className="flex justify-end">
                    <Link
                        to="/auth/forgot-password"
                        className="text-xs font-semibold text-primary hover:underline"
                    >
                        Forgot password?
                    </Link>
                </div>

                <Button
                    type="submit"
                    variant="brand"
                    size="xl"
                    disabled={loading || !username.trim() || !password}
                    className="group w-full"
                >
                    {loading ? (
                        <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                            <span>Signing in...</span>
                        </>
                    ) : (
                        <>
                            <span>Sign in</span>
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </>
                    )}
                </Button>
            </form>
        </div>
    );
}
