import { Component, effect, inject, Input, OnInit, signal } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import {SessionService} from "../../../core/services/session.service";
import {Rol} from "../../../core/models/rol.enum";
import {User} from "../../../core/models/auth.model";
import {MeetingService} from "../../../core/services/meeting.service";
import {MeetingCreateRequest} from "../../../core/models/meeting.model";
import {HttpErrorResponse} from '@angular/common/http';

@Component({
  imports: [TitleCasePipe],
  selector: 'app-appointment-component',
  styleUrl: './appointment-component.css',
  templateUrl: './appointment-component.html',
  standalone: true,
})
export class AppointmentComponent implements OnInit {
  private session = inject(SessionService);
  private meetingService = inject(MeetingService);

  constructor() {
    effect(() => {
      const user = this.session.usuario();

      if (user?.rol === Rol.Paciente) {
        this.paciente = user;
      }
    });
  }

  // Especialidades y profesionales disponibles
  specialties: specialty[] = [
    {
      id: 1,
      name: 'Odontología General',
    },
    {
      id: 2,
      name: 'Ortodoncia',
    },
    {
      id: 3,
      name: 'Endodoncia',
    },
    {
      id: 4,
      name: 'Periodoncia',
    },
  ];
  professionals: professional[] = [
    {
      id: 1,
      name: 'Alex González',
      specialtyId: 1,
    },
    {
      id: 2,
      name: 'María Rodríguez',
      specialtyId: 1,
    },
    {
      id: 3,
      name: 'Carlos Martínez',
      specialtyId: 2,
    },
    {
      id: 4,
      name: 'Laura Gómez',
      specialtyId: 2,
    },
    {
      id: 5,
      name: 'Andrés Pérez',
      specialtyId: 3,
    },
    {
      id: 6,
      name: 'Natalia Torres',
      specialtyId: 4,
    },
  ];

  @Input()
  paciente: User | null = null;

  // Selección actual

  especialidadSeleccionada: specialty | null = null;

  profesionalSeleccionado: professional | null = null;

  fechaSeleccionada: Date | null = null;

  horaSeleccionada: string | null = null;

  // Calendario

  mesActual: Date = new Date();

  diasCalendario: DiaCalendario[] = [];

  // Horarios

  horariosDisponibles: string[] = [
    '08:00 AM',
    '8:45 AM',
    '9:30 AM',
    '10:15 AM',
    '11:00 AM',
    '11:45 AM',
    '2:00 PM',
    '2:45 PM',
    '3:30 PM',
  ];

  ngOnInit(): void {
    this.generarCalendario();

    // Seleccionamos inicialmente la primera especialidad.
    this.seleccionarEspecialidad(this.specialties[0]);

    // Seleccionamos el primer día disponible.
    this.seleccionarFecha(new Date());
  }

  // =====================================================
  // ESPECIALIDAD
  // =====================================================

  seleccionarEspecialidad(especialidad: specialty): void {
    this.especialidadSeleccionada = especialidad;

    this.profesionalSeleccionado = null;
  }

  // =====================================================
  // PROFESIONALES FILTRADOS
  // =====================================================

  get profesionalesDisponibles(): professional[] {
    if (!this.especialidadSeleccionada) {
      return [];
    }

    return this.professionals.filter(
      (profesional) => profesional.specialtyId === this.especialidadSeleccionada!.id,
    );
  }

  // =====================================================
  // SELECCIONAR PROFESIONAL
  // =====================================================

  seleccionarProfesional(profesional: professional): void {
    this.profesionalSeleccionado = profesional;
  }

  // =====================================================
  // CALENDARIO
  // =====================================================

  generarCalendario(): void {
    const year = this.mesActual.getFullYear();

    const month = this.mesActual.getMonth();

    const primerDia = new Date(year, month, 1);

    const ultimoDia = new Date(year, month + 1, 0);

    let primerDiaSemana = primerDia.getDay();

    primerDiaSemana = primerDiaSemana === 0 ? 6 : primerDiaSemana - 1;

    const dias: DiaCalendario[] = [];

    for (let i = 0; i < primerDiaSemana; i++) {
      dias.push({
        number: 0,

        date: new Date(),

        perteneceAlMes: false,
      });
    }

    for (let dia = 1; dia <= ultimoDia.getDate(); dia++) {
      dias.push({
        number: dia,

        date: new Date(year, month, dia),

        perteneceAlMes: true,
      });
    }

    this.diasCalendario = dias;
  }

