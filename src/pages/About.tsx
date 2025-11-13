import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useTranslation } from "react-i18next";
import galiaCooking from "@/assets/galia-cooking.jpg";
import galiaDishes from "@/assets/galia-dishes.jpg";

const About = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen">
      <Navigation />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-background to-accent/5">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-center text-foreground mb-4">
            {t("about.title")}
          </h1>
        </div>
      </section>

      {/* First Block */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <p className="text-lg text-foreground/80 leading-relaxed">
                {t("about.block1")}
              </p>
            </div>
            <div className="relative h-[400px] rounded-lg overflow-hidden shadow-xl">
              <img 
                src={galiaCooking} 
                alt="Chef Maxim Godigna cooking with flames"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Second Block */}
      <section className="py-16 bg-accent/5">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative h-[400px] rounded-lg overflow-hidden shadow-xl md:order-first order-last">
              <img 
                src={galiaDishes} 
                alt="Chef presenting signature dishes"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-6">
              <p className="text-lg text-foreground/80 leading-relaxed">
                {t("about.block2")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
