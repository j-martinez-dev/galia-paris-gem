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
import { Loader2, CalendarIcon } from "lucide-react";
import { format, addDays } from "date-fns";
import { es, fr, enUS } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const groupReservationSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(255),
  phone: z.string().min(10).max(20),
  date: z.string().min(1),
  meal_type: z.string().min(1),
  time_slot: z.string().min(1),
  guests: z.string().min(1),
  occasion: z.string().max(500).optional(),
  arrival_departure_time: z.string().max(500).optional(),
  allergies: z.string().max(1000).optional(),
  flexibility: z.string().max(500).optional(),
  message: z.string().max(1000).optional(),
  hasGiftVoucher: z.string().min(1),
  giftVoucherNumber: z.string().max(100).optional(),
});

type GroupReservationFormData = z.infer<typeof groupReservationSchema>;

const GroupReservationForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [availableDates, setAvailableDates] = useState<Date[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [hasGiftVoucher, setHasGiftVoucher] = useState<string>("no");
  const { toast } = useToast();
  const { t, i18n } = useTranslation();

  const getDateLocale = () => {
    switch (i18n.language) {
      case 'es':
        return es;
      case 'fr':
        return fr;
      case 'en':
        return enUS;
      default:
        return fr;
    }
  };

  const form = useForm<GroupReservationFormData>({
    resolver: zodResolver(groupReservationSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      date: "",
      meal_type: "",
      time_slot: "",
      guests: "",
      occasion: "",
      arrival_departure_time: "",
      allergies: "",
      flexibility: "",
      message: "",
      hasGiftVoucher: "no",
      giftVoucherNumber: "",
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

    while (dates.length < 7 && daysChecked < 30) {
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

  const onSubmit = async (data: GroupReservationFormData) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("group_reservations").insert({
        name: data.name,
        email: data.email,
        phone: data.phone,
        date: data.date,
        meal_type: data.meal_type,
        time_slot: data.time_slot,
        guests: parseInt(data.guests),
        occasion: data.occasion,
        arrival_departure_time: data.arrival_departure_time,
        allergies: data.allergies,
        flexibility: data.flexibility,
        message: data.message,
        has_gift_voucher: data.hasGiftVoucher === "yes",
        gift_voucher_number: data.hasGiftVoucher === "yes" ? data.giftVoucherNumber : null,
      });

      if (error) throw error;

      toast({
        title: t("reservation.group.successTitle"),
        description: t("reservation.group.successDescription"),
      });

      form.reset();
      setSelectedDate("");
      setHasGiftVoucher("no");
    } catch (error) {
      console.error("Erreur lors de la réservation de groupe:", error);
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
    <div className="max-w-3xl mx-auto">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-4 md:space-y-6 bg-card p-4 md:p-10 rounded-lg border border-border shadow-lg"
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
                  <FormLabel>{t("reservation.name")} *</FormLabel>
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
                  <FormLabel>{t("reservation.email")} *</FormLabel>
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
                  <FormLabel>{t("reservation.phone")} *</FormLabel>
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
                  <FormLabel>{t("reservation.guests")} (min 8) *</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min="8"
                      placeholder={t("reservation.guests")}
                      {...field}
                    />
                  </FormControl>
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
                    <FormLabel>{t("reservation.date")} *</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !selectedDate && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {selectedDate
                            ? format(new Date(selectedDate), "PPP", { locale: getDateLocale() })
                            : t("reservation.selectDate")}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={selectedDate ? new Date(selectedDate) : undefined}
                          onSelect={(date) => date && handleDateSelect(date)}
                          disabled={(date) =>
                            date < new Date(new Date().setHours(0, 0, 0, 0))
                          }
                          initialFocus
                          className={cn("p-3 pointer-events-auto")}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="meal_type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("reservation.group.mealType")} *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("reservation.group.mealTypePlaceholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="lunch">{t("reservation.group.lunch")}</SelectItem>
                      <SelectItem value="dinner">{t("reservation.group.dinner")}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="time_slot"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("reservation.group.timeSlot")} *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("reservation.group.timeSlotPlaceholder")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="12:00 - Déjeuner">12:00 - Déjeuner</SelectItem>
                      <SelectItem value="12:30 - Déjeuner">12:30 - Déjeuner</SelectItem>
                      <SelectItem value="19:00 - Dîner ou cocktail, à partir de 19h">
                        19:00 - Dîner ou cocktail, à partir de 19h
                      </SelectItem>
                      <SelectItem value="19:30 - Dîner ou cocktail, à partir de 19h30">
                        19:30 - Dîner ou cocktail, à partir de 19h30
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="md:col-span-2">
              <FormField
                control={form.control}
                name="occasion"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.group.occasion")}</FormLabel>
                    <FormControl>
                      <Input placeholder={t("reservation.group.occasionPlaceholder")} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="md:col-span-2">
              <FormField
                control={form.control}
                name="arrival_departure_time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.group.arrivalTime")}</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t("reservation.group.arrivalTimePlaceholder")}
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="md:col-span-2">
              <FormField
                control={form.control}
                name="allergies"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.group.allergies")}</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t("reservation.group.allergiesPlaceholder")}
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="md:col-span-2">
              <FormField
                control={form.control}
                name="flexibility"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.group.flexibility")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("reservation.group.flexibilityPlaceholder")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="md:col-span-2">
              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("reservation.group.comments")}</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={t("reservation.group.commentsPlaceholder")}
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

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
              t("reservation.group.submitGroup")
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
};

export default GroupReservationForm;
