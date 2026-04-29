# Exemplos de Uso - AuthService

## Como Usar o Serviço de Autenticação em Seus Componentes

### 1. Componente de Login

**Já implementado em:** `src/app/auth/login/login.component.ts`

```typescript
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  error: string | null = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit(): void {
    this.loginForm = this.formBuilder.group({
      login: ['', Validators.required],
      senha: ['', Validators.required]
    });
  }

  onSubmit(): void {
    this.authService.login(this.loginForm.value.login, this.loginForm.value.senha)
      .subscribe({
        next: () => this.router.navigate(['/']),
        error: (err) => this.error = err.error.message
      });
  }
}
```

### 2. Componente com Dados do Usuário

```typescript
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { AuthUser } from '../../models/funcionario';

@Component({
  selector: 'app-profile',
  template: `
    <div *ngIf="user$ | async as user">
      <h2>{{ user.funcionario.nome }}</h2>
      <p>Login: {{ user.funcionario.login }}</p>
      <p>Funcao: {{ user.funcionario.funcao }}</p>
      <p>Sede: {{ user.funcionario.sede }}</p>
      <p>Nível: {{ user.funcionario.nivel }}</p>
    </div>
  `
})
export class ProfileComponent {
  user$ = this.authService.authUser$;

  constructor(private authService: AuthService) {}
}
```

### 3. Componente com Logout

```typescript
import { Component } from '@angular/core';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-header',
  template: `
    <div *ngIf="authService.isAuthenticated()">
      <span>{{ (authService.authUser$ | async)?.funcionario.nome }}</span>
      <button (click)="logout()">Sair</button>
    </div>
  `
})
export class HeaderComponent {
  constructor(public authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
```

### 4. Componente com Controle de Módulo

```typescript
import { Component } from '@angular/core';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-vendas',
  template: `
    <div *ngIf="temAcessoVendas; else semAcesso">
      <h2>Módulo de Vendas</h2>
      <!-- Conteúdo do módulo -->
    </div>
    <ng-template #semAcesso>
      <p>Você não tem acesso a este módulo</p>
    </ng-template>
  `
})
export class VendasComponent {
  temAcessoVendas: boolean;

  constructor(private authService: AuthService) {
    this.temAcessoVendas = this.authService.hasModuleAccess('vendas');
  }
}
```

### 5. Componente com Renovação de Sessão

```typescript
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-cliente-list',
  template: `
    <div (mousemove)="renovarSessao()">
      <!-- Conteúdo do componente -->
    </div>
  `
})
export class ClienteListComponent implements OnInit {
  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    // Renovar sessão a cada 5 minutos
    setInterval(() => {
      if (this.authService.isAuthenticated()) {
        this.authService.renewSession();
      }
    }, 5 * 60 * 1000);
  }

  renovarSessao(): void {
    if (this.authService.isAuthenticated()) {
      this.authService.renewSession();
    }
  }
}
```

### 6. Serviço com Autenticação

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {
  private apiUrl = environment.apiUrlCli;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getAllClientes(): Observable<any[]> {
    // Token é adicionado automaticamente pelo interceptor
    return this.http.get<any[]>(this.apiUrl);
  }

  getClientesComAcesso(): Observable<any[]> {
    // Verificar se tem acesso ao módulo
    if (!this.authService.hasModuleAccess('cadastros')) {
      throw new Error('Acesso negado ao módulo de cadastros');
    }
    return this.getAllClientes();
  }

  createCliente(cliente: any): Observable<any> {
    // Renovar sessão antes de operação importante
    this.authService.renewSession();
    return this.http.post(this.apiUrl, cliente);
  }
}
```

### 7. Guard Customizado para Nível de Usuário

```typescript
import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../service/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const user = this.authService.getCurrentUser();
    
    if (user && user.funcionario.nivel! >= 5) {
      return true;
    }
    
    this.router.navigate(['/acesso-negado']);
    return false;
  }
}
```

### 8. Usar Guard Customizado na Rota

```typescript
// app-routing.module.ts
const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'acesso-negado', component: AcessoNegadoComponent },
  { path: '', redirectTo: 'cliente', pathMatch: 'full' },
  
  // Rotas simples (requer autenticação)
  { path: 'cliente', component: ClienteComponent, canActivate: [AuthGuard] },
  
  // Rotas com módulo específico
  { 
    path: 'vendas', 
    component: VendasComponent, 
    canActivate: [AuthGuard],
    data: { module: 'vendas' }
  },
  
  // Rotas para admin (nível mínimo)
  { 
    path: 'admin', 
    component: AdminComponent, 
    canActivate: [AdminGuard]
  }
];
```

### 9. Interceptor Customizado

```typescript
import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../service/auth.service';

