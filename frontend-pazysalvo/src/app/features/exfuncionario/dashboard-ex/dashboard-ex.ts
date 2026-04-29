import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SolicitudService } from '../../../core/services/solicitud';
import { AuthService } from '../../../core/services/auth';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

@Component({
  selector: 'app-dashboard-ex',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-ex.html',
  styleUrls: ['./dashboard-ex.scss']
})
export class DashboardExComponent implements OnInit {
  @ViewChild('pdfContent', { static: false }) pdfContent!: ElementRef;

  usuarioActual: any = null;
  estadoSolicitud: string = 'PENDIENTE';
  cargando = false;
  exportando = false;
  archivoSeleccionado: File | null = null;
  documentoFirmadoUrl: string | null = null;

  estadoAreas: any = {
    tics: 'PENDIENTE',
    financiero: 'PENDIENTE',
    administrativo: 'PENDIENTE',
    seguridad: 'PENDIENTE',
    recursos_humanos: 'PENDIENTE'
  };

  formulario: any = {
    cedula: '',
    nombres: '',
    apellidos: '',
    nombres_completos: '',
    desde: '',
    hasta: '',
    direccion_domicilio: '',
    celular: '',
    emergencia: '',
    email1: '',
    email2: '',
    provincia: '',
    canton: '',
    regimen_laboral: '',
    lugar_trabajo: '',
    mod_permanente: false,
    mod_provisional: false,
    mod_ocasional: false,
    mod_trabajo: false,
    cargo: '',
    grupo_ocupacional: '',
    unidad: '',
    unidad_actual: '',
    lugar_planta: false,
    lugar_desconcentrados: false,
    info_fin_si: false,
    info_fin_no: false,
    info_fin_resp: '',
    info_fin_firma: '',
    fe_pres_si: false,
    fe_pres_no: false,
    fe_pres_resp: '',
    fe_pres_firma: '',
    doc_fis_dig_si: false,
    doc_fis_dig_no: false,
    doc_fis_dig_resp: '',
    doc_fis_dig_firma: '',
    admin_contrato_si: false,
    admin_contrato_no: false,
    desc_contrato: '',
    num_memo_admin: '',
    jefe_inmediato: '',
    bienes_si: false,
    bienes_no: false,
    num_acta_bienes: '',
    bienes_resp: '',
    bienes_firma: '',
    deducibles_si: false,
    deducibles_no: false,
    valor_deducibles: '',
    deducibles_resp: '',
    deducibles_firma: '',
    pasajes_si: false,
    pasajes_no: false,
    valor_pasajes: '',
    pasajes_resp: '',
    pasajes_firma: '',
    quipux_cero_si: false,
    quipux_cero_no: false,
    quipux_recibe_nombre: '',
    claves_unidad_si: false,
    claves_unidad_no: false,
    quipux_claves_firma: '',
    obs_claves_unidad: '',
    acta_claves_si: false,
    acta_claves_no: false,
    tic_equipo_si: false,
    tic_equipo_no: false,
    tic_equipo_obs: '',
    tic_equipo_resp: '',
    tic_equipo_firma: '',
    tic_ip_si: false,
    tic_ip_no: false,
    tic_retiro_si: false,
    tic_retiro_no: false,
    tic_backup_si: false,
    tic_backup_no: false,
    tic_backup_ruta: '',
    tic_backup_resp: '',
    tic_backup_firma: '',
    tic_correo_si: false,
    tic_correo_no: false,
    tic_cuentas_obs: '',
    tic_cuentas_resp: '',
    tic_cuentas_firma: '',
    tic_esigef_si: false,
    tic_esigef_no: false,
    tic_spryn_si: false,
    tic_spryn_no: false,
    tic_quipux_si: false,
    tic_quipux_no: false,
    tic_esbye_si: false,
    tic_esbye_no: false,
    tic_tarjeta_si: false,
    tic_tarjeta_no: false,
    fin_saldos_si: false,
    fin_saldos_no: false,
    fin_saldos_valor: '',
    fin_saldos_obs: '',
    fin_saldos_resp: '',
    fin_saldos_firma: '',
    fin_anticipo_si: false,
    fin_anticipo_no: false,
    fin_anticipo_valor: '',
    fin_anticipo_obs: '',
    fin_anticipo_resp: '',
    fin_anticipo_firma: '',
    fin_recuperacion_si: false,
    fin_recuperacion_no: false,
    fin_recuperacion_valor: '',
    fin_recuperacion_obs: '',
    fin_recuperacion_resp: '',
    fin_recuperacion_firma: '',
    fin_muebles_si: false,
    fin_muebles_no: false,
    fin_muebles_valor: '',
    fin_muebles_obs: '',
    fin_muebles_resp: '',
    fin_muebles_firma: '',
    fin_dir_nombre: '',
    seg_digitales_si: false,
    seg_digitales_no: false,
    seg_informe_si: false,
    seg_informe_no: false,
    seg_oficial_nombre: '',
    seg_resp: '',
    seg_firma: '',
    seg_fisicos_si: false,
    seg_fisicos_no: false,
    seg_verificacion_si: false,
    seg_verificacion_no: false,
    rh_cursos_si: false,
    rh_cursos_no: false,
    rh_cursos_resp: '',
    rh_cursos_firma: '',
    rh_eval_si: false,
    rh_eval_no: false,
    rh_eval_resp: '',
    rh_eval_firma: '',
    rh_viajes_si: false,
    rh_viajes_no: false,
    rh_viajes_resp: '',
    rh_viajes_firma: '',
    rh_siith_si: false,
    rh_siith_no: false,
    rh_siith_resp: '',
    rh_siith_firma: '',
    rh_dias_vacaciones: '',
    rh_num_cert_vac: '',
    rh_vac_firma: '',
    rh_dec_jur_si: false,
    rh_dec_jur_no: false,
    rh_num_dec_jur: '',
    rh_dec_jur_firma: '',
    rh_credencial_si: false,
    rh_credencial_no: false,
    rh_acta_bienes_obs: '',
    rh_acta_bienes_firma: '',
    rh_cd_si: false,
    rh_cd_no: false,
    rh_ropa_si: false,
    rh_ropa_no: false,
    rh_dir_nombre: '',
    recep_fecha: '',
    recep_hojas: '',
    recep_nombre: '',
    recep_firma: '',
    recep_cargo: ''
  };

