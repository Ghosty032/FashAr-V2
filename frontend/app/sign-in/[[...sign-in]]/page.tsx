import { SignIn } from "@clerk/nextjs";
import AuthScreen from "@/components/ui/AuthScreen";

export default function Page() {
  return (
    <AuthScreen title="Suit up">
      <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" fallbackRedirectUrl="/scan" signUpForceRedirectUrl="/onboarding" />
    </AuthScreen>
  );
}
