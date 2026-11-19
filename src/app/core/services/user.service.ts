import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';
import { UserResponse, UserUpdateRequest } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/api/users`;

  actualizarDatos(userId: number, request: UserUpdateRequest): Observable<UserResponse> {
    return this.http.patch<UserResponse>(`${this.apiUrl}/${userId}`, request);
  }

  obtenerUsuario (userId: number): Observable<UserResponse>{
    return this.http.get<UserResponse>(`${this.apiUrl}/${userId}`);
  }
}
