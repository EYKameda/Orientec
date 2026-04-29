# 🔐 Implementação de Segurança e Autenticação - Guia Rápido

## ✅ Implementado

Seu projeto agora tem um sistema completo de autenticação com:

- ✅ **Login seguro** com validação de credenciais
- ✅ **Proteção de rotas** - apenas usuários autenticados acessam
- ✅ **Timeout de sessão** - configurável (padrão: 30 minutos)
- ✅ **JWT Token** - incluído automaticamente em todas requisições
- ✅ **Controle de módulos** - acesso baseado em permissões
- ✅ **Controle de nível** - restrição por nível de funcionário
- ✅ **Logout automático** - expiração de sessão

## 🚀 Como Usar

### 1. Instalar Dependências (se necessário)

```bash
npm install
```

### 2. Configurar Tempo de Sessão

Edite o arquivo: `src/environments/environment.ts`

```typescript
sessionTimeout: 30  // Altere para 60 (minutos) por exemplo
```

### 3. Configurar URL da API de Autenticação

Edite o arquivo: `src/environments/environment.ts`

```typescript
apiUrlAuth: 'http://localhost:8080/api/auth'  // Altere conforme sua API
```

### 4. Rodar o Projeto

```bash
npm start
```

Ou

```bash
ng serve
```

Acesse: `http://localhost:4200`

## 📁 Arquivos Criados/Modificados

### Modelos
- ✅ `src/app/models/funcionario.ts` - Interface de Funcionário

### Serviços
- ✅ `src/app/service/auth.service.ts` - Serviço de Autenticação

### Guards e Interceptadores
- ✅ `src/app/auth/auth.guard.ts` - Guard para proteger rotas
- ✅ `src/app/auth/auth.interceptor.ts` - Interceptor HTTP para incluir token

### Componentes
- ✅ `src/app/auth/login/` - Componente de login
- ✅ `src/app/auth/acesso-negado/` - Página de acesso negado
- ✅ `src/app/shared/header/` - Header atualizado com info de usuário

### Configuração
- ✅ `src/environments/environment.ts` - Variáveis de ambiente
- ✅ `src/environments/environment.development.ts` - Variáveis dev
- ✅ `src/app/app.module.ts` - App module atualizado
- ✅ `src/app/app-routing.module.ts` - Rotas protegidas com guards

### Documentação
- ✅ `AUTENTICACAO.md` - Documentação completa
- ✅ `SEGURANCA_GUIA.md` - Este arquivo

## 🔄 Fluxo de Login

```
1. Usuário acessa http://localhost:4200
2. Redirecionado para /login (por causa do guard)
3. Insere login e senha
4. AuthService.login() envia POST /api/auth/login
5. Servidor retorna JWT token + dados do funcionário
6. Token armazenado no localStorage
7. Redirecionado para página que tentou acessar
8. Header mostra nome do usuário
9. Logout disponível no header
```

## 📡 API Backend Esperada

Seu backend DEVE ter:

### Endpoint: POST /api/auth/login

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
    "modulo_caixa": false,
    // ... outros campos do funcionário
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "message": "Login ou senha incorretos"
}
```

## 🎯 Protegendo Rotas

Todas as rotas estão protegidas automaticamente:

```typescript
// app-routing.module.ts
{
  path: 'cliente',
  component: ClienteComponent,
  canActivate: [AuthGuard]  // ← Significa que precisa autenticação
}
```

### Proteger por Módulo

```typescript
{
  path: 'vendas',
  component: VendasComponent,
  canActivate: [AuthGuard],
  data: { module: 'vendas' }  // ← Requer modulo_vendas: true
}
```

### Proteger por Nível

```typescript
{
  path: 'admin',
  component: AdminComponent,
  canActivate: [AuthGuard],
  data: { minLevel: 5 }  // ← Requer nível >= 5
}
```

## 💾 Dados Armazenados

No `localStorage` (nome: `authUser`):
```json
{
  "token": "JWT_TOKEN",
  "tokenExpiry": 1704067200000,
  "funcionario": { /* dados do funcionário */ }
}
```

## 🔑 Como Usar AuthService

### Em qualquer componente:

```typescript
import { AuthService } from './service/auth.service';

constructor(private authService: AuthService) {}

// Verificar se está logado
if (this.authService.isAuthenticated()) {
  console.log('Usuário logado');
}

// Obter dados do usuário
const user = this.authService.getCurrentUser();
console.log(user?.funcionario.nome);

// Verificar acesso a módulo
if (this.authService.hasModuleAccess('vendas')) {
  // Usuário pode acessar vendas
}

// Fazer logout
this.authService.logout();
```

## 🎨 Header Atualizado

O header agora mostra:
- ✅ Nome do usuário autenticado (em badge azul)
- ✅ Botão "Sair" para logout
- ✅ Link para "Login" se não autenticado

## 🔔 Timeout de Sessão

- ⏱️ Padrão: **30 minutos**
- ⏱️ Sem atividade: sessão expira automaticamente
- ⏱️ Com navegação: sessão é renovada
- ⏱️ Ao expirar: usuário é deslogado e redirecionado para /login

## ⚠️ Importante - Backend

Para que o sistema funcione completamente, o backend DEVE:

1. ✅ Ter endpoint `POST /api/auth/login`
2. ✅ Validar login e senha
3. ✅ Gerar JWT token com expiração
4. ✅ Retornar dados do funcionário
5. ✅ Validar token em requisições (Authorization header)
6. ✅ Retornar 401 se token inválido/expirado
7. ✅ Retornar 403 se acesso negado

## 🧪 Testando Localmente

### Limpar Sessão (para resetar login):
```javascript
// No console do navegador
localStorage.removeItem('authUser');
location.reload();
```

### Ver dados da sessão:
```javascript
// No console do navegador
console.log(JSON.parse(localStorage.getItem('authUser')));
```

## 📚 Documentação Completa

Visite `AUTENTICACAO.md` para documentação completa com exemplos avançados.

## ⚡ Próximos Passos

1. Configurar URL da API backend
2. Implementar endpoint `/api/auth/login` no backend
3. Testar login
4. Adicionar mais rotas protegidas conforme necessário
5. Configurar tempo de sessão adequado

## 🆘 Troubleshooting

### "Página em branco de login"
- Verifique se `apiUrlAuth` está configurado corretamente
- Abra console do navegador (F12) para ver erros

### "Erro 401 no login"
- Verifique dados de login/senha
- Verifique endpoint `/api/auth/login` no backend
- Verifique resposta do servidor (deve ter `token` e `funcionario`)

### "Usuario deslogado sem motivo"
- Timeout de sessão pode ter expirado
- Altere `sessionTimeout` em `environment.ts`
- Verifique se há console errors

### "Rotas não funcionam"
- Garanta que `AuthGuard` está nas rotas
- Verifique `app-routing.module.ts`
- Verifique se `AuthGuard` está injetado em `providers`

## 📝 Resumo dos Campos do Funcionário

Seu sistema de autenticação usa estes campos do banco de dados:

```
✅ codigo (ID principal)
✅ login (para autenticação)
✅ senha (validação de senha)
✅ nome (exibição no header)
✅ apelido (opcional)
✅ nivel (controle de acesso por nível)
✅ funcao (informação)
✅ sede (informação)
✅ ativo (verificação de atividade)
✅ modulo_backup, modulo_cadastros, modulo_caixa, etc (controle de módulos)
```

---

**Sistema implementado com sucesso!** ✨

Configure o backend e teste o login.

