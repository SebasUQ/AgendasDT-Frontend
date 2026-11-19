import { Component, inject, OnInit } from '@angular/core';
import { HistoryCardComponent } from '../../../shared/components/history-card-component/history-card-component';
import { HistoryDetailsComponent } from '../../../shared/components/history-details-component/history-details-component';
import { HistoryService } from '../../../core/services/clinical.history.service';
import { SessionService } from '../../../core/services/session.service';
import { clinicalHistoryResponse } from '../../../core/models/clinical.history.model';

@Component({
  imports: [HistoryCardComponent, HistoryDetailsComponent],
  selector: 'app-clinical-history-component',
  styleUrl: './clinical-history-component.css',
  templateUrl: './clinical-history-component.html',
})
export class ClinicalHistoryComponent implements OnInit {

  private sessionService= inject(SessionService);
  private clinicalService = inject(HistoryService)

  ngOnInit(): void {

    const user = this.sessionService.usuario();

    if (user) {
      this.clinicalService.obtenerHistorialClinico(user.ID).subscribe({
        next: (historial) => {
          this.clinicalHistory = historial;
        }
      });
    }
  }

  clinicalHistory: clinicalHistoryResponse[] = [];

  mostrarDetalle = false;

  historialSeleccionado: clinicalHistoryResponse | null = null;

  abrirDetalle(historial: any): void {
    this.historialSeleccionado = historial;

    this.mostrarDetalle = true;
  }

  cerrarDetalle(): void {
    this.mostrarDetalle = false;

    this.historialSeleccionado = null;
  }
}