  errores: any = {
    desde: '',
    hasta: '',
    direccion_domicilio: '',
    celular: '',
    emergencia: '',
    provincia: '',
    canton: '',
    regimen_laboral: '',
    lugar_trabajo: ''
  };

  constructor(
    private solicitudService: SolicitudService,
    private authService: AuthService
  ) {}

  ngOnInit = () => {
    this.usuarioActual = this.authService.getUsuarioActual();
    this.cargarMiSolicitud();
  }

  cargarMiSolicitud = () => {
    let cedula = this.usuarioActual?.cedula || JSON.parse(atob(this.authService.getToken()!.split('.')[1])).cedula;
    
    this.solicitudService.obtenerSolicitudCedula(cedula).subscribe({
      next: (res: any) => {
        this.estadoSolicitud = res.estado;
        this.documentoFirmadoUrl = res.documento_firmado_url;
        
        this.formulario.cedula = res.cedula;
        this.formulario.nombres = res.nombres;
        this.formulario.apellidos = res.apellidos;
        this.formulario.nombres_completos = `${res.nombres} ${res.apellidos}`;
        this.formulario.correo = res.correo;
        this.formulario.email1 = res.correo;
        this.formulario.area = res.area;
        this.formulario.unidad_actual = res.area;
        this.formulario.cargo = res.cargo;

        if (res.datos_json) {
          let datosParseados = typeof res.datos_json === 'string' ? JSON.parse(res.datos_json) : res.datos_json;
          this.formulario = { ...this.formulario, ...datosParseados };
          this.estadoAreas = datosParseados.estadoAreas || this.estadoAreas;
        }
      },
      error: () => {
        Swal.fire('Error', 'No se pudo cargar su información', 'error');
      }
    });
  }

  validarCampo = (campo: string) => {
    let numerosRegex = /^[0-9]+$/;

    if (campo === 'desde' || campo === 'todos') {
      if (!this.formulario.desde) this.errores.desde = 'Fecha de ingreso obligatoria';
      else this.errores.desde = '';
    }

    if (campo === 'hasta' || campo === 'todos') {
      if (!this.formulario.hasta) this.errores.hasta = 'Fecha de salida obligatoria';
      else if (new Date(this.formulario.hasta) < new Date(this.formulario.desde)) this.errores.hasta = 'La salida no puede ser antes del ingreso';
      else this.errores.hasta = '';
    }

    if (campo === 'direccion_domicilio' || campo === 'todos') {
      if (!this.formulario.direccion_domicilio.trim()) this.errores.direccion_domicilio = 'Dirección obligatoria';
      else this.errores.direccion_domicilio = '';
    }

    if (campo === 'celular' || campo === 'todos') {
      if (!this.formulario.celular) this.errores.celular = 'Celular obligatorio';
      else if (!numerosRegex.test(this.formulario.celular) || this.formulario.celular.length < 10) this.errores.celular = 'Debe ser un número válido de 10 dígitos';
      else this.errores.celular = '';
    }

    if (campo === 'emergencia' || campo === 'todos') {
      if (!this.formulario.emergencia) this.errores.emergencia = 'Contacto de emergencia obligatorio';
      else if (!numerosRegex.test(this.formulario.emergencia)) this.errores.emergencia = 'Solo números';
      else this.errores.emergencia = '';
    }

    if (campo === 'provincia' || campo === 'todos') {
      if (!this.formulario.provincia.trim()) this.errores.provincia = 'Provincia obligatoria';
      else this.errores.provincia = '';
    }

    if (campo === 'canton' || campo === 'todos') {
      if (!this.formulario.canton.trim()) this.errores.canton = 'Cantón obligatorio';
      else this.errores.canton = '';
    }

    if (campo === 'regimen_laboral' || campo === 'todos') {
      if (!this.formulario.regimen_laboral) this.errores.regimen_laboral = 'Seleccione una modalidad';
      else this.errores.regimen_laboral = '';
    }

    if (campo === 'lugar_trabajo' || campo === 'todos') {
      if (!this.formulario.lugar_trabajo) this.errores.lugar_trabajo = 'Seleccione el lugar de trabajo';
      else this.errores.lugar_trabajo = '';
    }

    let hayErrores = false;
    for (let key in this.errores) {
      if (this.errores[key] !== '') hayErrores = true;
    }
    return hayErrores;
  }

