import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Users, UsersRound } from "lucide-react";
import ReservationForm from "./ReservationForm";
import GroupReservationForm from "./GroupReservationForm";
import { useTranslation } from "react-i18next";

const ReservationTypeSelector = () => {
  const [reservationType, setReservationType] = useState<"normal" | "group" | null>(null);
  const { t } = useTranslation();

  return (
    <section id="reservations" className="py-32 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-center mb-6 text-primary">
          {t("reservation.title")}
        </h2>
        <p className="text-center text-muted-foreground mb-20 max-w-2xl mx-auto text-lg">
          {t("reservation.subtitle")}
        </p>

        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8 mb-16">
          {/* Normal Reservation Card */}
          <div className={`bg-card p-8 rounded-lg border-2 transition-all ${
            reservationType === "normal" 
              ? "border-primary shadow-xl ring-2 ring-primary/20" 
              : "border-border shadow-lg hover:shadow-xl"
          }`}>
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="w-10 h-10 text-primary" />
              </div>
              <div>
                <h3 className="text-2xl font-serif font-bold mb-2">{t("reservation.normal.title")}</h3>
                <p className="text-muted-foreground mb-4">
                  {t("reservation.normal.subtitle")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("reservation.normal.description")}
                </p>
              </div>
              <Button
                onClick={() => setReservationType("normal")}
                className="w-full"
                size="lg"
                variant={reservationType === "normal" ? "default" : "outline"}
              >
                {t("reservation.normal.cta")}
              </Button>
            </div>
          </div>

          {/* Group Reservation Card */}
          <div className={`bg-card p-8 rounded-lg border-2 transition-all ${
            reservationType === "group" 
              ? "border-accent shadow-xl ring-2 ring-accent/20" 
              : "border-border shadow-lg hover:shadow-xl"
          }`}>
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center">
                <UsersRound className="w-10 h-10 text-accent" />
              </div>
              <div>
                <h3 className="text-2xl font-serif font-bold mb-2">{t("reservation.group.title")}</h3>
                <p className="text-muted-foreground mb-4">
                  {t("reservation.group.subtitle")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("reservation.group.description")}
                </p>
              </div>
              <Button
                onClick={() => setReservationType("group")}
                variant={reservationType === "group" ? "secondary" : "outline"}
                className="w-full"
                size="lg"
              >
                {t("reservation.group.cta")}
              </Button>
            </div>
          </div>
        </div>

        {/* Form Section - Appears below selection */}
        {reservationType === "normal" && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-top-4 duration-500">
            <ReservationForm />
          </div>
        )}

        {reservationType === "group" && (
          <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-top-4 duration-500">
            <GroupReservationForm />
          </div>
        )}
      </div>
    </section>
  );
};

export default ReservationTypeSelector;
