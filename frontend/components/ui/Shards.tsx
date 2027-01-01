import Burst from "./Burst";

/** The landing scene's backdrop: black torn across red, printed dots, and a few turning stars. */
export default function Shards() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden bg-red">
      <div className="halftone absolute inset-0 text-night/35 [mask-image:linear-gradient(200deg,#000,transparent_55%)]" />
      <div className="absolute inset-0 bg-night [clip-path:polygon(0_0,44%_0,31%_19%,39%_31%,22%_52%,35%_66%,18%_82%,27%_100%,0_100%)]" />
      <div className="absolute inset-0 bg-white [clip-path:polygon(44%_0,46%_0,32.5%_19%,41%_31%,23.5%_52%,37%_66%,19.5%_82%,29%_100%,27%_100%,18%_82%,35%_66%,22%_52%,39%_31%,31%_19%)]" />
      <div className="absolute inset-0 bg-night [clip-path:polygon(100%_0,100%_58%,93%_44%,96%_30%,84%_12%,88%_0)]" />
      <Burst className="animate-turn absolute -left-[9vw] -top-[12vw] w-[34vw] text-red" />
      <Burst className="animate-turn absolute bottom-[4vh] left-[44%] hidden w-[11vw] text-night [animation-direction:reverse] sm:block" />
    </div>
  );
}
