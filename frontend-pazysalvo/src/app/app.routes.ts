import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { Logincomponent } from './features/auth/login/login';
import { DashboardThComponent } from './features/talento-humano/dashboard-th/dashboard-th';
import { PazSalvoPdfComponent } from './features/talento-humano/paz-salvo-pdf/paz-salvo-pdf';
import { DashboardExComponent } from './features/exfuncionario/dashboard-ex/dashboard-ex';
import { DashboardAreasComponent } from './features/areas/dashboard-areas/dashboard-areas';
import { DashboardCierreComponent } from './features/rrhh/dashboard-cierre/dashboard-cierre';
import { DashboardAdminComponent } from './features/admin/dashboard-admin/dashboard-admin';



export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: Logincomponent },
  { path: 'dashboard/th', component: DashboardThComponent, canActivate: [authGuard] },
  { path: 'dashboard/th/pdf/:cedula', component: PazSalvoPdfComponent, canActivate: [authGuard] },
  { path: 'dashboard/exfuncionario', component: DashboardExComponent, canActivate: [authGuard] },
  { path: 'dashboard/area', component: DashboardAreasComponent, canActivate: [authGuard] },
  { path: 'dashboard/rrhh/cierre', component: DashboardCierreComponent, canActivate: [authGuard] },
  { path: 'dashboard/admin', component: DashboardAdminComponent, canActivate: [authGuard] }
];