import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../../core/services/admin';
import { AuthService } from '../../../core/services/auth';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-admin.html',
  styleUrls: ['./dashboard-admin.scss']
})
export class DashboardAdminComponent implements OnInit {
  usuarios: any[] = [];
  logsHistorial: any[] = [];
  solicitudesAuditoria: any[] = [];
  solicitudesFiltradas: any[] = [];
  solicitudDetalle: any = null;
  
  vistaActual: 'USUARIOS' | 'LOGS' | 'HISTORIAL' = 'USUARIOS';
  modoEdicion = false;
  cargando = false;

  formularioUsuario: any = {
    cedula: '', nombres: '', apellidos: '', correo: '', telefono: '', area: '', cargo: '', rol: '', estado: 'ACTIVO'
  };

  filtros: any = {
    estado: '', fechaInicio: '', fechaFin: '', usuario: ''
  };

  errores: any = {};

  constructor(private adminService: AdminService, private authService: AuthService, private router: Router) {}

  ngOnInit() {
    this.cargarUsuarios();
  }

  cambiarVista(vista: 'USUARIOS' | 'LOGS' | 'HISTORIAL') {
    this.vistaActual = vista;
    if (vista === 'USUARIOS') this.cargarUsuarios();
    if (vista === 'LOGS') this.cargarLogs();
    if (vista === 'HISTORIAL') this.cargarAuditoria();
  }

  cargarUsuarios() {
    this.adminService.obtenerUsuarios().subscribe({
      next: (res) => this.usuarios = res,
      error: () => Swal.fire('Error', 'No se pudieron cargar los usuarios', 'error')
    });
  }

  guardarUsuario() {
    this.cargando = true;
    if (this.modoEdicion) {
      this.adminService.actualizarUsuario(this.formularioUsuario.cedula, this.formularioUsuario).subscribe({
        next: () => {
          this.cargando = false;
          Swal.fire('Éxito', 'Usuario actualizado', 'success');
          this.limpiarFormularioUsuario();
          this.cargarUsuarios();
        },
        error: (err) => {
          this.cargando = false;
          Swal.fire('Error', err.error?.error || 'Error al actualizar', 'error');
        }
      });
    } else {
      this.adminService.crearUsuario(this.formularioUsuario).subscribe({
        next: () => {
          this.cargando = false;
          Swal.fire('Éxito', 'Usuario creado', 'success');
          this.limpiarFormularioUsuario();
          this.cargarUsuarios();
        },
        error: (err) => {
          this.cargando = false;
          Swal.fire('Error', err.error?.error || 'Error al crear', 'error');
        }
      });
    }
  }

  editarUsuario(user: any) {
    this.modoEdicion = true;
    this.formularioUsuario = { ...user };
  }

  eliminarUsuario(cedula: string) {
    Swal.fire({
      title: '¿Está seguro?',
      text: "Esta acción no se puede revertir",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.adminService.eliminarUsuario(cedula).subscribe({
          next: () => {
            Swal.fire('Eliminado', 'El usuario ha sido eliminado.', 'success');
            this.cargarUsuarios();
          },
          error: (err) => Swal.fire('No permitido', err.error?.error || 'Error al eliminar', 'error')
        });
      }
    });
  }

  limpiarFormularioUsuario() {
    this.modoEdicion = false;
    this.formularioUsuario = { cedula: '', nombres: '', apellidos: '', correo: '', telefono: '', area: '', cargo: '', rol: '', estado: 'ACTIVO' };
    this.errores = {};
  }

  cargarLogs() {
    this.adminService.obtenerLogs().subscribe({
      next: (res) => this.logsHistorial = res,
      error: () => Swal.fire('Error', 'No se pudieron cargar los logs', 'error')
    });
  }

  cargarAuditoria() {
    this.adminService.obtenerAuditoria().subscribe({
      next: (res) => {
        this.solicitudesAuditoria = res;
        this.solicitudesFiltradas = res;
      },
      error: () => Swal.fire('Error', 'No se pudo cargar la auditoría', 'error')
    });
  }

  aplicarFiltros() {
    this.solicitudesFiltradas = this.solicitudesAuditoria.filter(sol => {
      let cumpleEstado = this.filtros.estado ? sol.estado_proceso === this.filtros.estado : true;
      let cumpleUsuario = this.filtros.usuario ? (sol.cedula.includes(this.filtros.usuario) || sol.exfuncionario.toLowerCase().includes(this.filtros.usuario.toLowerCase())) : true;
      return cumpleEstado && cumpleUsuario;
    });
  }

  limpiarFiltros() {
    this.filtros = { estado: '', fechaInicio: '', fechaFin: '', usuario: '' };
    this.solicitudesFiltradas = [...this.solicitudesAuditoria];
  }

  verDetalles(solicitud: any) {
    this.solicitudDetalle = solicitud;
  }

  cerrarDetalles() {
    this.solicitudDetalle = null;
  }

  exportarAuditoriaExcel() {
    let excelData = this.solicitudesAuditoria.map((item: any) => {
      let e = item.datos_extra?.estadoAreas || {};
      return {
        'Cédula': item.cedula,
        'Ex Funcionario': item.exfuncionario,
        'Área/Unidad': item.area,
        'Estado Proceso': item.estado_proceso,
        'Fecha Creación': new Date(item.fecha_creacion).toLocaleString(),
        'Estado TIC': e.tics || 'N/A',
        'Estado Financiero': e.financiero || 'N/A',
        'Estado DAF': e.administrativo || 'N/A',
        'Estado Seguridad': e.seguridad || 'N/A',
        'Estado UPS': e.ups || 'N/A'
      };
    });

    let worksheet = XLSX.utils.json_to_sheet(excelData);
    let workbook = { Sheets: { 'Auditoría': worksheet }, SheetNames: ['Auditoría'] };
    let excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/octet-stream' });
    const url = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Auditoria_Paz_Salvo.xlsx';
    link.click();
  }

  cerrarSesion() {
    this.authService.logout();
  }
}