import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import GalleryWithFallback from "@/components/GalleryWithFallback";
import { useTranslation } from "react-i18next";

const Gallery = () => {
  const { t } = useTranslation();
  
  return (
    <div className="min-h-screen">
      <Navigation />
      <PageHero title={t("gallery.title")} />
      <GalleryWithFallback />
      <Footer />
    </div>
  );
};

export default Gallery;
