import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "react-i18next";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, CalendarIcon } from "lucide-react";
import { format, addDays } from "date-fns";
import { es, fr, enUS } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const reservationSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(255),
  phone: z.string().min(10).max(20),
  date: z.string().min(1),
  time: z.string().min(1),
  guests: z.string().min(1),
  message: z.string().max(1000).optional(),
  hasGiftVoucher: z.string().min(1),
  giftVoucherNumber: z.string().max(100).optional(),
});

type ReservationFormData = z.infer<typeof reservationSchema>;

const ReservationForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableDates, setAvailableDates] = useState<Date[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [hasGiftVoucher, setHasGiftVoucher] = useState<string>("no");
  const { toast } = useToast();
  const { t, i18n } = useTranslation();

  const getDateLocale = () => {
    switch (i18n.language) {
      case "es":
        return es;
      case "fr":
        return fr;
      case "en":
        return enUS;
      default:
        return fr;
    }
  };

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
      hasGiftVoucher: "no",
      giftVoucherNumber: "",
    },
  });

  useEffect(() => {
    fetchAvailableDates();
  }, []);

  const fetchAvailableDates = async () => {
    const { data: openingHours } = await supabase.from("opening_hours").select("*");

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

  const generateTimeSlots = (startTime: string, endTime: string, maxTime: string): string[] => {
    const slots: string[] = [];
    const [startHour, startMinute] = startTime.split(":").map(Number);
    const [endHour, endMinute] = endTime.split(":").map(Number);
    const [maxHour, maxMinute] = maxTime.split(":").map(Number);

    let currentHour = startHour;
    let currentMinute = startMinute;

    // Use the earliest end time between endTime and maxTime
    const effectiveEndHour = Math.min(endHour, maxHour);
    const effectiveEndMinute =
      endHour === maxHour ? Math.min(endMinute, maxMinute) : endHour < maxHour ? endMinute : maxMinute;

    while (
      currentHour < effectiveEndHour ||
      (currentHour === effectiveEndHour && currentMinute <= effectiveEndMinute)
    ) {
      slots.push(`${String(currentHour).padStart(2, "0")}:${String(currentMinute).padStart(2, "0")}`);

      currentMinute += 15;
      if (currentMinute >= 60) {
        currentMinute = 0;
        currentHour++;
      }
    }

    return slots;
  };

  const handleDateSelect = async (date: Date) => {
    const formattedDate = format(date, "yyyy-MM-dd");
    setSelectedDate(formattedDate);
    setSelectedTime("");
    form.setValue("date", formattedDate);
    form.setValue("time", "");

    // Get opening hours for this day of week
    const dayOfWeek = date.getDay();
    const { data: openingHours } = await supabase
      .from("opening_hours")
      .select("*")
      .eq("day_of_week", dayOfWeek)
      .single();

    if (openingHours && !openingHours.is_closed) {
      const slots: string[] = [];

      // Add lunch slots (max 13:30)
      if (!openingHours.is_lunch_closed && openingHours.lunch_open_time && openingHours.lunch_close_time) {
        slots.push(...generateTimeSlots(openingHours.lunch_open_time, openingHours.lunch_close_time, "13:30"));
      }

      // Add dinner slots (max 20:30)
      if (!openingHours.is_dinner_closed && openingHours.dinner_open_time && openingHours.dinner_close_time) {
        slots.push(...generateTimeSlots(openingHours.dinner_open_time, openingHours.dinner_close_time, "20:30"));
      }

      // Filter out past time slots if the selected date is today
      const now = new Date();
      const isToday = format(date, "yyyy-MM-dd") === format(now, "yyyy-MM-dd");

      if (isToday) {
        const currentHour = now.getHours();
        const currentMinute = now.getMinutes();

        const filteredSlots = slots.filter((slot) => {
          const [slotHour, slotMinute] = slot.split(":").map(Number);
          return slotHour > currentHour || (slotHour === currentHour && slotMinute > currentMinute);
        });

        setAvailableTimeSlots(filteredSlots);
      } else {
        setAvailableTimeSlots(slots);
      }
    }
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    form.setValue("time", time);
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
        has_gift_voucher: data.hasGiftVoucher === "yes",
        gift_voucher_number: data.hasGiftVoucher === "yes" ? data.giftVoucherNumber : null,
      });

      if (error) throw error;

      toast({
        title: "Réservation envoyée !",
        description: "Nous vous confirmerons votre réservation par email.",
      });

      form.reset();
      setHasGiftVoucher("no");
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

  return (
    <div className="container mx-auto px-4">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="max-w-2xl mx-auto space-y-4 md:space-y-6 bg-card p-4 md:p-10 rounded-lg border border-border shadow-lg"
        >
          <div className="space-y-4 md:space-y-6">
            <FormField
              control={form.control}
              name="hasGiftVoucher"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("reservation.hasGiftVoucher")}</FormLabel>
                  <Select
                    onValueChange={(value) => {
                      field.onChange(value);
                      setHasGiftVoucher(value);
                      if (value === "no") {
                        form.setValue("giftVoucherNumber", "");
                      }
                    }}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("reservation.hasGiftVoucher")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="yes">{t("reservation.yes")}</SelectItem>
                      <SelectItem value="no">{t("reservation.no")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {hasGiftVoucher === "yes" && (
              <FormField
                control={form.control}
                name="giftVoucherNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.giftVoucherNumber")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("reservation.giftVoucherNumber")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4 md:gap-6">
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
                          {num} {num === 1 ? "persona" : "personas"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">{t("reservation.guestsNote")}</p>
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
                    <div className="flex gap-1 md:gap-2 flex-wrap">
                      {availableDates.map((date, index) => (
                        <Button
                          key={index}
                          type="button"
                          variant={selectedDate === format(date, "yyyy-MM-dd") ? "default" : "outline"}
                          onClick={() => handleDateSelect(date)}
                          className="flex-1 min-w-[70px]"
                        >
                          <div className="text-center">
                            <div className="font-semibold text-xs md:text-sm">
                              {format(date, "EEE", { locale: getDateLocale() })}
                            </div>
                            <div className="text-xs">{format(date, "dd MMM", { locale: getDateLocale() })}</div>
                          </div>
                        </Button>
                      ))}
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button type="button" variant="outline" className="flex-1">
                            <CalendarIcon className="h-4 w-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={selectedDate ? new Date(selectedDate) : undefined}
                            onSelect={(date) => date && handleDateSelect(date)}
                            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                            initialFocus
                            className={cn("p-3 pointer-events-auto")}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="md:col-span-2">
              <FormField
                control={form.control}
                name="time"
                render={() => (
                  <FormItem>
                    <FormLabel>{t("reservation.time")}</FormLabel>
                    {selectedDate ? (
                      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                        {availableTimeSlots.map((time) => (
                          <Button
                            key={time}
                            type="button"
                            variant={selectedTime === time ? "default" : "outline"}
                            onClick={() => handleTimeSelect(time)}
                            className="h-auto py-2 text-xs md:text-sm"
                          >
                            {time}
                          </Button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">{t("reservation.selectDate")}</p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("reservation.message")}</FormLabel>
                <FormControl>
                  <Textarea placeholder={t("reservation.message")} className="resize-none" {...field} />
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
  );
};

export default ReservationForm;