@Injectable()
export class CustomInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const token = this.authService.getToken();
    
    if (token && !req.url.includes('/login')) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
          'X-User-Code': this.authService.getCurrentUser()?.funcionario.codigo.toString() || ''
        }
      });
    }
    
    return next.handle(req);
  }
}
```

### 10. Componente com Múltiplos Controles

```typescript
import { Component } from '@angular/core';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-dashboard',
  template: `
    <div *ngIf="!authService.isAuthenticated()">
      <p>Faça login para continuar</p>
      <a routerLink="/login">Login</a>
    </div>

    <div *ngIf="authService.isAuthenticated()">
      <h2>Bem-vindo {{ (authService.authUser$ | async)?.funcionario.nome }}</h2>
      
      <div *ngIf="temAcessoCaixa">
        <a routerLink="/caixa">Módulo Caixa</a>
      </div>

      <div *ngIf="temAcessoEstoque">
        <a routerLink="/estoque">Módulo Estoque</a>
      </div>

      <div *ngIf="temAcessoVendas">
        <a routerLink="/vendas">Módulo Vendas</a>
      </div>

      <div *ngIf="ehAdmin">
        <a routerLink="/admin">Painel Admin</a>
      </div>

      <button (click)="logout()">Sair</button>
    </div>
  `
})
export class DashboardComponent {
  temAcessoCaixa = this.authService.hasModuleAccess('caixa');
  temAcessoEstoque = this.authService.hasModuleAccess('estoque');
  temAcessoVendas = this.authService.hasModuleAccess('vendas');
  ehAdmin = (this.authService.getUserLevel() || 0) >= 5;

  constructor(public authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}
```

## 🎯 Métodos Disponíveis do AuthService

```typescript
// Autenticação
login(login: string, senha: string): Observable<LoginResponse>
logout(): void

// Informação
isAuthenticated(): boolean
getCurrentUser(): AuthUser | null
getToken(): string | null
getUserLevel(): number | null

// Controle de Acesso
hasModuleAccess(moduleName: string): boolean

// Sessão
renewSession(): void
```

## 📊 Usando com Observables (RxJS)

```typescript
import { Component } from '@angular/core';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-example',
  template: `
    <div *ngIf="authUser$ | async as user">
      <p>Nome: {{ user.funcionario.nome }}</p>
      <p>Email: {{ user.funcionario.login }}</p>
    </div>
  `
})
export class ExampleComponent {
  authUser$ = this.authService.authUser$;

  constructor(private authService: AuthService) {}
}
```

## 🔄 Padrão com Subject

```typescript
import { Subject } from 'rxjs';

export class MeuComponente {
  private destroy$ = new Subject<void>();

  constructor(private authService: AuthService) {
    this.authService.authUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        console.log('Usuário mudou:', user);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

## 🧪 Testando

### Teste de Login
```typescript
// Em um teste unitário
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(AuthService);
  });

  it('deve fazer login', (done) => {
    service.login('admin', 'password').subscribe(() => {
      expect(service.isAuthenticated()).toBe(true);
      done();
    });
  });

  it('deve verificar autenticação', () => {
    expect(service.isAuthenticated()).toBeFalsy();
  });

  it('deve fazer logout', () => {
    service.logout();
    expect(service.isAuthenticated()).toBeFalsy();
  });
});
```

## 💡 Dicas e Boas Práticas

✅ **Sempre use async pipe** no template para observables:
```html
<div *ngIf="authUser$ | async as user">{{ user.funcionario.nome }}</div>
```

✅ **Renovar sessão** em operações importantes:
```typescript
salvar(): void {
  this.authService.renewSession();
  // fazer requisição
}
```

✅ **Verificar autenticação** antes de acessar dados:
```typescript
if (this.authService.isAuthenticated()) {
  // acessar dados
}
```

✅ **Usar guards** em todas as rotas protegidas:
```typescript
{ path: 'admin', component: AdminComponent, canActivate: [AuthGuard] }
```

✅ **Not compartilhar tokens** - deixar interceptor fazer o trabalho

❌ **Não armazenar senhas** no localStorage

❌ **Não usar** `getCurrentUser()` no template (usar `authUser$`)

❌ **Não fazer login** múltiplas vezes. Verificar se já autenticado

## 📚 Documentação Relacionada

- `AUTENTICACAO.md` - Documentação técnica completa
- `SEGURANCA_GUIA.md` - Guia rápido
- `BACKEND_EXEMPLO.md` - Exemplo de implementação backend

---

**Bom uso! 🚀**

