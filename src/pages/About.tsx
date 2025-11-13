import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useTranslation } from "react-i18next";
import chefMaximReal from "@/assets/chef-maxim-real.jpg";
import chefMaximSeated from "@/assets/chef-maxim-seated.jpg";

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
            <div className="space-y-6 order-2 md:order-1">
              <p className="text-lg text-foreground/80 leading-relaxed">
                {t("about.block1")}
              </p>
            </div>
            <div className="relative h-[400px] rounded-lg overflow-hidden shadow-xl order-1 md:order-2">
              <img 
                src={chefMaximReal} 
                alt="Chef Maxim Godigna"
                className="w-full h-full object-cover object-center"
                loading="lazy"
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
                src={chefMaximSeated} 
                alt="Chef Maxim Godigna"
                className="w-full h-full object-cover object-center"
                loading="lazy"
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
