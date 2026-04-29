import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  let router = inject(Router);
  let token = localStorage.getItem('token');

  let authReq = req;
  if (token) {
    authReq = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        localStorage.clear();
        Swal.fire({
          title: 'Sesión Expirada',
          text: 'Su sesión ha caducado por seguridad. Ingrese nuevamente.',
          icon: 'info',
          confirmButtonText: 'Ir al Login'
        }).then(() => {
          router.navigate(['/login']);
        });
      }
      return throwError(() => error);
    })
  );
};