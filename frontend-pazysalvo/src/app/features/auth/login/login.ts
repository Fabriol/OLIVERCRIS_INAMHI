import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-100">
      <div class="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-bold text-gray-900">Sistema Paz y Salvo</h2>
          <p class="text-gray-500 mt-2">Ingrese sus credenciales</p>
        </div>
        
        <form (ngSubmit)="onLogin()" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-700">Cédula</label>
            <input type="text" [(ngModel)]="credenciales.cedula" name="cedula" maxlength="10" required
              class="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700">Contraseña</label>
            <input type="password" [(ngModel)]="credenciales.password" name="password" required
              class="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500">
          </div>
          
          <button type="submit" [disabled]="cargando"
            class="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
            {{ cargando ? 'Verificando...' : 'Ingresar al Sistema' }}
          </button>
        </form>
      </div>
    </div>
  `
})
export class Logincomponent {
  credenciales = { cedula: '', password: '' };
  cargando = false;

  constructor(private authService: AuthService, private router: Router) {}

  onLogin = () => {
    if (!this.credenciales.cedula || !this.credenciales.password) {
      Swal.fire('Atención', 'Complete todos los campos', 'warning');
      return;
    }

    this.cargando = true;
    this.authService.login(this.credenciales.cedula, this.credenciales.password).subscribe({
      next: (res) => {
        this.cargando = false;
        let rol = res.usuario.rol;
        
        if (rol === 'TALENTO_HUMANO') {
          this.router.navigate(['/dashboard/th']);
        } else if (rol === 'EX_FUNCIONARIO') {
          this.router.navigate(['/dashboard/exfuncionario']);
        } else if (rol === 'ADMINISTRADOR') {
          this.router.navigate(['/dashboard/admin']);
        } else if (rol === 'RECURSOS_HUMANOS') {
          this.router.navigate(['/dashboard/rrhh/cierre']);
        } else {
          this.router.navigate(['/dashboard/area']);
        }
      },
      error: (err) => {
        this.cargando = false;
        Swal.fire('Error', err.error.error || 'Error de conexión', 'error');
      }
    });
  }
}