  // =====================================================
  // MES ANTERIOR
  // =====================================================

  mesAnterior(): void {
    this.mesActual = new Date(
      this.mesActual.getFullYear(),

      this.mesActual.getMonth() - 1,

      1,
    );

    this.generarCalendario();
  }

  // =====================================================
  // MES SIGUIENTE
  // =====================================================

  mesSiguiente(): void {
    this.mesActual = new Date(
      this.mesActual.getFullYear(),

      this.mesActual.getMonth() + 1,

      1,
    );

    this.generarCalendario();
  }

  // =====================================================
  // SELECCIONAR FECHA
  // =====================================================

  seleccionarFecha(fecha: Date): void {
    this.fechaSeleccionada = new Date(fecha);

    this.horaSeleccionada = null;
  }

  // =====================================================
  // SELECCIONAR HORA
  // =====================================================

  seleccionarHora(hora: string): void {
    this.horaSeleccionada = hora;
  }

  // =====================================================
  // COMPARAR FECHAS
  // =====================================================

  esFechaSeleccionada(fecha: Date): boolean {
    if (!this.fechaSeleccionada) {
      return false;
    }

    return (
      fecha.getFullYear() === this.fechaSeleccionada.getFullYear() &&
      fecha.getMonth() === this.fechaSeleccionada.getMonth() &&
      fecha.getDate() === this.fechaSeleccionada.getDate()
    );
  }

  // =====================================================
  // NOMBRE DEL MES
  // =====================================================

  get nombreMesActual(): string {
    return this.mesActual.toLocaleDateString('es-CO', {
      month: 'long',
      year: 'numeric',
    });
  }

  // =====================================================
  // FECHA FORMATEADA
  // =====================================================

  get fechaFormateada(): string {
    if (!this.fechaSeleccionada) {
      return 'No seleccionada';
    }

    return this.fechaSeleccionada.toLocaleDateString('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  private combinarFechaHora(fecha: Date, hora: string): Date {
    const [tiempo, periodo] = hora.split(' ');
    let [horas, minutos] = tiempo.split(':').map(Number);

    // Conversión de formato 12 horas a 24 horas
    if (periodo.toUpperCase() === 'PM' && horas !== 12) {
      horas += 12;
    }

    if (periodo.toUpperCase() === 'AM' && horas === 12) {
      horas = 0;
    }

    // Construimos la fecha con la hora seleccionada
    const resultado = new Date(fecha);

    resultado.setHours(horas, minutos, 0, 0);

    return resultado;
  }

  cargando = signal(false);
  error = signal<string | null>(null);
  protected cambioExitoso: boolean = false;

  protected confirmarCita() {
    if (
      !this.fechaSeleccionada ||
      !this.horaSeleccionada ||
      !this.profesionalSeleccionado ||
      !this.paciente
    ) {
      return;
    }

    const startsAt = this.combinarFechaHora(this.fechaSeleccionada, this.horaSeleccionada);

    const endsAt = new Date(startsAt);
    endsAt.setMinutes(endsAt.getMinutes() + 30);

    const request: MeetingCreateRequest = {
      patientId: this.paciente.ID,
      doctorId: this.profesionalSeleccionado.id,
      chairId: 1,
      startsAt: startsAt,
      endsAt: endsAt,
      reason: 'Atención odontológica',
    };
    this.cargando.set(true);
    this.meetingService.agendarCita(request).subscribe({
      next: result => {
        this.cargando.set(false);
        this.cambioExitoso = true;
      },
      error: err => {
        this.cargando.set(false);
        this.error.set(this.mensajeDeError(err))
      }
    });
  }

  private mensajeDeError(err: HttpErrorResponse): string {
    switch (err.status) {
      case 0:
        return 'No se pudo conectar con el servidor';
      default:
        return err.status >= 500
          ? 'Error del servidor, intenta más tarde'
          : 'No se pudo completar el registro';
    }
  }
}
