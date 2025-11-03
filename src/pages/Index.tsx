import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import ChefSection from "@/components/ChefSection";
import MenuSection from "@/components/MenuSection";
import Distinctions from "@/components/Distinctions";
import GalleryWithFallback from "@/components/GalleryWithFallback";
import ReservationTypeSelector from "@/components/ReservationTypeSelector";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <Hero />
      <ChefSection />
      <MenuSection />
      <Distinctions />
      <GalleryWithFallback />
      <ReservationTypeSelector />
      <Footer />
    </div>
  );
};

export default Index;