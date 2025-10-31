"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Calendar, momentLocalizer, View } from "react-big-calendar";
import moment from "moment";
import "moment/locale/pt-br";
import {
  Appointment,
  AppointmentCreate,
  AppointmentUpdate,
  AppointmentStatus,
  Doctor,
} from "@/lib/types";
import { appointmentsApi } from "@/lib/appointments-api";
import { AppointmentForm } from "@/components/appointments/appointment-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts";
import { PlusCircle, Calendar as CalendarIcon, User, Clock, CheckCircle, XCircle, Edit } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

// Configure moment for Portuguese
moment.locale("pt-br");
const localizer = momentLocalizer(moment);

// Custom event style
const eventStyleGetter = (event: any) => {
  let backgroundColor = "#3b82f6"; // blue for scheduled
  
  switch (event.status) {
    case AppointmentStatus.CHECKED_IN:
      backgroundColor = "#f59e0b"; // amber
      break;
    case AppointmentStatus.IN_CONSULTATION:
      backgroundColor = "#8b5cf6"; // purple
      break;
    case AppointmentStatus.COMPLETED:
      backgroundColor = "#10b981"; // green
      break;
    case AppointmentStatus.CANCELLED:
      backgroundColor = "#ef4444"; // red
      break;
  }

  return {
    style: {
      backgroundColor,
      borderRadius: "4px",
      opacity: 0.9,
      color: "white",
      border: "0px",
      display: "block",
    },
  };
};

