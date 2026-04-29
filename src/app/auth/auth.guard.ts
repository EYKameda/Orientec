import { Injectable } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router
} from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../service/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {

    if (this.authService.isAuthenticated()) {
      // Renovar sessão quando há atividade
      this.authService.renewSession();

      // Se a rota requer um módulo específico, verificar acesso
      if (route.data['module']) {
        if (this.authService.hasModuleAccess(route.data['module'])) {
          return true;
        } else {
          console.warn('Módulo não autorizado');
          this.router.navigate(['/acesso-negado']);
          return false;
        }
      }

      // Se a rota requer nível mínimo
      if (route.data['minLevel']) {
        const userLevel = this.authService.getUserLevel();
        if (userLevel && userLevel >= route.data['minLevel']) {
          return true;
        } else {
          console.warn('Nível insuficiente');
          this.router.navigate(['/acesso-negado']);
          return false;
        }
      }

      return true;
    } else {
      // Redirecionar para login
      this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }
  }
}

