import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import Contact from "@/components/sections/Contact";
import Courses from "@/components/sections/Courses";
import Faq from "@/components/sections/Faq";
import Hero from "@/components/sections/Hero";
import Pricing from "@/components/sections/Pricing";
import Services from "@/components/sections/Services";
import Stats from "@/components/sections/Stats";
import WhyChoose from "@/components/sections/WhyChoose";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Stats />
        <Services />
        <WhyChoose />
        <Pricing />
        <Courses />
        <Faq />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
