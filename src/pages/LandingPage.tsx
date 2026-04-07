import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import HeroSection from '../components/sections/HeroSection';
import ServicesSection from '../components/sections/ServicesSection';
import AboutSection from '../components/sections/AboutSection';
import ValuesSection from '../components/sections/ValuesSection';
import ContactSection from '../components/sections/ContactSection';
import SEO from '../components/seo/SEO';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <SEO />
      <Header />
      <main>
        <HeroSection />
        <ServicesSection />
        <AboutSection />
        <ValuesSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
