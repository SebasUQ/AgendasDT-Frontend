import { Component } from '@angular/core';
import { AppointmentComponent } from '../../../shared/components/appointment-component/appointment-component';
import { FormsModule } from '@angular/forms';
import { UserResponse } from '../../../core/models/user.model';
import { User } from '../../../core/models/auth.model';

@Component({
  imports: [AppointmentComponent, FormsModule],
  selector: 'app-receptionist-appointment-component',
  styleUrl: './receptionist-appointment-component.css',
  templateUrl: './receptionist-appointment-component.html',
})
export class ReceptionistAppointmentComponent {
  pacienteEncontrado: User | null = null;
  documentoPaciente = '';
  buscando: boolean = false;
  errorBusqueda: any;

  protected buscarPaciente() {

  }
}
