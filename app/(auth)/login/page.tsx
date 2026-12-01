import { ThemeToggle } from "@/src/components/shared/theme-toggle";
import { LoginForm } from "@/src/features/auth/login-form";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-1 flex-col items-center justify-center overflow-x-clip bg-background px-4 py-12 text-foreground">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <LoginForm />
    </main>
  );
}
