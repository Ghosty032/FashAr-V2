import { SignUp } from "@clerk/nextjs";
import AuthScreen from "@/components/ui/AuthScreen";

export default function Page() {
  return (
    <AuthScreen title="Join in">
      <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" forceRedirectUrl="/onboarding" />
    </AuthScreen>
  );
}
