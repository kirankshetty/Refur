import { HeroSection } from "./sections/HeroSection";
import { Monetize } from "./sections/Monetize"
import { Referrer } from "./sections/Referrer";
import { Sponsor } from "./sections/Sponsor";
import { HowitWorks } from "./sections/HowitWorks";
import { GetApp } from "./sections/GetApp";
import { FAQsSection } from "./sections/FAQsSection";
import { Footer } from "./sections/Footer";


export default function Home() {
  return (
    <div className="relative w-screen overflow-y-auto overflow-x-hidden">
      {/* <Navbar /> */}
      <HeroSection />
      <Monetize />
      <Referrer />
      <Sponsor />
      <HowitWorks />
      <GetApp />
      <FAQsSection/>
      <Footer />

    </div>


  );
}
