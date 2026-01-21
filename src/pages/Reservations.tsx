import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import ReservationTypeSelector from "@/components/ReservationTypeSelector";
import { useTranslation } from "react-i18next";

const Reservations = () => {
  const { t } = useTranslation();
  
  return (
    <div className="min-h-screen">
      <Navigation />
      <PageHero title={t("reservations.title")} />
      <ReservationTypeSelector />
      <Footer />
    </div>
  );
};

export default Reservations;
