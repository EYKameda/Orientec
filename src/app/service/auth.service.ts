import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginResponse, AuthUser } from '../models/funcionario';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiAuthUrl = environment.apiUrlAuth;
  private sessionTimeoutDuration = environment.sessionTimeout; // em minutos
  private sessionTimeoutTimer: ReturnType<typeof setTimeout> | null = null;

  private authUserSubject = new BehaviorSubject<AuthUser | null>(this.getUserFromStorage());
  public authUser$ = this.authUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    // Restaurar sessão se existir
    const savedUser = this.getUserFromStorage();
    if (savedUser && this.isTokenValid(savedUser)) {
      this.authUserSubject.next(savedUser);
      this.startSessionTimeout();
    } else {
      this.clearStorage();
    }
  }

  /**
   * Efetua login do funcionário
   */
  login(login: string, senha: string): Observable<LoginResponse> {
    return new Observable(observer => {
      this.http.post<LoginResponse>(`${this.apiAuthUrl}/login`, { login, senha })
        .subscribe({
          next: (response) => {
            const authUser: AuthUser = {
              funcionario: response.funcionario,
              token: response.token,
              tokenExpiry: Date.now() + (response.expiresIn * 1000)
            };

            // Salvar no localStorage
            localStorage.setItem('authUser', JSON.stringify(authUser));

            // Atualizar subject
            this.authUserSubject.next(authUser);

            // Iniciar timer de expiração
            this.startSessionTimeout();

            observer.next(response);
            observer.complete();
          },
          error: (err) => {
            observer.error(err);
          }
        });
    });
  }

  /**
   * Efetua logout do funcionário
   */
  logout(): void {
    // Limpar timeout
    if (this.sessionTimeoutTimer) {
      clearTimeout(this.sessionTimeoutTimer);
    }

    // Limpar storage
    this.clearStorage();

    // Atualizar subject
    this.authUserSubject.next(null);

    // Redirecionar para login
    this.router.navigate(['/login']);
  }

  /**
   * Retorna o usuário autenticado atual
   */
  getCurrentUser(): AuthUser | null {
    return this.authUserSubject.value;
  }

  /**
   * Retorna o token JWT
   */
  getToken(): string | null {
    const user = this.authUserSubject.value;
    if (user && this.isTokenValid(user)) {
      return user.token;
    }
    this.logout();
    return null;
  }

  /**
   * Verifica se o usuário está autenticado
   */
  isAuthenticated(): boolean {
    const user = this.authUserSubject.value;
    return user != null && this.isTokenValid(user);
  }

  /**
   * Verifica se o token é válido
   */
  private isTokenValid(user: AuthUser): boolean {
    return user && user.tokenExpiry > Date.now();
  }

  /**
   * Inicia o timer de expiração de sessão
   */
  private startSessionTimeout(): void {
    // Limpar timeout anterior se existir
    if (this.sessionTimeoutTimer) {
      clearTimeout(this.sessionTimeoutTimer);
    }

    // Configurar novo timeout
    const timeoutMs = this.sessionTimeoutDuration * 60 * 1000;
    this.sessionTimeoutTimer = setTimeout(() => {
      this.logout();
    }, timeoutMs);
  }

  /**
   * Renova a sessão (call quando há atividade do usuário)
   */
  renewSession(): void {
    const user = this.authUserSubject.value;
    if (user && user.token) {
      user.tokenExpiry = Date.now() + (this.sessionTimeoutDuration * 60 * 1000);
      localStorage.setItem('authUser', JSON.stringify(user));
      this.startSessionTimeout();
    }
  }

  /**
   * Limpa o armazenamento
   */
  private clearStorage(): void {
    localStorage.removeItem('authUser');
  }

  /**
   * Recupera dados do usuário do localStorage
   */
  private getUserFromStorage(): AuthUser | null {
    const data = localStorage.getItem('authUser');
    if (data) {
      try {
        return JSON.parse(data);
      } catch {
        return null;
      }
    }
    return null;
  }

  /**
   * Verifica se funcionário tem acesso a um módulo específico
   */
  hasModuleAccess(moduleName: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    const modulos: { [key: string]: boolean } = {
      'backup': user.funcionario.modulo_backup || false,
      'cadastros': user.funcionario.modulo_cadastros || false,
      'caixa': user.funcionario.modulo_caixa || false,
      'estoque': user.funcionario.modulo_estoque || false,
      'financeiro': user.funcionario.modulo_financeiro || false,
      'gerencial': user.funcionario.modulo_gerencial || false,
      'os': user.funcionario.modulo_os || false,
      'ponto': user.funcionario.modulo_ponto || false,
      'tabelas': user.funcionario.modulo_tabelas || false,
      'vendas': user.funcionario.modulo_vendas || false
    };

    return modulos[moduleName] || false;
  }

  /**
   * Retorna o nível do funcionário
   */
  getUserLevel(): number | null {
    const user = this.getCurrentUser();
    return user?.funcionario.nivel || null;
  }
}
