import { ThemeToggle } from "@/src/components/shared/theme-toggle";
import { AvatarCustomizer } from "@/src/features/avatar/components/avatar-customizer";

export default function OnboardingPage() {
  return (
    <main className="relative flex min-h-screen flex-1 flex-col items-center justify-center overflow-x-clip bg-background px-4 py-16 text-foreground sm:py-12">
      <div className="absolute top-4 left-4">
        <span className="text-base font-bold tracking-tight text-foreground">
          YOKLAMA
        </span>
      </div>

      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <AvatarCustomizer />
    </main>
  );
}
