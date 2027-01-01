import { SignUp } from "@clerk/nextjs";
import SiteHeader from "@/components/ui/SiteHeader";

export default function Page() {
  return (
    <>
      <SiteHeader hideLogin />
      <main className="flex flex-col items-center px-4 pb-16 pt-10">
        <SignUp routing="path" path="/sign-up" signInUrl="/sign-in" forceRedirectUrl="/onboarding" />
      </main>
    </>
  );
}
