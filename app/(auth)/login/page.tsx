import { ThemeToggle } from "@/src/components/shared/theme-toggle";
import { LoginForm } from "@/src/features/auth/login-form";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-1 flex-col items-center justify-center overflow-x-clip bg-background px-4 pt-16 pb-8 text-foreground sm:px-6 sm:py-10 lg:px-8">
      {/* Subtle decorative ambient background shapes adapted for light & dark themes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-28 -left-28 size-80 rounded-full bg-accent/65 dark:bg-primary/6"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-24 -bottom-24 size-72 rounded-full bg-accent/60 dark:bg-primary/6"
      />

      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <div className="relative z-10 flex w-full justify-center">
        <LoginForm />
      </div>
    </main>
  );
}
