import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ReservationTypeSelector from "@/components/ReservationTypeSelector";
import { useTranslation } from "react-i18next";

const Reservations = () => {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen">
      <Navigation />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-background to-accent/5">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-center text-foreground mb-4">
            {t("reservation.title")}
          </h1>
        </div>
      </section>

      {/* Reservation Content */}
      <section className="py-16">
        <ReservationTypeSelector />
      </section>

      <Footer />
    </div>
  );
};

export default Reservations;
