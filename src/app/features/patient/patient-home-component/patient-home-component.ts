import {
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  OnInit,
  signal,
  untracked,
} from '@angular/core';
import { SessionService } from '../../../core/services/session.service';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import {HttpErrorResponse} from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth.service';
import {MeetingService} from '../../../core/services/meeting.service';
import {Router} from '@angular/router';
import { MeetingResponse } from '../../../core/models/meeting.model';
import {ConfirmDialogComponent} from '../../../shared/components/confirm-dialog-component/confirm-dialog-component';
import {MeetingStatus} from '../../../core/models/meetingStatus.enum';
import { UserResponse } from '../../../core/models/user.model';

@Component({
  imports: [FormsModule, ReactiveFormsModule, ConfirmDialogComponent],
  selector: 'app-patient-home-component',
  styleUrl: './patient-home-component.css',
  templateUrl: './patient-home-component.html',
  standalone: true,
})
export class PatientHomeComponent implements OnInit {
  private AuthService = inject(AuthService);
  private meetingService = inject(MeetingService);
  private userService = inject(UserService);

  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  //Usuario logueado
  private sessionService = inject(SessionService);

  form = this.fb.nonNullable.group({
    nombre: [{ value: '', disabled: true }],
    documento: [{ value: 0, disabled: true }],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\d{7,10}$/)]],
    version: [0, Validators.required],
  });

  constructor() {
    effect(() => {
      const user = this.sessionService.usuario();
      untracked(() => {
        if (!user) {
          this.form.disable();
          return;
        }

        this.form.enable({ emitEvent: false });
        this.form.controls.nombre.disable();
        this.form.controls.documento.disable();

        this.form.reset({
          nombre: user.nombre,
          documento: user.ID,
          email: user.email,
          phone: user.phone,
          version: user.version,
        });

        this.cdr.markForCheck();
      });
    });
  }
  ngOnInit(): void {
    this.cargarCita();
  }

  // ============================
  // CITA ACTUAL
  // ============================

  citaActual: MeetingResponse | null = null;
  doctor: UserResponse | null = null;

  cargarCita(): void {
    const user = this.sessionService.usuario();

    if (!user?.ID) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.meetingService.obtenerCitaActiva(user.ID).subscribe({
      next: (cita) => {
        this.citaActual = cita;
      },
      error: () => {
        this.citaActual = null;
      },
    });

    this.obtenerDoctor();
  }

  obtenerDoctor(): void {
    if (this.citaActual) {
      this.userService.obtenerUsuario(this.citaActual.doctorId).subscribe({
        next: (usuario) => {
          this.doctor = usuario;
        },
      });
    }
  }

  // ============================
  // ACTUALIZAR DATOS
  // ============================

  private valores = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  protected estado = toSignal(this.form.statusChanges, { initialValue: this.form.status });

  hayCambios = computed(() => {
    const user = this.sessionService.usuario();
    const v = this.valores();
    if (!user) return false;
    return v.email !== user.email || v.phone !== user.phone;
  });

  puedeActualizar = computed(() => this.hayCambios() && this.estado() === 'VALID');

  cargando = signal(false);
  error = signal<string | null>(null);
  protected cambioExitoso: boolean = false;

  actualizarDatos(): void {
    if (!this.puedeActualizar()) {
      return;
    }

    const { nombre, documento, ...datos } = this.form.getRawValue();

    this.cargando.set(true);
    this.error.set(null);

    this.userService.actualizarDatos(this.sessionService.id(), datos).subscribe({
      next: (updated) => {
        this.cargando.set(false);
        this.AuthService.actualizarUsuario(updated);
        this.cambioExitoso = true;
      },
      error: (err) => {
        this.cargando.set(false);
        this.error.set(this.mensajeDeError(err));
      },
    });
  }

  private mensajeDeError(err: HttpErrorResponse): string {
    switch (err.status) {
      case 409:
        return 'El correo ingresado ya está registrado';
      case 400:
        return 'Revisa los datos ingresados';
      case 0:
        return 'No se pudo conectar con el servidor';
      default:
        return err.status >= 500
          ? 'Error del servidor, intenta más tarde'
          : 'No se pudo completar el registro';
    }
  }

  // ============================
  // REFRESCAR CITA
  // ============================

  refrescarCita(): void {
    this.cargarCita();
  }

  // ============================
  // CANCELAR CITA
  // ============================

  mostrarDialogo = false;

  protected cerrarDialogo() {
    this.mostrarDialogo = false;
  }

  errorCancelar = signal(false);
  msjError = signal<string | null>(null);

  cancelarCita(): void {
    if (!this.citaActual) {
      return;
    }
    const MeetingStatusRequest = {
      status: MeetingStatus.Cancelada,
      version: this.citaActual.version,
    };
    this.meetingService.cancelarCita(this.citaActual.id, MeetingStatusRequest).subscribe({
      error: (err) => {
        this.errorCancelar.set(true);
        this.msjError.set(this.msjErrorCancelar(err));
      },
    });
    this.mostrarDialogo = false;
    this.cargarCita();
  }

  private msjErrorCancelar(err: HttpErrorResponse): string {
    return err.message;
  }
}
