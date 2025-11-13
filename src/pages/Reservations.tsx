import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import ReservationTypeSelector from "@/components/ReservationTypeSelector";

const Reservations = () => {
  return (
    <div className="min-h-screen">
      <Navigation />
      
      <div className="pt-32">
        <ReservationTypeSelector />
      </div>

      <Footer />
    </div>
  );
};

export default Reservations;
