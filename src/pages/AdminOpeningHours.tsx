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
  is_lunch_closed: boolean;
  is_dinner_closed: boolean;
  lunch_open_time: string | null;
  lunch_close_time: string | null;
  dinner_open_time: string | null;
  dinner_close_time: string | null;
}

interface Exception {
  id: string;
  date: string;
  is_closed: boolean;
  is_lunch_closed: boolean;
  is_dinner_closed: boolean;
  lunch_open_time: string | null;
  lunch_close_time: string | null;
  dinner_open_time: string | null;
  dinner_close_time: string | null;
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
    is_lunch_closed: false,
    is_dinner_closed: false,
    lunch_open_time: "",
    lunch_close_time: "",
    dinner_open_time: "",
    dinner_close_time: "",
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

    if (!newException.is_closed) {
      if (!newException.is_lunch_closed && (!newException.lunch_open_time || !newException.lunch_close_time)) {
        toast.error("Ingresa los horarios de almuerzo");
        return;
      }
      if (!newException.is_dinner_closed && (!newException.dinner_open_time || !newException.dinner_close_time)) {
        toast.error("Ingresa los horarios de cena");
        return;
      }
    }

    const { error } = await supabase
      .from("opening_hours_exceptions")
      .insert({
        date: format(selectedDate, "yyyy-MM-dd"),
        is_closed: newException.is_closed,
        is_lunch_closed: newException.is_lunch_closed,
        is_dinner_closed: newException.is_dinner_closed,
        lunch_open_time: newException.is_closed || newException.is_lunch_closed ? null : newException.lunch_open_time,
        lunch_close_time: newException.is_closed || newException.is_lunch_closed ? null : newException.lunch_close_time,
        dinner_open_time: newException.is_closed || newException.is_dinner_closed ? null : newException.dinner_open_time,
        dinner_close_time: newException.is_closed || newException.is_dinner_closed ? null : newException.dinner_close_time,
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
        is_lunch_closed: false,
        is_dinner_closed: false,
        lunch_open_time: "",
        lunch_close_time: "",
        dinner_open_time: "",
        dinner_close_time: "",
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
              <Button variant="outline" onClick={() => navigate("/admin/group-reservations")}>
                Grupos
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
                Configura los horarios de almuerzo y cena para cada día de la semana
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {openingHours.map((hour) => (
                  <div
                    key={hour.id}
                    className="p-4 border rounded-lg space-y-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-32 font-medium">{DAYS[hour.day_of_week]}</div>
                      
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={!hour.is_closed}
                          onCheckedChange={(checked) =>
                            updateOpeningHour(hour.id, { is_closed: !checked })
                          }
                        />
                        <span className="text-sm font-medium">
                          {hour.is_closed ? "Cerrado todo el día" : "Abierto"}
                        </span>
                      </div>
                    </div>

                    {!hour.is_closed && (
                      <div className="grid md:grid-cols-2 gap-6 pl-36">
                        {/* Almuerzo */}
                        <div className="space-y-3 p-3 border rounded-lg bg-muted/30">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-sm">Almuerzo</h4>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={!hour.is_lunch_closed}
                                onCheckedChange={(checked) =>
                                  updateOpeningHour(hour.id, { is_lunch_closed: !checked })
                                }
                              />
                              <span className="text-xs">
                                {hour.is_lunch_closed ? "Cerrado" : "Abierto"}
                              </span>
                            </div>
                          </div>
                          {!hour.is_lunch_closed && (
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-xs">Apertura</Label>
                                <Input
                                  type="time"
                                  value={hour.lunch_open_time || ""}
                                  onChange={(e) =>
                                    updateOpeningHour(hour.id, { lunch_open_time: e.target.value })
                                  }
                                  className="h-9"
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Cierre</Label>
                                <Input
                                  type="time"
                                  value={hour.lunch_close_time || ""}
                                  onChange={(e) =>
                                    updateOpeningHour(hour.id, { lunch_close_time: e.target.value })
                                  }
                                  className="h-9"
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Cena */}
                        <div className="space-y-3 p-3 border rounded-lg bg-muted/30">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-sm">Cena</h4>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={!hour.is_dinner_closed}
                                onCheckedChange={(checked) =>
                                  updateOpeningHour(hour.id, { is_dinner_closed: !checked })
                                }
                              />
                              <span className="text-xs">
                                {hour.is_dinner_closed ? "Cerrado" : "Abierto"}
                              </span>
                            </div>
                          </div>
                          {!hour.is_dinner_closed && (
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-xs">Apertura</Label>
                                <Input
                                  type="time"
                                  value={hour.dinner_open_time || ""}
                                  onChange={(e) =>
                                    updateOpeningHour(hour.id, { dinner_open_time: e.target.value })
                                  }
                                  className="h-9"
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Cierre</Label>
                                <Input
                                  type="time"
                                  value={hour.dinner_close_time || ""}
                                  onChange={(e) =>
                                    updateOpeningHour(hour.id, { dinner_close_time: e.target.value })
                                  }
                                  className="h-9"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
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
                      <span className="text-sm font-medium">Día cerrado todo el día</span>
                    </div>

                    {!newException.is_closed && (
                      <div className="space-y-4">
                        {/* Almuerzo */}
                        <div className="p-3 border rounded-lg space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="font-medium">Almuerzo</Label>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={!newException.is_lunch_closed}
                                onCheckedChange={(checked) =>
                                  setNewException({ ...newException, is_lunch_closed: !checked })
                                }
                              />
                              <span className="text-xs">
                                {newException.is_lunch_closed ? "Cerrado" : "Abierto"}
                              </span>
                            </div>
                          </div>
                          {!newException.is_lunch_closed && (
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-xs">Apertura</Label>
                                <Input
                                  type="time"
                                  value={newException.lunch_open_time}
                                  onChange={(e) =>
                                    setNewException({ ...newException, lunch_open_time: e.target.value })
                                  }
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Cierre</Label>
                                <Input
                                  type="time"
                                  value={newException.lunch_close_time}
                                  onChange={(e) =>
                                    setNewException({ ...newException, lunch_close_time: e.target.value })
                                  }
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Cena */}
                        <div className="p-3 border rounded-lg space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="font-medium">Cena</Label>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={!newException.is_dinner_closed}
                                onCheckedChange={(checked) =>
                                  setNewException({ ...newException, is_dinner_closed: !checked })
                                }
                              />
                              <span className="text-xs">
                                {newException.is_dinner_closed ? "Cerrado" : "Abierto"}
                              </span>
                            </div>
                          </div>
                          {!newException.is_dinner_closed && (
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-xs">Apertura</Label>
                                <Input
                                  type="time"
                                  value={newException.dinner_open_time}
                                  onChange={(e) =>
                                    setNewException({ ...newException, dinner_open_time: e.target.value })
                                  }
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Cierre</Label>
                                <Input
                                  type="time"
                                  value={newException.dinner_close_time}
                                  onChange={(e) =>
                                    setNewException({ ...newException, dinner_close_time: e.target.value })
                                  }
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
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
                  <div className="space-y-2 max-h-[700px] overflow-y-auto">
                    {exceptions.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No hay excepciones programadas
                      </p>
                    ) : (
                      exceptions.map((exception) => (
                        <div
                          key={exception.id}
                          className="p-3 border rounded-lg space-y-2"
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
                          <div className="text-sm space-y-1">
                            {exception.is_closed ? (
                              <span className="text-muted-foreground">Cerrado todo el día</span>
                            ) : (
                              <div className="space-y-1">
                                {!exception.is_lunch_closed && (
                                  <div>
                                    <span className="font-medium">Almuerzo: </span>
                                    {exception.lunch_open_time} - {exception.lunch_close_time}
                                  </div>
                                )}
                                {exception.is_lunch_closed && (
                                  <div className="text-muted-foreground">
                                    <span className="font-medium">Almuerzo: </span>Cerrado
                                  </div>
                                )}
                                {!exception.is_dinner_closed && (
                                  <div>
                                    <span className="font-medium">Cena: </span>
                                    {exception.dinner_open_time} - {exception.dinner_close_time}
                                  </div>
                                )}
                                {exception.is_dinner_closed && (
                                  <div className="text-muted-foreground">
                                    <span className="font-medium">Cena: </span>Cerrado
                                  </div>
                                )}
                              </div>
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