  guardarDatos = () => {
    let hayErrores = this.validarCampo('todos');
    
    if (hayErrores) {
      Swal.fire('Atención', 'Corrija los campos marcados en rojo antes de enviar', 'warning');
      return;
    }

    this.cargando = true;
    
    if (this.formulario.regimen_laboral === 'NOMBRAMIENTO PERMANENTE') this.formulario.mod_permanente = true;
    if (this.formulario.regimen_laboral === 'NOMBRAMIENTO PROVISIONAL') this.formulario.mod_provisional = true;
    if (this.formulario.regimen_laboral === 'CONTRATO OCASIONAL') this.formulario.mod_ocasional = true;
    if (this.formulario.regimen_laboral === 'CONTRATO DE TRABAJO') this.formulario.mod_trabajo = true;

    if (this.formulario.lugar_trabajo === 'PLANTA CENTRAL') this.formulario.lugar_planta = true;
    if (this.formulario.lugar_trabajo === 'PROCESOS DESCONCENTRADOS') this.formulario.lugar_desconcentrados = true;

    let payload = {
      cedula: JSON.parse(atob(this.authService.getToken()!.split('.')[1])).cedula || this.usuarioActual?.cedula,
      formulario: { ...this.formulario, estadoAreas: this.estadoAreas }
    };

    this.solicitudService.actualizarDatosExfuncionario(payload).subscribe({
      next: (res: any) => {
        this.cargando = false;
        this.estadoSolicitud = 'EN_REVISION';
        Swal.fire('Proceso Iniciado', res.mensaje, 'success');
      },
      error: (err: any) => {
        this.cargando = false;
        Swal.fire('Error', err.error?.error || 'Error al guardar los datos', 'error');
      }
    });
  }

  exportarPDF = async () => {
    if (!this.pdfContent) return;
    this.exportando = true;
    
    try {
      let contenedor = this.pdfContent.nativeElement as HTMLElement;
      let paginas = contenedor.querySelectorAll('.pdf-page-a4');
      let pdf = new jsPDF('p', 'mm', 'a4');
      
      for (let i = 0; i < paginas.length; i++) {
        let pagina = paginas[i] as HTMLElement;
        let canvas = await html2canvas(pagina, {
          scale: 3, 
          useCORS: true, 
          backgroundColor: '#ffffff', 
          logging: false
        });

        if (i > 0) pdf.addPage('a4', 'p');
        pdf.addImage(canvas.toDataURL('image/png', 1.0), 'PNG', 0, 0, 210, 297, undefined, 'FAST');
      }

      pdf.save(`paz-y-salvo-${this.formulario.cedula}.pdf`);
      this.exportando = false;
    } catch (error) {
      this.exportando = false;
      Swal.fire('Error', 'No se pudo exportar el PDF', 'error');
    }
  }

  seleccionarArchivo = (event: any) => {
    let archivo = event.target.files[0];
    if (archivo && archivo.type === 'application/pdf') {
      this.archivoSeleccionado = archivo;
    } else {
      this.archivoSeleccionado = null;
      Swal.fire('Atención', 'Solo se permiten archivos en formato PDF', 'warning');
      event.target.value = '';
    }
  }

  subirDocumento = () => {
    if (!this.archivoSeleccionado) {
      Swal.fire('Atención', 'Debe seleccionar un archivo PDF', 'warning');
      return;
    }

    this.cargando = true;
    let formData = new FormData();
    formData.append('archivo', this.archivoSeleccionado);
    formData.append('cedula', JSON.parse(atob(this.authService.getToken()!.split('.')[1])).cedula || this.usuarioActual?.cedula);

    this.solicitudService.subirFirmado(formData).subscribe({
      next: (res: any) => {
        this.cargando = false;
        this.estadoSolicitud = 'APROBADO';
        Swal.fire('Éxito', res.mensaje, 'success');
        this.cargarMiSolicitud();
      },
      error: (err: any) => {
        this.cargando = false;
        Swal.fire('Error', err.error?.error || 'Error al subir el documento', 'error');
      }
    });
  }

  cerrarSesion = () => {
    this.authService.logout();
  }
}