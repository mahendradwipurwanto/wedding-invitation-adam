import { FloraDefs } from "@/components/Flora";
import { Cover } from "@/components/Cover";
import { InvitationShell } from "@/components/InvitationShell";
import { Hero, Quote, Couple, CountdownSection, Events, WishesSection, Closing } from "@/components/Sections";
import { wedding } from "@/lib/wedding";

export default function Page() {
  return (
    <>
      <FloraDefs />
      <InvitationShell cover={<Cover />} musicSrc={wedding.music}>
        <Hero />
        <Quote />
        <Couple />
        <CountdownSection />
        <Events />
        <WishesSection />
        <Closing />
      </InvitationShell>
    </>
  );
}
