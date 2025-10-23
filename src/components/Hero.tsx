import heroImage from "@/assets/hero-restaurant.jpg";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

const Hero = () => {
  const { t } = useTranslation();
  const scrollToReservations = () => {
    const element = document.getElementById("reservations");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="absolute inset-0 bg-background/70" />
      </div>

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto animate-fade-in">
        <h1 className="text-6xl md:text-8xl font-serif font-bold mb-6 text-primary">
          {t("hero.title")}
        </h1>
        <p className="text-2xl md:text-3xl text-foreground font-light mb-3">
          Par Maxim Godigna
        </p>
        <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
          {t("hero.subtitle")}
        </p>
        <Button
          onClick={scrollToReservations}
          size="lg"
          className="bg-accent text-accent-foreground hover:bg-accent/90 text-lg px-10 py-7 shadow-lg hover-scale"
        >
          {t("hero.cta")}
        </Button>
      </div>
    </section>
  );
};

export default Hero;