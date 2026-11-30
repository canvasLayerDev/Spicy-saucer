import { Hero } from "@/components/home/Hero";
import { Lineup } from "@/components/home/Lineup";
import { HouseRules } from "@/components/home/HouseRules";
import { TapeTable } from "@/components/home/TapeTable";
import { PairingPicker } from "@/components/home/PairingPicker";
import { BundleBand } from "@/components/home/BundleBand";

export default function HomePage() {
  return (
    <main>
      <Hero />
      <Lineup />
      <HouseRules />
      <TapeTable />
      <PairingPicker />
      <BundleBand />
    </main>
  );
}
