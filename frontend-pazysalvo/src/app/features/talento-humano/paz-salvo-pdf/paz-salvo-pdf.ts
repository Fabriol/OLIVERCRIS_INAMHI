import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { SolicitudService } from '../../../core/services/solicitud';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

let FORMULARIO_BASE = {
  cedula: '',
  apellidos: '',
  nombres: '',
  nombres_completos: '',
  regimen_laboral: '',
  mod_permanente: false,
  mod_provisional: false,
  mod_ocasional: false,
  mod_trabajo: false,
  cargo: '',
  grupo_ocupacional: '',
  unidad: '',
  unidad_actual: '',
  desde: '',
  hasta: '',
  direccion_domicilio: '',
  celular: '',
  emergencia: '',
  email1: '',
  email2: '',
  provincia: '',
  canton: '',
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

@Component({
  selector: 'app-paz-salvo-pdf',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './paz-salvo-pdf.html',
  styleUrls: ['./paz-salvo-pdf.scss']
})
export class PazSalvoPdfComponent implements OnInit {
  @ViewChild('pdfContent', { static: false }) pdfContent!: ElementRef;

  formulario: any = { ...FORMULARIO_BASE };
  exportando = false;
  cedulaRuta = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private solicitudService: SolicitudService
  ) {}

  ngOnInit = () => {
    this.cedulaRuta = this.route.snapshot.paramMap.get('cedula') || '';
    if (this.cedulaRuta) {
      this.cargarDatos();
    }
  }

  cargarDatos = () => {
    this.solicitudService.obtenerSolicitudCedula(this.cedulaRuta).subscribe({
      next: (data: any) => {
        this.formulario = { ...this.formulario, ...data };
        this.formulario.nombres_completos = `${data.nombres} ${data.apellidos}`;
        this.formulario.unidad_actual = data.area;
      },
      error: () => {
        Swal.fire('Error', 'No se pudieron cargar los datos', 'error');
      }
    });
  }

  volver = () => {
    this.router.navigate(['/dashboard/th']);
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
}