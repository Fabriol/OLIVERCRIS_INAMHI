import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SolicitudService } from '../../../core/services/solicitud';
import { AuthService } from '../../../core/services/auth';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-dashboard-areas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-areas.html',
  styleUrls: ['./dashboard-areas.scss']
})
export class DashboardAreasComponent implements OnInit {
  usuarioActual: any = null;
  solicitudes: any[] = [];
  solicitudSeleccionada: any = null;
  cargando = false;

  formularioArea: any = {};
  errores: any = {};

  constructor(
    private solicitudService: SolicitudService,
    private authService: AuthService
  ) {}

  ngOnInit = () => {
    this.usuarioActual = this.authService.getUsuarioActual();
    this.cargarSolicitudes();
  }

  cargarSolicitudes = () => {
    this.solicitudService.obtenerSolicitudesAreas().subscribe({
      next: (res: any) => {
        this.solicitudes = res.map((sol: any) => {
          let datosJson = sol.datos_json ? (typeof sol.datos_json === 'string' ? JSON.parse(sol.datos_json) : sol.datos_json) : {};
          let miEstado = 'PENDIENTE';
          
          if (datosJson.estadoAreas) {
            if (this.usuarioActual.rol === 'AREA_TIC') miEstado = datosJson.estadoAreas.tics;
            else if (this.usuarioActual.rol === 'AREA_FINANCIERA') miEstado = datosJson.estadoAreas.financiero;
            else if (this.usuarioActual.rol === 'AREA_DAF') miEstado = datosJson.estadoAreas.administrativo;
            else if (this.usuarioActual.rol === 'AREA_SEGURIDAD') miEstado = datosJson.estadoAreas.seguridad;
            else if (this.usuarioActual.rol === 'AREA_UPS') miEstado = datosJson.estadoAreas.ups;
          }
          return { ...sol, miEstado };
        });
      },
      error: () => {
        Swal.fire('Error', 'No se pudieron cargar las solicitudes', 'error');
      }
    });
  }

  seleccionarSolicitud = (solicitud: any) => {
    this.solicitudSeleccionada = solicitud;
    let datosPrevios = typeof solicitud.datos_json === 'string' ? JSON.parse(solicitud.datos_json) : (solicitud.datos_json || {});
    this.formularioArea = { ...datosPrevios };
    this.errores = {};
  }

  validarFormulario = () => {
    this.errores = {};
    let hayErrores = false;
    let rol = this.usuarioActual.rol;

    if (rol === 'AREA_TIC') {
      if (!this.formularioArea.tic_equipo_resp) { this.errores.tic_equipo_resp = 'Responsable requerido'; hayErrores = true; }
    } else if (rol === 'AREA_FINANCIERA') {
      if (!this.formularioArea.fin_dir_nombre) { this.errores.fin_dir_nombre = 'Director requerido'; hayErrores = true; }
    } else if (rol === 'AREA_DAF') {
      if (!this.formularioArea.bienes_resp) { this.errores.bienes_resp = 'Responsable requerido'; hayErrores = true; }
    } else if (rol === 'AREA_SEGURIDAD') {
      if (!this.formularioArea.seg_oficial_nombre) { this.errores.seg_oficial_nombre = 'Oficial requerido'; hayErrores = true; }
      if (!this.formularioArea.seg_resp) { this.errores.seg_resp = 'Responsable requerido'; hayErrores = true; }
    } else if (rol === 'AREA_UPS') {
      if (!this.formularioArea.jefe_inmediato) { this.errores.jefe_inmediato = 'Jefe inmediato requerido'; hayErrores = true; }
    }

    return hayErrores;
  }

  guardarValidacion = () => {
    if (this.validarFormulario()) {
      Swal.fire('Atención', 'Complete los campos obligatorios marcados', 'warning');
      return;
    }

    this.cargando = true;
    let payload = {
      id_solicitud: this.solicitudSeleccionada.id,
      area_rol: this.usuarioActual.rol,
      datos_area: this.formularioArea
    };

    this.solicitudService.actualizarDatosArea(payload).subscribe({
      next: (res: any) => {
        this.cargando = false;
        this.solicitudSeleccionada = null;
        Swal.fire('Éxito', res.mensaje, 'success');
        this.cargarSolicitudes();
      },
      error: (err: any) => {
        this.cargando = false;
        Swal.fire('Error', err.error?.error || 'Error al guardar', 'error');
      }
    });
  }

  cerrarSesion = () => {
    this.authService.logout();
  }

  volverLista = () => {
    this.solicitudSeleccionada = null;
  }
}