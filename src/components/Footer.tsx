import { MapPin, Phone, Mail, Clock, Instagram } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface OpeningHour {
  day_of_week: number;
  is_closed: boolean;
  is_lunch_closed: boolean;
  is_dinner_closed: boolean;
  lunch_open_time: string | null;
  lunch_close_time: string | null;
  dinner_open_time: string | null;
  dinner_close_time: string | null;
}

const DAYS = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];

const Footer = () => {
  const { t } = useTranslation();
  const [openingHours, setOpeningHours] = useState<OpeningHour[]>([]);

  useEffect(() => {
    fetchOpeningHours();
  }, []);

  const fetchOpeningHours = async () => {
    const { data, error } = await supabase
      .from("opening_hours")
      .select("*")
      .order("day_of_week", { ascending: true });

    if (!error && data) {
      setOpeningHours(data);
    }
  };

  const formatTime = (time: string | null) => {
    if (!time) return "";
    return time.substring(0, 5); // Remove seconds
  };

  return (
    <footer className="bg-background border-t border-border py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-2xl font-serif font-bold text-primary mb-4">Galia</h3>
            <p className="text-muted-foreground leading-relaxed">
              {t("footer.description")}
            </p>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-foreground mb-4">Contact</h4>
            <div className="space-y-3 text-muted-foreground">
              <div className="flex items-start">
                <MapPin className="w-5 h-5 mr-2 mt-1 flex-shrink-0" />
                <span>{t("footer.address")}</span>
              </div>
              <div className="flex items-center">
                <Phone className="w-5 h-5 mr-2 flex-shrink-0" />
                <a href={`tel:${t("footer.phone").replace(/\s/g, '')}`} className="hover:text-primary transition-colors">
                  {t("footer.phone")}
                </a>
              </div>
              <div className="flex items-center">
                <Mail className="w-5 h-5 mr-2 flex-shrink-0" />
                <a href={`mailto:${t("footer.email")}`} className="hover:text-primary transition-colors">
                  {t("footer.email")}
                </a>
              </div>
              <div className="flex items-center">
                <Instagram className="w-5 h-5 mr-2 flex-shrink-0" />
                <a 
                  href="https://www.instagram.com/godigna_chef/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-primary transition-colors"
                >
                  @godigna_chef
                </a>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold text-foreground mb-4">{t("footer.hours")}</h4>
            <div className="space-y-1.5 text-muted-foreground text-sm">
              <div className="flex items-start">
                <Clock className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  {openingHours.length > 0 ? (
                    openingHours.map((hour) => (
                      <div key={hour.day_of_week} className="flex gap-2">
                        <span className="font-medium w-8">{DAYS[hour.day_of_week]}:</span>
                        {hour.is_closed ? (
                          <span className="text-muted-foreground/70">Fermé</span>
                        ) : (
                          <div className="space-y-0.5">
                            {!hour.is_lunch_closed && hour.lunch_open_time && hour.lunch_close_time && (
                              <div>
                                {formatTime(hour.lunch_open_time)}-{formatTime(hour.lunch_close_time)}
                                {(!hour.is_dinner_closed && hour.dinner_open_time && hour.dinner_close_time) && ", "}
                                {!hour.is_dinner_closed && hour.dinner_open_time && hour.dinner_close_time && (
                                  <span>{formatTime(hour.dinner_open_time)}-{formatTime(hour.dinner_close_time)}</span>
                                )}
                              </div>
                            )}
                            {hour.is_lunch_closed && !hour.is_dinner_closed && hour.dinner_open_time && hour.dinner_close_time && (
                              <div>
                                {formatTime(hour.dinner_open_time)}-{formatTime(hour.dinner_close_time)}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div>
                      <p>{t("footer.lunch")}</p>
                      <p>{t("footer.dinner")}</p>
                      <p className="mt-2 text-sm">{t("footer.closed")}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-8 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Restaurant Galia. {t("footer.rights")}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
