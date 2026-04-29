import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-dashboard-th',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-950 text-white p-8">
      <div class="max-w-7xl mx-auto space-y-8">
        
        <div class="flex justify-between items-center bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-lg shadow-purple-900/20">
          <h1 class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-orange-400">Gestión de Talento Humano</h1>
          <button (click)="cerrarSesion()" class="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-semibold transition-all">Salir</button>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div class="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-xl h-fit">
            <h2 class="text-xl font-bold text-green-400 mb-6">Iniciar Paz y Salvo</h2>
            <form [formGroup]="formularioRegistro" (ngSubmit)="crearSolicitud()" class="space-y-4">
              <div>
                <label class="block text-sm text-gray-400 mb-1">Cédula del Ex Funcionario</label>
                <input type="text" formControlName="cedula" maxlength="10" class="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Nombres</label>
                <input type="text" formControlName="nombres" class="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Apellidos</label>
                <input type="text" formControlName="apellidos" class="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Correo Electrónico</label>
                <input type="email" formControlName="correo" class="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Área a la que perteneció</label>
                <input type="text" formControlName="area" class="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500">
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">Cargo que ocupaba</label>
                <input type="text" formControlName="cargo" class="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500">
              </div>
              
              <button type="submit" [disabled]="formularioRegistro.invalid" class="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-700 disabled:text-gray-500 text-white font-bold py-3 px-4 rounded-lg transition-all mt-6">
                Generar Trámite
              </button>
            </form>
          </div>

          <div class="lg:col-span-2 bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-xl flex flex-col">
            <h2 class="text-xl font-bold text-orange-400 mb-6">Estado de Trámites</h2>
            <div class="overflow-x-auto rounded-lg border border-gray-800">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="bg-gray-950 border-b border-gray-800">
                    <th class="py-4 px-4 text-gray-400 font-medium">Cédula</th>
                    <th class="py-4 px-4 text-gray-400 font-medium">Ex Funcionario</th>
                    <th class="py-4 px-4 text-gray-400 font-medium">Área</th>
                    <th class="py-4 px-4 text-gray-400 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let sol of solicitudes" class="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                    <td class="py-3 px-4 text-gray-300">{{sol.cedula}}</td>
                    <td class="py-3 px-4 font-medium text-white">{{sol.nombres}} {{sol.apellidos}}</td>
                    <td class="py-3 px-4 text-gray-400">{{sol.area}}</td>
                    <td class="py-3 px-4">
                      <span class="px-3 py-1 rounded-full text-xs font-bold"
                            [ngClass]="{
                              'bg-yellow-500/20 text-yellow-400': sol.estado === 'PENDIENTE',
                              'bg-purple-500/20 text-purple-400': sol.estado === 'EN_REVISION',
                              'bg-green-500/20 text-green-400': sol.estado === 'APROBADO',
                              'bg-red-500/20 text-red-400': sol.estado === 'NEGADO'
                            }">
                        {{sol.estado}}
                      </span>
                    </td>
                  </tr>
                  <tr *ngIf="solicitudes.length === 0">
                    <td colspan="4" class="py-8 text-center text-gray-500">No hay trámites registrados.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  `
})
export class DashboardThComponent implements OnInit {
  formularioRegistro!: FormGroup;
  solicitudes: any[] = [];
  apiUrl = 'http://localhost:5000/api/solicitudes';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    this.formularioRegistro = this.fb.group({
      cedula: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      nombres: ['', Validators.required],
      apellidos: ['', Validators.required],
      correo: ['', [Validators.required, Validators.email]],
      area: ['', Validators.required],
      cargo: ['', Validators.required]
    });
    this.cargarSolicitudes();
  }

  cargarSolicitudes = () => {
    let request = this.http.get<any[]>(this.apiUrl);
    request.subscribe({
      next: (data) => {
        this.solicitudes = data;
      },
      error: () => {
        Swal.fire('Error', 'No se pudieron cargar las solicitudes', 'error');
      }
    });
  }

  crearSolicitud = () => {
    if (this.formularioRegistro.invalid) {
      Swal.fire('Error', 'Complete todos los campos correctamente', 'error');
      return;
    }

    let payload = this.formularioRegistro.value;
    let request = this.http.post(this.apiUrl, payload);

    request.subscribe({
      next: (res: any) => {
        Swal.fire('Éxito', res.mensaje, 'success');
        this.formularioRegistro.reset();
        this.cargarSolicitudes();
      },
      error: (err) => {
        Swal.fire('Error', err.error.error || 'Error al crear la solicitud', 'error');
      }
    });
  }

  cerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.router.navigate(['/login']);
  }
}