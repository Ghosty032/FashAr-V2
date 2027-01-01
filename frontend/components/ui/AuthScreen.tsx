import Burst from "./Burst";
import Ransom from "./Ransom";
import SiteHeader from "./SiteHeader";

/** The sign-in and sign-up pages. Clerk draws the form; the `.auth` rules in globals.css restyle it. */
export default function AuthScreen({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader hideLogin />
      <main className="auth relative isolate flex flex-col items-center overflow-x-clip px-5 pb-16 pt-10">
        <Burst className="animate-turn absolute left-1/2 top-0 -z-10 w-[62rem] max-w-none -translate-x-1/2 text-red" />
        {/* Clerk's own title is the page's heading, and it changes with each step. */}
        <p aria-hidden="true" className="animate-enter mb-7 text-[min(13vw,4.2rem)] leading-none"><Ransom>{title}</Ransom></p>
        {children}
      </main>
    </>
  );
}
