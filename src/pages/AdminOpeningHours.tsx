import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { toast } from "sonner";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Trash2 } from "lucide-react";

interface OpeningHour {
  id: string;
  day_of_week: number;
  is_closed: boolean;
  open_time: string | null;
  close_time: string | null;
}

interface Exception {
  id: string;
  date: string;
  is_closed: boolean;
  open_time: string | null;
  close_time: string | null;
  reason: string | null;
}

const DAYS = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

export default function AdminOpeningHours() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [openingHours, setOpeningHours] = useState<OpeningHour[]>([]);
  const [exceptions, setExceptions] = useState<Exception[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [newException, setNewException] = useState({
    is_closed: false,
    open_time: "",
    close_time: "",
    reason: "",
  });

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/admin/login");
      return;
    }
    await fetchData();
  };

  const fetchData = async () => {
    setIsLoading(true);
    await Promise.all([fetchOpeningHours(), fetchExceptions()]);
    setIsLoading(false);
  };

  const fetchOpeningHours = async () => {
    const { data, error } = await supabase
      .from("opening_hours")
      .select("*")
      .order("day_of_week", { ascending: true });

    if (error) {
      toast.error("Error al cargar horarios");
      console.error(error);
    } else {
      setOpeningHours(data || []);
    }
  };

  const fetchExceptions = async () => {
    const { data, error } = await supabase
      .from("opening_hours_exceptions")
      .select("*")
      .order("date", { ascending: true });

    if (error) {
      toast.error("Error al cargar excepciones");
      console.error(error);
    } else {
      setExceptions(data || []);
    }
  };

  const updateOpeningHour = async (id: string, updates: Partial<OpeningHour>) => {
    const { error } = await supabase
      .from("opening_hours")
      .update(updates)
      .eq("id", id);

    if (error) {
      toast.error("Error al actualizar horario");
      console.error(error);
    } else {
      toast.success("Horario actualizado");
      fetchOpeningHours();
    }
  };

  const addException = async () => {
    if (!selectedDate) {
      toast.error("Selecciona una fecha");
      return;
    }

    if (!newException.is_closed && (!newException.open_time || !newException.close_time)) {
      toast.error("Ingresa los horarios de apertura y cierre");
      return;
    }

    const { error } = await supabase
      .from("opening_hours_exceptions")
      .insert({
        date: format(selectedDate, "yyyy-MM-dd"),
        is_closed: newException.is_closed,
        open_time: newException.is_closed ? null : newException.open_time,
        close_time: newException.is_closed ? null : newException.close_time,
        reason: newException.reason || null,
      });

    if (error) {
      toast.error("Error al agregar excepción");
      console.error(error);
    } else {
      toast.success("Excepción agregada");
      setSelectedDate(undefined);
      setNewException({
        is_closed: false,
        open_time: "",
        close_time: "",
        reason: "",
      });
      fetchExceptions();
    }
  };

  const deleteException = async (id: string) => {
    const { error } = await supabase
      .from("opening_hours_exceptions")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Error al eliminar excepción");
      console.error(error);
    } else {
      toast.success("Excepción eliminada");
      fetchExceptions();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Horarios de Apertura</h1>
            <div className="space-x-4">
              <Button variant="outline" onClick={() => navigate("/admin/dashboard")}>
                Reservas
              </Button>
              <Button variant="outline" onClick={() => navigate("/admin/menu")}>
                Menú
              </Button>
              <Button variant="outline" onClick={() => navigate("/admin/gallery")}>
                Galería
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Horarios Regulares */}
          <Card>
            <CardHeader>
              <CardTitle>Horarios Semanales</CardTitle>
              <CardDescription>
                Configura los horarios de apertura para cada día de la semana
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {openingHours.map((hour) => (
                  <div
                    key={hour.id}
                    className="flex items-center gap-4 p-4 border rounded-lg"
                  >
                    <div className="w-32 font-medium">{DAYS[hour.day_of_week]}</div>
                    
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={!hour.is_closed}
                        onCheckedChange={(checked) =>
                          updateOpeningHour(hour.id, { is_closed: !checked })
                        }
                      />
                      <span className="text-sm">
                        {hour.is_closed ? "Cerrado" : "Abierto"}
                      </span>
                    </div>

                    {!hour.is_closed && (
                      <>
                        <div className="flex items-center gap-2">
                          <Label className="text-sm">Apertura:</Label>
                          <Input
                            type="time"
                            value={hour.open_time || ""}
                            onChange={(e) =>
                              updateOpeningHour(hour.id, { open_time: e.target.value })
                            }
                            className="w-32"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Label className="text-sm">Cierre:</Label>
                          <Input
                            type="time"
                            value={hour.close_time || ""}
                            onChange={(e) =>
                              updateOpeningHour(hour.id, { close_time: e.target.value })
                            }
                            className="w-32"
                          />
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Excepciones */}
          <Card>
            <CardHeader>
              <CardTitle>Excepciones de Horario</CardTitle>
              <CardDescription>
                Agrega días con horarios especiales o días cerrados fuera del horario regular
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Agregar nueva excepción */}
                <div className="space-y-4">
                  <h3 className="font-medium">Agregar Excepción</h3>
                  
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    locale={es}
                    className="rounded-md border"
                  />

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={newException.is_closed}
                        onCheckedChange={(checked) =>
                          setNewException({ ...newException, is_closed: checked })
                        }
                      />
                      <span className="text-sm">Día cerrado</span>
                    </div>

                    {!newException.is_closed && (
                      <>
                        <div>
                          <Label>Hora de apertura</Label>
                          <Input
                            type="time"
                            value={newException.open_time}
                            onChange={(e) =>
                              setNewException({ ...newException, open_time: e.target.value })
                            }
                          />
                        </div>
                        <div>
                          <Label>Hora de cierre</Label>
                          <Input
                            type="time"
                            value={newException.close_time}
                            onChange={(e) =>
                              setNewException({ ...newException, close_time: e.target.value })
                            }
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <Label>Motivo (opcional)</Label>
                      <Input
                        value={newException.reason}
                        onChange={(e) =>
                          setNewException({ ...newException, reason: e.target.value })
                        }
                        placeholder="Ej: Feriado, Evento especial"
                      />
                    </div>

                    <Button onClick={addException} className="w-full">
                      Agregar Excepción
                    </Button>
                  </div>
                </div>

                {/* Lista de excepciones */}
                <div className="space-y-4">
                  <h3 className="font-medium">Excepciones Programadas</h3>
                  <div className="space-y-2 max-h-[600px] overflow-y-auto">
                    {exceptions.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No hay excepciones programadas
                      </p>
                    ) : (
                      exceptions.map((exception) => (
                        <div
                          key={exception.id}
                          className="p-3 border rounded-lg space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium">
                              {format(new Date(exception.date), "dd/MM/yyyy", { locale: es })}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteException(exception.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="text-sm">
                            {exception.is_closed ? (
                              <span className="text-muted-foreground">Cerrado</span>
                            ) : (
                              <span>
                                {exception.open_time} - {exception.close_time}
                              </span>
                            )}
                          </div>
                          {exception.reason && (
                            <div className="text-sm text-muted-foreground">
                              {exception.reason}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
