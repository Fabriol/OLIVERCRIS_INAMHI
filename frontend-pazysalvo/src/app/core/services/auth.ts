import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private API_URL = 'http://localhost:5000/api/auth';

  constructor(private http: HttpClient, private router: Router) {}

  login = (cedula: string, password: string) => {
    return this.http.post<any>(`${this.API_URL}/login`, { cedula, password }).pipe(
      tap(res => {
        if (res.token) {
          localStorage.setItem('token', res.token);
          localStorage.setItem('usuario', JSON.stringify(res.usuario));
        }
      })
    );
  }

  logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.router.navigate(['/login']);
  }

  getToken = () => localStorage.getItem('token');
  
  getUsuarioActual = () => {
    let userStr = localStorage.getItem('usuario');
    return userStr ? JSON.parse(userStr) : null;
  }
}