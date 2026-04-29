import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private API_URL = 'http://localhost:5000/api/admin';

  constructor(private http: HttpClient) {}

  obtenerUsuarios(): Observable<any> {
    return this.http.get(`${this.API_URL}/usuarios`);
  }

  crearUsuario(usuario: any): Observable<any> {
    return this.http.post(`${this.API_URL}/usuarios`, usuario);
  }

  actualizarUsuario(cedula: string, usuario: any): Observable<any> {
    return this.http.put(`${this.API_URL}/usuarios/${cedula}`, usuario);
  }

  eliminarUsuario(cedula: string): Observable<any> {
    return this.http.delete(`${this.API_URL}/usuarios/${cedula}`);
  }

  obtenerAuditoria(): Observable<any> {
    return this.http.get(`${this.API_URL}/auditoria`);
  }

  obtenerLogs(): Observable<any> {
    return this.http.get(`${this.API_URL}/logs`);
  }
}