export default function AppointmentsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentView, setCurrentView] = useState<View>("week");
  const [currentDate, setCurrentDate] = useState(new Date());

  // Dialog states
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null);

  // Load data
  useEffect(() => {
    loadDoctors();
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [selectedDoctor, currentDate, currentView]);

  const loadDoctors = async () => {
    try {
      // For now, we'll fetch from a users endpoint filtered by role
      // You may need to create this endpoint or use a different method
      const data = await appointmentsApi.getDoctors();
      setDoctors(data);
    } catch (error: any) {
      console.error("Failed to load doctors:", error);
    }
  };

  const loadAppointments = async () => {
    try {
      setIsLoading(true);
      
      // Calculate date range based on current view
      let start_date, end_date;
      if (currentView === "month") {
        start_date = moment(currentDate).startOf("month").format("YYYY-MM-DD");
        end_date = moment(currentDate).endOf("month").format("YYYY-MM-DD");
      } else if (currentView === "week") {
        start_date = moment(currentDate).startOf("week").format("YYYY-MM-DD");
        end_date = moment(currentDate).endOf("week").format("YYYY-MM-DD");
      } else {
        start_date = moment(currentDate).format("YYYY-MM-DD");
        end_date = moment(currentDate).format("YYYY-MM-DD");
      }

      const filters: any = { start_date, end_date };
      if (selectedDoctor) {
        filters.doctor_id = selectedDoctor;
      }

      const data = await appointmentsApi.getAll(filters);
      setAppointments(data);
    } catch (error: any) {
      toast.error("Erro ao carregar agendamentos", {
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Convert appointments to calendar events
  const events = appointments.map((apt) => ({
    id: apt.id,
    title: `${apt.patient_name} - ${apt.doctor_name}`,
    start: new Date(apt.scheduled_datetime),
    end: new Date(new Date(apt.scheduled_datetime).getTime() + 30 * 60000), // 30 min default
    resource: apt,
    status: apt.status,
  }));

  // Handle create appointment
  const handleCreate = async (data: AppointmentCreate | AppointmentUpdate) => {
    if (!user) return;

    setIsSubmitting(true);
    try {
      const appointmentData: AppointmentCreate = {
        ...(data as AppointmentCreate),
        clinic_id: user.clinic_id,
      };
      await appointmentsApi.create(appointmentData);
      toast.success("Agendamento criado com sucesso!");
      setIsCreateDialogOpen(false);
      setSelectedSlot(null);
      loadAppointments();
    } catch (error: any) {
      toast.error("Erro ao criar agendamento", {
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle update appointment
  const handleUpdate = async (data: AppointmentCreate | AppointmentUpdate) => {
    if (!selectedAppointment) return;

    setIsSubmitting(true);
    try {
      await appointmentsApi.update(
        selectedAppointment.id,
        data as AppointmentUpdate
      );
      toast.success("Agendamento atualizado com sucesso!");
      setIsEditDialogOpen(false);
      setSelectedAppointment(null);
      loadAppointments();
    } catch (error: any) {
      toast.error("Erro ao atualizar agendamento", {
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle event drop (drag and drop to reschedule)
  const handleEventDrop = async ({ event, start, end }: any) => {
    const appointment = event.resource as Appointment;
    
    try {
      await appointmentsApi.update(appointment.id, {
        scheduled_datetime: start.toISOString(),
      });
      toast.success("Agendamento reagendado!");
      loadAppointments();
    } catch (error: any) {
      toast.error("Erro ao reagendar", {
        description: error.message,
      });
    }
  };

  // Handle select slot (click on empty slot to create)
  const handleSelectSlot = ({ start }: any) => {
    setSelectedSlot(start);
    setIsCreateDialogOpen(true);
  };

  // Handle select event (click on appointment)
  const handleSelectEvent = (event: any) => {
    setSelectedAppointment(event.resource);
    setIsDetailDialogOpen(true);
  };

  // Handle double-click to go directly to consultation
  const handleDoubleClickEvent = (event: any) => {
    const appointment = event.resource;
    // If appointment is checked-in or in consultation, go to consultation page
    if (
      appointment.status === AppointmentStatus.CHECKED_IN ||
      appointment.status === AppointmentStatus.IN_CONSULTATION
    ) {
      router.push(`/medico/atendimento/${appointment.id}`);
    } else {
      // Otherwise, just open the detail modal
      setSelectedAppointment(appointment);
      setIsDetailDialogOpen(true);
    }
  };

  // Handle status update
  const handleStatusUpdate = async (status: string) => {
    if (!selectedAppointment) return;

    try {
      await appointmentsApi.updateStatus(selectedAppointment.id, status);
      toast.success("Status atualizado!");
      setIsDetailDialogOpen(false);
      setSelectedAppointment(null);
      loadAppointments();
    } catch (error: any) {
      toast.error("Erro ao atualizar status", {
        description: error.message,
      });
    }
  };

  // Format status for display
  const formatStatus = (status: AppointmentStatus) => {
    const statusMap = {
      [AppointmentStatus.SCHEDULED]: "Agendado",
      [AppointmentStatus.CHECKED_IN]: "Check-in",
      [AppointmentStatus.IN_CONSULTATION]: "Em Consulta",
      [AppointmentStatus.COMPLETED]: "Concluído",
      [AppointmentStatus.CANCELLED]: "Cancelado",
    };
    return statusMap[status] || status;
  };

  const getStatusColor = (status: AppointmentStatus) => {
    const colorMap = {
      [AppointmentStatus.SCHEDULED]: "bg-blue-500",
      [AppointmentStatus.CHECKED_IN]: "bg-amber-500",
      [AppointmentStatus.IN_CONSULTATION]: "bg-purple-500",
      [AppointmentStatus.COMPLETED]: "bg-green-500",
      [AppointmentStatus.CANCELLED]: "bg-red-500",
    };
    return colorMap[status] || "bg-gray-500";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Agendamentos</h1>
          <p className="text-muted-foreground">
            Gerencie os agendamentos da clínica
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Novo Agendamento
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="w-64">
              <label className="text-sm font-medium">Médico</label>
              <Select
                value={selectedDoctor?.toString() || "all"}
                onValueChange={(value) =>
                  setSelectedDoctor(value === "all" ? null : parseInt(value))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Todos os médicos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os médicos</SelectItem>
                  {doctors.map((doctor) => (
                    <SelectItem key={doctor.id} value={doctor.id.toString()}>
                      Dr(a). {doctor.first_name} {doctor.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end gap-2">
              <Badge variant="outline" className="bg-blue-50">
                <div className="w-3 h-3 rounded-full bg-blue-500 mr-2" />
                Agendado
              </Badge>
              <Badge variant="outline" className="bg-amber-50">
                <div className="w-3 h-3 rounded-full bg-amber-500 mr-2" />
                Check-in
              </Badge>
              <Badge variant="outline" className="bg-purple-50">
                <div className="w-3 h-3 rounded-full bg-purple-500 mr-2" />
                Em Consulta
              </Badge>
              <Badge variant="outline" className="bg-green-50">
                <div className="w-3 h-3 rounded-full bg-green-500 mr-2" />
                Concluído
              </Badge>
              <Badge variant="outline" className="bg-red-50">
                <div className="w-3 h-3 rounded-full bg-red-500 mr-2" />
                Cancelado
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calendar */}
      <Card>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              Carregando...
            </div>
          ) : (
            <div style={{ height: "700px" }}>
              <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: "100%" }}
                onSelectSlot={handleSelectSlot}
                onSelectEvent={handleSelectEvent}
                onDoubleClickEvent={handleDoubleClickEvent}
                onNavigate={(date) => setCurrentDate(date)}
                onView={(view) => setCurrentView(view)}
                view={currentView}
                views={["month", "week", "day", "agenda"]}
                selectable
                eventPropGetter={eventStyleGetter}
                messages={{
                  next: "Próximo",
                  previous: "Anterior",
                  today: "Hoje",
                  month: "Mês",
                  week: "Semana",
                  day: "Dia",
                  agenda: "Agenda",
                  date: "Data",
                  time: "Hora",
                  event: "Evento",
                  noEventsInRange: "Nenhum agendamento neste período.",
                  showMore: (total) => `+ ${total} mais`,
                }}
                formats={{
                  dayHeaderFormat: (date) =>
                    format(date, "EEEE, dd 'de' MMMM", { locale: ptBR }),
                  dayRangeHeaderFormat: ({ start, end }) =>
                    `${format(start, "dd MMM", { locale: ptBR })} - ${format(
                      end,
                      "dd MMM yyyy",
                      { locale: ptBR }
                    )}`,
                  agendaDateFormat: (date) =>
                    format(date, "dd/MM/yyyy", { locale: ptBR }),
                  agendaTimeFormat: (date) =>
                    format(date, "HH:mm", { locale: ptBR }),
                  agendaTimeRangeFormat: ({ start, end }) =>
                    `${format(start, "HH:mm", { locale: ptBR })} - ${format(
                      end,
                      "HH:mm",
                      { locale: ptBR }
                    )}`,
                }}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo Agendamento</DialogTitle>
            <DialogDescription>
              Preencha os dados para criar um novo agendamento
            </DialogDescription>
          </DialogHeader>
          <AppointmentForm
            doctors={doctors}
            onSubmit={handleCreate}
            onCancel={() => {
              setIsCreateDialogOpen(false);
              setSelectedSlot(null);
            }}
            isSubmitting={isSubmitting}
            defaultDate={selectedSlot || undefined}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Agendamento</DialogTitle>
            <DialogDescription>
              Atualize os dados do agendamento
            </DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <AppointmentForm
              appointment={selectedAppointment}
              doctors={doctors}
              onSubmit={handleUpdate}
              onCancel={() => {
                setIsEditDialogOpen(false);
                setSelectedAppointment(null);
              }}
              isSubmitting={isSubmitting}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detalhes do Agendamento</DialogTitle>
            <DialogDescription>
              Visualize e gerencie as informações do agendamento
            </DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(selectedAppointment.status)}>
                  {formatStatus(selectedAppointment.status)}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Paciente
                  </h3>
                  <p className="text-base font-medium">
                    {selectedAppointment.patient_name}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Médico
                  </h3>
                  <p className="text-base font-medium">
                    {selectedAppointment.doctor_name}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Data e Hora
                  </h3>
                  <p className="text-base">
                    {format(
                      new Date(selectedAppointment.scheduled_datetime),
                      "dd/MM/yyyy 'às' HH:mm",
                      { locale: ptBR }
                    )}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">
                    Tipo
                  </h3>
                  <p className="text-base">
                    {selectedAppointment.appointment_type || "-"}
                  </p>
                </div>
              </div>

              {selectedAppointment.reason && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">
                    Motivo
                  </h3>
                  <p className="text-base">{selectedAppointment.reason}</p>
                </div>
              )}

              {selectedAppointment.notes && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">
                    Observações
                  </h3>
                  <p className="text-base">{selectedAppointment.notes}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-2 pt-4 border-t">
                {selectedAppointment.status === AppointmentStatus.SCHEDULED && (
                  <Button
                    size="sm"
                    onClick={() =>
                      handleStatusUpdate("checked_in")
                    }
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Check-in
                  </Button>
                )}
                {selectedAppointment.status === AppointmentStatus.CHECKED_IN && (
                  <Button
                    size="sm"
                    onClick={() => {
                      router.push(`/medico/atendimento/${selectedAppointment.id}`);
                    }}
                  >
                    <User className="mr-2 h-4 w-4" />
                    Iniciar Consulta
                  </Button>
                )}
                {selectedAppointment.status === AppointmentStatus.IN_CONSULTATION && (
                  <Button
                    size="sm"
                    onClick={() => {
                      router.push(`/medico/atendimento/${selectedAppointment.id}`);
                    }}
                  >
                    <User className="mr-2 h-4 w-4" />
                    Continuar Consulta
                  </Button>
                )}
                {selectedAppointment.status ===
                  AppointmentStatus.IN_CONSULTATION && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      handleStatusUpdate("completed")
                    }
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Concluir
                  </Button>
                )}
                {selectedAppointment.status !== AppointmentStatus.CANCELLED &&
                  selectedAppointment.status !== AppointmentStatus.COMPLETED && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setIsDetailDialogOpen(false);
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Editar
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          handleStatusUpdate("cancelled")
                        }
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Cancelar
                      </Button>
                    </>
                  )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

