import { SignIn } from "@clerk/nextjs";
import SiteHeader from "@/components/ui/SiteHeader";

export default function Page() {
  return (
    <>
      <SiteHeader hideLogin />
      <main className="flex flex-col items-center px-4 pb-16 pt-10">
        <SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" fallbackRedirectUrl="/scan" signUpForceRedirectUrl="/onboarding" />
      </main>
    </>
  );
}
