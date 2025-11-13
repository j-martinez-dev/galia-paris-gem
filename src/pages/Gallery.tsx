import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import GalleryWithFallback from "@/components/GalleryWithFallback";

const Gallery = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      <div className="pt-20">
        <GalleryWithFallback />
      </div>
      <Footer />
    </div>
  );
};

export default Gallery;
