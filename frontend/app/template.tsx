/** Remounts on every navigation, so the slashes sweep across as the next page slides in. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        <div className="animate-wipe absolute -inset-y-4 left-0 w-full border-l-[3vw] border-night bg-red" />
      </div>
    </>
  );
}
