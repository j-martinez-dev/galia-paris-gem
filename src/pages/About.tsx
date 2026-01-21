import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { useTranslation } from "react-i18next";
import chefMaximReal from "@/assets/chef-maxim-real.jpg";
import chefMaximSeated from "@/assets/chef-maxim-seated.jpg";

const About = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen">
      <Navigation />

      <PageHero title={t("about.title")} />

      {/* First Block */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <p className="text-lg text-foreground/80 leading-relaxed">{t("about.block1")}</p>
            </div>
            <div className="relative h-[400px] rounded-lg overflow-hidden shadow-xl order-1 md:order-2">
              <img
                src={chefMaximSeated}
                alt="Chef Maxim Godigna"
                className="w-full h-full object-cover object-[25%_25%]"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Second Block */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="relative h-[400px] rounded-lg overflow-hidden shadow-xl order-1">
              <img
                src={chefMaximReal}
                alt="Chef Maxim Godigna"
                className="w-full h-full object-cover object-top"
                loading="lazy"
              />
            </div>
            <div className="space-y-6 order-2">
              <p className="text-lg text-foreground/80 leading-relaxed">{t("about.block2")}</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
