import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "react-i18next";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { format, addDays } from "date-fns";
import { es } from "date-fns/locale";

const reservationSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(255),
  phone: z.string().min(10).max(20),
  date: z.string().min(1),
  time: z.string().min(1),
  guests: z.string().min(1),
  message: z.string().max(1000).optional(),
});

type ReservationFormData = z.infer<typeof reservationSchema>;

const ReservationForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableDates, setAvailableDates] = useState<Date[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm<ReservationFormData>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      date: "",
      time: "",
      guests: "",
      message: "",
    },
  });

  useEffect(() => {
    fetchAvailableDates();
  }, []);

  const fetchAvailableDates = async () => {
    const { data: openingHours } = await supabase
      .from("opening_hours")
      .select("*");

    const dates: Date[] = [];
    let currentDate = new Date();
    let daysChecked = 0;

    while (dates.length < 3 && daysChecked < 14) {
      const dayOfWeek = currentDate.getDay();
      const hour = openingHours?.find((h) => h.day_of_week === dayOfWeek);

      if (hour && !hour.is_closed) {
        dates.push(new Date(currentDate));
      }

      currentDate = addDays(currentDate, 1);
      daysChecked++;
    }

    setAvailableDates(dates);
  };

  const handleDateSelect = (date: Date) => {
    const formattedDate = format(date, "yyyy-MM-dd");
    setSelectedDate(formattedDate);
    form.setValue("date", formattedDate);
  };

  const onSubmit = async (data: ReservationFormData) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("reservations").insert({
        name: data.name,
        email: data.email,
        phone: data.phone,
        date: data.date,
        time: data.time,
        guests: parseInt(data.guests),
        message: data.message,
      });

      if (error) throw error;

      toast({
        title: "Réservation envoyée !",
        description: "Nous vous confirmerons votre réservation par email.",
      });

      form.reset();
    } catch (error) {
      console.error("Erreur lors de la réservation:", error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue. Veuillez réessayer.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const timeSlots = [
    "12:00", "12:30", "13:00", "13:30", "14:00",
    "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"
  ];

  return (
    <section id="reservations" className="py-32 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="text-5xl md:text-6xl font-serif font-bold text-center mb-6 text-primary">
          {t("reservation.title")}
        </h2>
        <p className="text-center text-muted-foreground mb-20 max-w-2xl mx-auto text-lg">
          Réservez votre table pour une expérience gastronomique inoubliable
        </p>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="max-w-2xl mx-auto space-y-6 bg-card p-10 rounded-lg border border-border shadow-lg"
          >
            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.name")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("reservation.name")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.email")}</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder={t("reservation.email")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.phone")}</FormLabel>
                    <FormControl>
                      <Input type="tel" placeholder={t("reservation.phone")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="guests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.guests")}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t("reservation.guests")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                          <SelectItem key={num} value={num.toString()}>
                            {num}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="md:col-span-2">
                <FormField
                  control={form.control}
                  name="date"
                  render={() => (
                    <FormItem>
                      <FormLabel>{t("reservation.date")}</FormLabel>
                      <div className="flex gap-2">
                        {availableDates.map((date, index) => (
                          <Button
                            key={index}
                            type="button"
                            variant={selectedDate === format(date, "yyyy-MM-dd") ? "default" : "outline"}
                            onClick={() => handleDateSelect(date)}
                            className="flex-1"
                          >
                            <div className="text-center">
                              <div className="font-semibold">
                                {format(date, "EEE", { locale: es })}
                              </div>
                              <div className="text-sm">
                                {format(date, "dd MMM", { locale: es })}
                              </div>
                            </div>
                          </Button>
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.time")}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t("reservation.time")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timeSlots.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("reservation.message")}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={t("reservation.message")}
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
              size="lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("reservation.submitting")}
                </>
              ) : (
                t("reservation.submit")
              )}
            </Button>
          </form>
        </Form>
      </div>
    </section>
  );
};

export default ReservationForm;
