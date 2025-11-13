import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, LogOut, Download, CalendarIcon } from "lucide-react";
import { Session } from "@supabase/supabase-js";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es, fr, enUS } from "date-fns/locale";
import { useTranslation } from "react-i18next";

interface GroupReservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  meal_type: string;
  time_slot: string;
  guests: number;
  occasion: string | null;
  arrival_departure_time: string | null;
  allergies: string | null;
  flexibility: string | null;
  message: string | null;
  status: string;
  created_at: string;
  has_gift_voucher?: boolean;
  gift_voucher_number?: string | null;
}

const AdminGroupReservations = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [reservations, setReservations] = useState<GroupReservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const navigate = useNavigate();
  const { toast } = useToast();
  const { i18n } = useTranslation();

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

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/admin");
        return;
      }
      setSession(session);
      fetchReservations();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) {
        navigate("/admin");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchReservations = async () => {
    try {
      const { data, error } = await supabase
        .from("group_reservations")
        .select("*")
        .order("date", { ascending: true })
        .order("created_at", { ascending: false });

      if (error) throw error;
      setReservations(data || []);
    } catch (error) {
      console.error("Error fetching group reservations:", error);
      toast({
        title: "Error",
        description: "No se pudieron cargar las reservaciones de grupo",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateReservationStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from("group_reservations")
        .update({ status })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Estado actualizado",
        description: "El estado de la reservación ha sido actualizado",
      });

      fetchReservations();
    } catch (error) {
      console.error("Error updating reservation status:", error);
      toast({
        title: "Error",
        description: "No se pudo actualizar el estado",
        variant: "destructive",
      });
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/admin");
  };

  const filteredReservations = reservations.filter((reservation) => {
    const reservationDate = new Date(reservation.date);
    return reservationDate.toDateString() === selectedDate.toDateString();
  });

  const exportToCSV = () => {
    const headers = [
      "Nombre",
      "Email",
      "Teléfono",
      "Fecha",
      "Tipo",
      "Horario",
      "Personas",
      "Bon Cadeau",
      "N° Bon",
      "Ocasión",
      "Llegada/Salida",
      "Alergias",
      "Flexibilidad",
      "Mensaje",
      "Estado",
    ];
    const rows = filteredReservations.map((r) => [
      r.name,
      r.email,
      r.phone,
      format(new Date(r.date), "P", { locale: getDateLocale() }),
      r.meal_type === "lunch" ? "Almuerzo" : "Cena",
      r.time_slot,
      r.guests.toString(),
      r.has_gift_voucher ? "Oui" : "Non",
      r.gift_voucher_number || "",
      r.occasion || "",
      r.arrival_departure_time || "",
      r.allergies || "",
      r.flexibility || "",
      r.message || "",
      r.status,
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `reservaciones_grupo_${format(selectedDate, "yyyy-MM-dd")}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-serif font-bold text-foreground">
              Panel de Administración
            </h1>
            <p className="text-muted-foreground mt-2">
              Gestionando como {session?.user?.email}
            </p>
          </div>
          <Button onClick={handleSignOut} variant="outline">
            <LogOut className="w-4 h-4 mr-2" />
            Cerrar sesión
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Button
            variant="outline"
            onClick={() => navigate("/admin/dashboard")}
            className="h-auto py-6"
          >
            <div className="text-center">
              <div className="text-lg font-semibold">Reservaciones</div>
              <div className="text-sm text-muted-foreground">Normales</div>
            </div>
          </Button>
          <Button
            variant="default"
            onClick={() => navigate("/admin/group-reservations")}
            className="h-auto py-6"
          >
            <div className="text-center">
              <div className="text-lg font-semibold">Reservaciones</div>
              <div className="text-sm">de Grupo</div>
            </div>
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/admin/menu")}
            className="h-auto py-6"
          >
            <div className="text-center">
              <div className="text-lg font-semibold">Menú</div>
            </div>
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate("/admin/gallery")}
            className="h-auto py-6"
          >
            <div className="text-center">
              <div className="text-lg font-semibold">Galería</div>
            </div>
          </Button>
        </div>

        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-semibold text-foreground mb-2">
              Réservations de Groupe
            </h2>
            <p className="text-muted-foreground">
              {filteredReservations.length} réservation
              {filteredReservations.length !== 1 ? "s" : ""} le{" "}
              {format(selectedDate, "d 'de' MMMM yyyy", { locale: getDateLocale() })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-[280px] justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(selectedDate, "PPP", { locale: getDateLocale() })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setSelectedDate(date)}
                  initialFocus
                  className={cn("p-3 pointer-events-auto")}
                />
              </PopoverContent>
            </Popover>
            <Button onClick={exportToCSV} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Exportar CSV
            </Button>
          </div>
        </div>

        {filteredReservations.length === 0 ? (
          <div className="text-center py-12 bg-card rounded-lg border border-border">
            <p className="text-muted-foreground text-lg">
              No hay reservaciones de grupo para este día.
            </p>
          </div>
        ) : (
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Contacto</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Horario</TableHead>
                  <TableHead>Personas</TableHead>
                  <TableHead>Bon Cadeau</TableHead>
                  <TableHead>N° Bon</TableHead>
                  <TableHead>Detalles</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReservations.map((reservation) => (
                  <TableRow key={reservation.id}>
                    <TableCell>
                      {format(new Date(reservation.date), "P", { locale: getDateLocale() })}
                    </TableCell>
                    <TableCell className="font-medium">{reservation.name}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>{reservation.email}</div>
                        <div className="text-muted-foreground">{reservation.phone}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {reservation.meal_type === "lunch" ? "Almuerzo" : "Cena"}
                    </TableCell>
                    <TableCell className="text-sm">{reservation.time_slot}</TableCell>
                    <TableCell>{reservation.guests}</TableCell>
                    <TableCell>{reservation.has_gift_voucher ? "Oui" : "Non"}</TableCell>
                    <TableCell>{reservation.gift_voucher_number || "-"}</TableCell>
                    <TableCell>
                      <div className="text-sm space-y-1 max-w-xs">
                        {reservation.occasion && (
                          <div>
                            <span className="font-medium">Ocasión:</span>{" "}
                            {reservation.occasion}
                          </div>
                        )}
                        {reservation.arrival_departure_time && (
                          <div>
                            <span className="font-medium">Horario:</span>{" "}
                            {reservation.arrival_departure_time}
                          </div>
                        )}
                        {reservation.allergies && (
                          <div>
                            <span className="font-medium">Alergias:</span>{" "}
                            {reservation.allergies}
                          </div>
                        )}
                        {reservation.flexibility && (
                          <div>
                            <span className="font-medium">Flexibilidad:</span>{" "}
                            {reservation.flexibility}
                          </div>
                        )}
                        {reservation.message && (
                          <div>
                            <span className="font-medium">Mensaje:</span>{" "}
                            {reservation.message}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={reservation.status}
                        onValueChange={(value) =>
                          updateReservationStatus(reservation.id, value)
                        }
                      >
                        <SelectTrigger className="w-[140px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pendiente</SelectItem>
                          <SelectItem value="confirmed">Confirmada</SelectItem>
                          <SelectItem value="cancelled">Cancelada</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminGroupReservations;
