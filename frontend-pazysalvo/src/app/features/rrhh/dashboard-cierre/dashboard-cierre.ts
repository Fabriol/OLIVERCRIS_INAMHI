import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SolicitudService } from '../../../core/services/solicitud';
import { AuthService } from '../../../core/services/auth';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-dashboard-cierre',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-cierre.html',
  styleUrls: ['./dashboard-cierre.scss']
})
export class DashboardCierreComponent implements OnInit {
  solicitudes: any[] = [];
  solicitudSeleccionada: any = null;
  cargando = false;
  observacionRechazo = '';
  documentoUrl = '';

  formularioRrhh: any = {
    rh_cursos_si: false, rh_cursos_no: false,
    rh_eval_si: false, rh_eval_no: false,
    rh_viajes_si: false, rh_viajes_no: false,
    rh_siith_si: false, rh_siith_no: false,
    rh_dias_vacaciones: '', rh_num_cert_vac: '',
    rh_dec_jur_si: false, rh_dec_jur_no: false, rh_num_dec_jur: '',
    rh_credencial_si: false, rh_credencial_no: false,
    rh_cd_si: false, rh_cd_no: false,
    rh_ropa_si: false, rh_ropa_no: false,
    rh_dir_nombre: '', recep_fecha: '', recep_hojas: '', recep_nombre: '', recep_cargo: ''
  };

  errores: any = {};

  constructor(
    private solicitudService: SolicitudService,
    private authService: AuthService
  ) {}

  ngOnInit = () => {
    this.cargarSolicitudes();
  }

  cargarSolicitudes = () => {
    this.solicitudService.obtenerSolicitudesCierre().subscribe({
      next: (res: any) => {
        this.solicitudes = res.map((sol: any) => {
          let datosJson = sol.datos_json ? (typeof sol.datos_json === 'string' ? JSON.parse(sol.datos_json) : sol.datos_json) : {};
          let areasListas = false;
          if (datosJson.estadoAreas) {
            let e = datosJson.estadoAreas;
            areasListas = (e.ups === 'COMPLETADO' && e.tics === 'COMPLETADO' && e.financiero === 'COMPLETADO' && e.administrativo === 'COMPLETADO' && e.seguridad === 'COMPLETADO');
          }
          return { ...sol, areasListas };
        });
      },
      error: () => {
        Swal.fire('Error', 'No se pudieron cargar las solicitudes', 'error');
      }
    });
  }

  seleccionarSolicitud = (solicitud: any) => {
    this.solicitudSeleccionada = solicitud;
    this.documentoUrl = solicitud.documento_firmado_url || '';
    let datosPrevios = typeof solicitud.datos_json === 'string' ? JSON.parse(solicitud.datos_json) : (solicitud.datos_json || {});
    this.formularioRrhh = { ...this.formularioRrhh, ...datosPrevios };
    this.errores = {};
    this.observacionRechazo = '';
  }

  validarAprobacion = () => {
    this.errores = {};
    let hayErrores = false;

    if (!this.formularioRrhh.rh_dir_nombre) { this.errores.rh_dir_nombre = 'Falta Director de RRHH'; hayErrores = true; }
    if (!this.formularioRrhh.recep_fecha) { this.errores.recep_fecha = 'Falta fecha de recepción'; hayErrores = true; }
    if (!this.formularioRrhh.recep_hojas) { this.errores.recep_hojas = 'Falta número de hojas'; hayErrores = true; }
    
    return hayErrores;
  }

  procesarCierre = (estado: string) => {
    if (estado === 'APROBADO' && this.validarAprobacion()) {
      Swal.fire('Atención', 'Complete los campos obligatorios de RRHH antes de aprobar', 'warning');
      return;
    }

    if (estado === 'NEGADO' && !this.observacionRechazo.trim()) {
      Swal.fire('Atención', 'Debe ingresar una observación justificando el rechazo', 'warning');
      return;
    }

    this.cargando = true;
    let payload = {
      id_solicitud: this.solicitudSeleccionada.id,
      id_exfuncionario: this.solicitudSeleccionada.id_exfuncionario,
      datos_rrhh: this.formularioRrhh,
      estado_final: estado,
      observacion: this.observacionRechazo
    };

    this.solicitudService.finalizarProceso(payload).subscribe({
      next: (res: any) => {
        this.cargando = false;
        this.solicitudSeleccionada = null;
        Swal.fire('Proceso Finalizado', res.mensaje, 'success');
        this.cargarSolicitudes();
      },
      error: (err: any) => {
        this.cargando = false;
        Swal.fire('Error', err.error?.error || 'Error al procesar', 'error');
      }
    });
  }

  verDocumento = () => {
    if (this.documentoUrl) {
      // El backend ahora sirve los archivos en /uploads/
      // Extraemos solo el nombre del archivo de la ruta guardada
      let nombreArchivo = this.documentoUrl.split('\\').pop()?.split('/').pop();
      let urlFinal = `http://localhost:5000/uploads/${nombreArchivo}`;
      window.open(urlFinal, '_blank');
    } else {
      Swal.fire('Aviso', 'El usuario aún no ha subido el documento firmado.', 'info');
    }
}

  volverLista = () => {
    this.solicitudSeleccionada = null;
  }

  cerrarSesion = () => {
    this.authService.logout();
  }
}