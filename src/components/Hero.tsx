import heroImage from "@/assets/hero-restaurant.jpg";
import { Button } from "@/components/ui/button";

const Hero = () => {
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
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background/80" />
      </div>

      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 text-foreground">
          Restaurant <span className="text-accent">Galia</span>
        </h1>
        <p className="text-xl md:text-2xl text-muted-foreground mb-4">
          Par Maxim Godigna
        </p>
        <p className="text-lg md:text-xl text-foreground/80 mb-8 max-w-2xl mx-auto">
          Une fusion franco-sud-américaine où tradition et exotisme se rencontrent
        </p>
        <Button
          onClick={scrollToReservations}
          size="lg"
          className="bg-accent text-accent-foreground hover:bg-accent/90 text-lg px-8 py-6"
        >
          Réserver une table
        </Button>
      </div>
    </section>
  );
};

export default Hero;