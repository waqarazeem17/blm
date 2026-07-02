import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Courses from "@/components/sections/Courses";
import Cta from "@/components/sections/Cta";
import Faq from "@/components/sections/Faq";
import Hero from "@/components/sections/Hero";
import HowItWorks from "@/components/sections/HowItWorks";
import LiveMarkets from "@/components/sections/LiveMarkets";
import Pricing from "@/components/sections/Pricing";
import Services from "@/components/sections/Services";
import Stats from "@/components/sections/Stats";
import WhyChoose from "@/components/sections/WhyChoose";
import ScrollProgress from "@/components/ui/ScrollProgress";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Services />
        <WhyChoose />
        <Stats />
        <Courses />
        <Pricing />
        <HowItWorks />
        <LiveMarkets />
        <Faq />
        <Contact />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
