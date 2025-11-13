import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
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

interface Reservation {
  id: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  message: string | null;
  status: string;
  created_at: string;
  has_gift_voucher?: boolean;
  gift_voucher_number?: string | null;
}

const AdminDashboard = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [reservations, setReservations] = useState<Reservation[]>([]);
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
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        if (!session) {
          navigate("/admin");
        }
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (!session) {
        navigate("/admin");
      } else {
        fetchReservations();
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchReservations = async () => {
    try {
      const { data, error } = await supabase
        .from("reservations")
        .select("*")
        .order("date", { ascending: true })
        .order("time", { ascending: true });

      if (error) throw error;
      setReservations(data || []);
    } catch (error) {
      console.error("Erreur lors du chargement des réservations:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les réservations.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateReservationStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from("reservations")
        .update({ status })
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Statut mis à jour",
        description: "Le statut de la réservation a été modifié.",
      });

      fetchReservations();
    } catch (error) {
      console.error("Erreur lors de la mise à jour:", error);
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le statut.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin");
  };

  const filteredReservations = reservations.filter(reservation => {
    const reservationDate = new Date(reservation.date);
    return reservationDate.toDateString() === selectedDate.toDateString();
  });

  const exportToCSV = () => {
    const headers = ["Nombre", "Email", "Teléfono", "Fecha", "Hora", "Personas", "Bon Cadeau", "N° Bon", "Mensaje", "Estado"];
    const rows = filteredReservations.map(r => [
      r.name,
      r.email,
      r.phone,
      format(new Date(r.date), "P", { locale: getDateLocale() }),
      r.time,
      r.guests.toString(),
      r.has_gift_voucher ? "Oui" : "Non",
      r.gift_voucher_number || "",
      r.message || "",
      r.status === "pending" ? "Pendiente" : r.status === "confirmed" ? "Confirmada" : "Cancelada"
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `reservas_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "CSV exportado",
      description: "Las reservas se han exportado correctamente.",
    });
  };

  if (!session || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-serif font-bold text-primary">GALIA - Administration</h1>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => navigate("/admin/group-reservations")}>
              Grupos
            </Button>
            <Button variant="outline" onClick={() => navigate("/admin/menu")}>
              Menú
            </Button>
            <Button variant="outline" onClick={() => navigate("/admin/gallery")}>
              Galería
            </Button>
            <Button variant="outline" onClick={() => navigate("/admin/opening-hours")}>
              Horarios
            </Button>
            <Button variant="outline" onClick={() => navigate("/admin/gift-vouchers")}>
              Cartas de Regalo
            </Button>
            <Button variant="outline" onClick={() => navigate("/admin/gift-voucher-requests")}>
              Solicitudes Cartas
            </Button>
            <Button variant="outline" onClick={() => navigate("/")}>
              Retour au site
            </Button>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-semibold text-foreground mb-2">Réservations</h2>
            <p className="text-muted-foreground">
              {filteredReservations.length} réservation{filteredReservations.length !== 1 ? "s" : ""} le {format(selectedDate, "d 'de' MMMM yyyy", { locale: getDateLocale() })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-[280px] justify-start text-left font-normal">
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
            <p className="text-muted-foreground text-lg">No hay reservaciones para este día.</p>
          </div>
        ) : (
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Heure</TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Personnes</TableHead>
                  <TableHead>Bon Cadeau</TableHead>
                  <TableHead>N° Bon</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReservations.map((reservation) => (
                  <TableRow key={reservation.id}>
                    <TableCell>
                      {format(new Date(reservation.date), "P", { locale: getDateLocale() })}
                    </TableCell>
                    <TableCell>{reservation.time}</TableCell>
                    <TableCell className="font-medium">{reservation.name}</TableCell>
                    <TableCell>{reservation.email}</TableCell>
                    <TableCell>{reservation.phone}</TableCell>
                    <TableCell>{reservation.guests}</TableCell>
                    <TableCell>{reservation.has_gift_voucher ? "Oui" : "Non"}</TableCell>
                    <TableCell>{reservation.gift_voucher_number || "-"}</TableCell>
                    <TableCell className="max-w-xs truncate">
                      {reservation.message || "-"}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={reservation.status}
                        onValueChange={(value) =>
                          updateReservationStatus(reservation.id, value)
                        }
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">En attente</SelectItem>
                          <SelectItem value="confirmed">Confirmée</SelectItem>
                          <SelectItem value="cancelled">Annulée</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;