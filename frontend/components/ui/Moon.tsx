/** Waiting: the moon goes dark and comes back, for as long as it takes. */
export default function Moon({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative overflow-hidden rounded-full bg-[#f4ffc4] ${className}`}>
      <div className="animate-eclipse absolute inset-0 left-[105%] rounded-full bg-night" />
    </div>
  );
}
