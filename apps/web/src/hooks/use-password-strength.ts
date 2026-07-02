import { useMemo } from "react";

export interface PasswordRule {
    label: string;
    met: boolean;
}

export interface PasswordStrength {
    score: number;
    label: string;
    color: string;
    rules: PasswordRule[];
}

export function usePasswordStrength(password: string): PasswordStrength {
    return useMemo(() => {
        const rules: PasswordRule[] = [
            { label: "At least 8 characters", met: password.length >= 8 },
            { label: "One uppercase letter (A–Z)", met: /[A-Z]/.test(password) },
            { label: "One lowercase letter (a–z)", met: /[a-z]/.test(password) },
            { label: "One number (0–9)", met: /\d/.test(password) },
            { label: "One special character (!@#$…)", met: /[^A-Za-z0-9]/.test(password) },
        ];

        const metCount = rules.filter((r) => r.met).length;

        const levels = [
            { score: 0, label: "Too weak", color: "bg-destructive" },
            { score: 1, label: "Weak", color: "bg-destructive" },
            { score: 2, label: "Fair", color: "bg-yellow-500" },
            { score: 3, label: "Good", color: "bg-blue-500" },
            { score: 4, label: "Strong", color: "bg-success" },
        ];

        const level = levels[Math.min(metCount, 4)];

        return { ...level, rules };
    }, [password]);
}
