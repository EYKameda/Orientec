# Sistema de Autenticação e Segurança - Documentação

## Visão Geral

Este projeto implementa um sistema completo de autenticação e segurança para o módulo de funcionários, incluindo:

- ✅ Login com validação de credenciais
- ✅ Proteção de rotas com Guards
- ✅ Gerenciamento de sessão com timeout
- ✅ Interceptor HTTP para incluir token JWT
- ✅ Controle de acesso por módulos
- ✅ Controle de acesso por nível de funcionário
- ✅ Logout e expiração automática de sessão

## Arquitetura

### 1. **Modelos**
- `models/funcionario.ts` - Interface de Funcionário e tipos de autenticação

### 2. **Serviços**
- `service/auth.service.ts` - Gerencia autenticação, tokens e sessão

### 3. **Guards**
- `auth/auth.guard.ts` - Protege rotas garantindo que apenas usuários autenticados acessem

### 4. **Interceptadores**
- `auth/auth.interceptor.ts` - Adiciona token JWT ao header Authorization de todas requisições HTTP

### 5. **Componentes**
- `auth/login/` - Componente de login com validação
- `auth/acesso-negado/` - Página exibida quando usuário não tem permissão

## Fluxo de Autenticação

```
1. Usuário acessa /login
2. Insere login e senha
3. AuthService.login() faz POST para /api/auth/login
4. Servidor retorna token JWT e dados do funcionário
5. Token é armazenado no localStorage
6. Usuário é redirecionado para a página anterior ou /
7. Guard valida token em cada navegação
8. Interceptor adiciona token a cada requisição HTTP
```

## Configuração

### Variáveis de Ambiente

Arquivo: `src/environments/environment.ts` e `src/environments/environment.development.ts`

```typescript
export const environment = {
  production: true,
  apiUrlCli:   'http://localhost:8080/api/cliente',
  apiUrlConta: 'http://localhost:8080/api/conta',
  apiUrlTrans: 'http://localhost:8080/api/transacao',
  apiUrlExtra: 'http://localhost:8080/api/extrato',
  apiUrlAuth:  'http://localhost:8080/api/auth',
  // Tempo máximo de sessão em minutos
  sessionTimeout: 30  // ← ALTERE AQUI para ajustar tempo de expiração
};
```

## Uso

### Fazer Login

```typescript
import { AuthService } from './service/auth.service';

constructor(private authService: AuthService) {}

login(login: string, senha: string) {
  this.authService.login(login, senha).subscribe({
    next: (response) => {
      console.log('Login realizado com sucesso!');
      // Redirecionamento é feito automaticamente
    },
    error: (error) => {
      console.error('Erro ao fazer login:', error);
    }
  });
}
```

### Fazer Logout

```typescript
logout() {
  this.authService.logout(); // Redireciona para /login
}
```

### Verificar se está autenticado

```typescript
if (this.authService.isAuthenticated()) {
  console.log('Usuário está autenticado');
}
```

### Obter dados do usuário atual

```typescript
const user = this.authService.getCurrentUser();
if (user) {
  console.log('Nome:', user.funcionario.nome);
  console.log('Nível:', user.funcionario.nivel);
}
```

### Verificar acesso a módulo

```typescript
if (this.authService.hasModuleAccess('vendas')) {
  // Usuário tem acesso ao módulo de vendas
}
```

### Obter token JWT

```typescript
const token = this.authService.getToken();
// Token é automaticamente incluído em requisições HTTP
```

## Proteção de Rotas

### Rota Simples (Requer autenticação)

```typescript
// app-routing.module.ts
{
  path: 'cliente',
  component: ClienteComponent,
  canActivate: [AuthGuard]
}
```

### Rota com Controle de Módulo

```typescript
{
  path: 'vendas',
  component: VendasComponent,
  canActivate: [AuthGuard],
  data: { module: 'vendas' }
}
```

### Rota com Controle de Nível

```typescript
{
  path: 'admin',
  component: AdminComponent,
  canActivate: [AuthGuard],
  data: { minLevel: 5 } // Apenas nível 5+
}
```

## Fluxo de Expiração de Sessão

1. Ao fazer login, um timer de 30 minutos (configurável) é iniciado
2. Se o usuário navegar ou fizer requisições, a sessão é renovada
3. Se o timer expirar (30 minutos de inatividade), usuário é deslogado
4. Ao deslogar, localStorage é limpo e usuário é redirecionado para /login

## API Backend Esperada

O backend deve implementar os seguintes endpoints:

### POST /api/auth/login

**Request:**
```json
{
  "login": "usuario",
  "senha": "senha123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 1800,
  "funcionario": {
    "codigo": 1,
    "login": "usuario",
    "nome": "João Silva",
    "apelido": "João",
    "nivel": 3,
    "funcao": "Vendedor",
    "sede": "São Paulo",
    "ativo": true,
    "modulo_vendas": true,
    "modulo_cadastros": true,
    // ... outros campos
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "message": "Login ou senha incorretos"
}
```

## Armazenamento

Dados armazenados no `localStorage`:
```json
{
  "authUser": {
    "token": "JWT_TOKEN_HERE",
    "tokenExpiry": 1699999999999,
    "funcionario": {
      // ... dados do funcionário
    }
  }
}
```

## Segurança

### Implementado:
- ✅ Autenticação via JWT
- ✅ Tokens armazenados no localStorage (considerar sessionStorage para maior segurança)
- ✅ Timeout automático de sessão
- ✅ Guards para proteger rotas
- ✅ Interceptor para incluir token em requisições
- ✅ Controle de acesso por módulo e nível
- ✅ Logout automático ao expirar

### Recomendações Adicionais:
- [ ] Implementar refresh token (com endpoint /api/auth/refresh)
- [ ] Usar sessionStorage em vez de localStorage para maior segurança
- [ ] Implementar CSRF token se backend usar sessões
- [ ] Adicionar HTTPS em produção
- [ ] Implementar rate limiting no login (backend)
- [ ] Hash de senha no backend (nunca no cliente)
- [ ] Validação de email 2FA (opcional)

## Customização

### Alterar Tempo de Sessão

Edite o arquivo `environment.ts`:
```typescript
sessionTimeout: 60  // 60 minutos
```

### Alterar URL de API

Edite o arquivo `environment.ts`:
```typescript
apiUrlAuth: 'https://api.seu-dominio.com/api/auth'
```

### Adicionar Novos Módulos de Controle

1. Adicionar campo no modelo `funcionario.ts`:
```typescript
modulo_novo?: boolean;
```

2. Adicionar mapping em `auth.service.ts` na função `hasModuleAccess()`:
```typescript
'novo': user.funcionario.modulo_novo || false,
```

3. Usar na rota:
```typescript
{
  path: 'novo',
  component: NovoComponent,
  canActivate: [AuthGuard],
  data: { module: 'novo' }
}
```

## Debugging

### Verificar token no console:
```typescript
const user = this.authService.getCurrentUser();
console.log('Token:', user?.token);
console.log('Expiry:', new Date(user?.tokenExpiry));
```

### Limpar sessão (em teste):
```typescript
localStorage.removeItem('authUser');
location.reload();
```

## Importância da Segurança

Este sistema garante que:
- Apenas funcionários autenticados acessem a aplicação
- Cada requisição é acompanhada de um token de autenticação
- Funcionários sem permissão não acessem módulos específicos
- Sessões expirem automaticamente após inatividade
- Dados sensíveis não fiquem expostos no cliente

## Suporte

Para dúvidas ou problemas com a implementação de autenticação, entre em contato com seu time de desenvolvimento.

