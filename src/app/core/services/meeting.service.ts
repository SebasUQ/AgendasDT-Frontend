import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  MeetingCreateRequest,
  MeetingResponse,
  MeetingStatusRequest,
} from '../models/meeting.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class MeetingService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/api/meetings`;

  /** Inicio: trae la cita activa (null/204 si no tiene). */
  obtenerCitaActiva(patientId: number): Observable<MeetingResponse | null> {
    return this.http.get<MeetingResponse | null>(`${this.apiUrl}/patients/${patientId}/current`);
  }

  agendarCita(request: MeetingCreateRequest): Observable<MeetingResponse> {
    return this.http.post<MeetingResponse>(`${this.apiUrl}`, request);
  }

  cancelarCita(citaId: string, request: MeetingStatusRequest): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${citaId}/status`, request);
  }


}
