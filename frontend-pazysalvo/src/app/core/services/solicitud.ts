import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SolicitudService {
  private API_URL = 'http://localhost:5000/api/solicitudes';

  constructor(private http: HttpClient) {}

  // Fase 1: Talento Humano
  crearSolicitud(data: any): Observable<any> {
    return this.http.post(this.API_URL, data);
  }

  obtenerSolicitudes(): Observable<any> {
    return this.http.get(this.API_URL);
  }

  // Fase 2: Ex Funcionario
  obtenerSolicitudCedula(cedula: string): Observable<any> {
    return this.http.get(`${this.API_URL}/${cedula}`);
  }

  actualizarDatosExfuncionario(data: any): Observable<any> {
    return this.http.put(`${this.API_URL}/exfuncionario`, data);
  }

  // Fase 3: Áreas (TICS, UPS, DAF, Financiero, Seguridad)
  obtenerSolicitudesAreas(): Observable<any> {
    return this.http.get(`${this.API_URL}/areas`);
  }

  actualizarDatosArea(data: any): Observable<any> {
    return this.http.put(`${this.API_URL}/areas`, data);
  }

  // Fase Final: Firma y Cierre (RRHH)
  subirFirmado(formData: FormData): Observable<any> {
    return this.http.post(`${this.API_URL}/subir-firmado`, formData);
  }

  obtenerSolicitudesCierre(): Observable<any> {
    return this.http.get(`${this.API_URL}/cierre`);
  }

  finalizarProceso(data: any): Observable<any> {
    return this.http.put(`${this.API_URL}/cierre`, data);
  }
}