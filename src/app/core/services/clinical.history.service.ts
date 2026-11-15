import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { clinicalHistoryRequest, clinicalHistoryResponse } from '../models/clinical.history.model';

@Injectable({ providedIn: 'root' })
export class HistoryService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/api/clinical-history`;

  obtenerHistorialClinico(userId: number): Observable<clinicalHistoryResponse[]> {
    return this.http.get<clinicalHistoryResponse[]>(`${this.apiUrl}/patient/${userId}`, {});
  }

  agregarHistoriaClinica(userId: number, request: clinicalHistoryRequest): Observable<clinicalHistoryResponse> {
    return this.http.post<clinicalHistoryResponse>(`${this.apiUrl}/patient/${userId}`, request);
  }
}
