# Sistema de Autenticação e Segurança - Orientec

> **Implementação completa de autenticação, segurança e controle de acesso para o projeto Angular**

## 📌 Visão Geral

Este projeto implementa um sistema robusto de autenticação baseado em JWT com:

✅ **Autenticação** - Login seguro com validação de credenciais  
✅ **Autorização** - Guards para proteger rotas  
✅ **Sessão** - Gerenciamento de sessão com timeout automático  
✅ **Token JWT** - Incluído automaticamente em requisições HTTP  
✅ **Controle de Acesso** - Por módulo e por nível de funcionário  
✅ **Interface** - Header com informações de usuário e logout  

## 🚀 Quick Start

### 1. Clonar/Preparar Projeto
```bash
cd frontend
npm install
```

### 2. Configurar Environment
Edite `src/environments/environment.ts`:
```typescript
apiUrlAuth: 'http://localhost:8080/api/auth',
sessionTimeout: 30  // em minutos
```

### 3. Implementar Backend
Siga o guia em `BACKEND_EXEMPLO.md`

### 4. Executar
```bash
npm start
```

Acesse: `http://localhost:4200`

## 📁 Arquivos Criados

### Core de Autenticação
```
src/app/
├── service/
│   └── auth.service.ts              ✨ Serviço principal de autenticação
├── auth/
│   ├── auth.guard.ts                ✨ Guard para proteger rotas
│   ├── auth.interceptor.ts          ✨ Interceptor HTTP para token
│   ├── login/
│   │   ├── login.component.ts       ✨ Componente de login
│   │   ├── login.component.html
│   │   └── login.component.css
│   └── acesso-negado/
│       ├── acesso-negado.component.ts
│       ├── acesso-negado.component.html
│       └── acesso-negado.component.css
├── models/
│   └── funcionario.ts               ✨ Model com todos os campos
└── shared/header/                   ✨ Header atualizado com auth
```

### Configuração
```
src/
├── environments/
│   ├── environment.ts               ✨ Atualizado com auth config
│   └── environment.development.ts   ✨ Atualizado com auth config
└── app/
    ├── app.module.ts                ✨ Módulos e interceptor
    └── app-routing.module.ts        ✨ Rotas com guards
```

### Documentação
```
├── IMPLEMENTACAO_COMPLETA.md        📖 Guia completo (este arquivo)
├── AUTENTICACAO.md                  📖 Documentação técnica detalhada
├── SEGURANCA_GUIA.md                📖 Guia rápido de uso
└── BACKEND_EXEMPLO.md               📖 Exemplo implementação Spring Boot
```

## 🔐 Como Funciona

### 1. Login
```
Usuário → /login → Insere credenciais → POST /api/auth/login → Token JWT
```

### 2. Armazenamento
```
Token armazenado em localStorage com:
- Token JWT
- Data de expiração
- Dados do funcionário
```

### 3. Proteção de Rotas
```
Acessa rota → Guard valida token → Se válido → Permite acesso
                                 → Se inválido → Redireciona para /login
```

### 4. Requisições HTTP
```
Toda requisição → Interceptor adiciona Bearer token → Servidor valida
```

### 5. Timeout
```
Sem atividade por 30min → Timer expira → Logout automático → /login
```

## 📊 Arquitetura

```graphql
┌─────────────────────────────────────┐
│        Angular Application          │
├─────────────────────────────────────┤
│                                     │
│  Components (Cliente, Conta, etc)   │
│         ↓ ↑                         │
│      AuthService ←─ localStorage    │
│         ↓ ↑                         │
│    AuthGuard (Router)               │
│         ↓                           │
│   AuthInterceptor (HTTP)            │
│         ↓                           │
│    HTTP Requests                    │
│         ↓ ↑                         │
│  ┌──────────────┐                   │
│  │  Backend     │                   │
│  │  JWT Validate│────────┐          │
│  │  /api/auth   │        │          │
│  └──────────────┘        │          │
│                         403/401     │
│                          ↓          │
│                    Logout Redirect  │
│                                     │
└─────────────────────────────────────┘
```

## 🎯 Funcionalidades Principais

### AuthService
```typescript
login(login, senha)           // Fazer login
logout()                      // Fazer logout
isAuthenticated()             // Verificar autenticação
getCurrentUser()              // Obter dados do usuário
getToken()                    // Obter token JWT
hasModuleAccess(moduleName)   // Verificar acesso a módulo
getUserLevel()                // Obter nível do usuário
renewSession()                // Renovar sessão
```

### Proteção de Rotas
```typescript
// Requer autenticação
{ path: 'cliente', component: ClienteComponent, canActivate: [AuthGuard] }

// Requer módulo específico
{ path: 'vendas', component: VendasComponent, canActivate: [AuthGuard], 
  data: { module: 'vendas' } }

// Requer nível mínimo
{ path: 'admin', component: AdminComponent, canActivate: [AuthGuard], 
  data: { minLevel: 5 } }
```

## 🔗 Fluxo Completo

```
1. ACESSO
   Usuário acessa http://localhost:4200
   ↓
2. VERIFICAÇÃO
   AuthGuard verifica localStorage.authUser
   ↓
3. DECISÃO
   Tem token válido? 
   ├─ SIM → Permite acesso
   └─ NÃO → Redireciona para /login
   ↓
4. LOGIN (se necessário)
   Usuário insere login e senha
   ↓
5. AUTENTICAÇÃO
   AuthService.login() envia POST /api/auth/login
   ↓
6. RESPOSTA
   Backend retorna:
   {
     "token": "JWT_TOKEN",
     "expiresIn": 1800,
     "funcionario": { ... }
   }
   ↓
7. ARMAZENAMENTO
   Token salvo em localStorage
   ↓
8. REDIRECIONAMENTO
   Usuário redirecionado para página anterior ou home
   ↓
9. OPERAÇÃO
   Usuário navega pela aplicação
   Cada requisição inclui token no header:
   Authorization: Bearer JWT_TOKEN
   ↓
10. TIMEOUT (após 30 min inatividade)
    Timer expira
    ↓
11. LOGOUT AUTOMÁTICO
    Usuário deslogado
    localStorage limpo
    Redirecionado para /login
```

## 🔑 Variáveis de Sessão

`src/environments/environment.ts`:
```typescript
apiUrlAuth: 'http://localhost:8080/api/auth'
sessionTimeout: 30  // minutos
```

**Altere `sessionTimeout`** para ajustar tempo de expiração.

## 📱 Interface

### Header (Logado)
```
[Orientec] [Home] [Cadastro] ... [João Silva ×] [Sair]
```

### Header (Não Logado)
```
[Orientec] [Home] [Cadastro] ... [Login]
```

### Login Page
```
┌─────────────────────┐
│  Login do Funcionário│
├─────────────────────┤
│ Login:  [       ]   │
│ Senha:  [       ]   │
│ [Entrar]            │
└─────────────────────┘
```

### Acesso Negado
```
┌──────────────────┐
│  🔒 Acesso Negado │
│  Você não tem     │
│  permissão        │
│ [Voltar para Home]│
└──────────────────┘
```

## 🧪 Testando

### Test Login
```bash
# Abra http://localhost:4200
# Deverá redirecionar para /login
# Insira credenciais
# Se correto, deverá fazer login
```

### Ver Token
```javascript
// No console (F12)
console.log(localStorage.getItem('authUser'));
```

### Limpar Sessão
```javascript
// No console (F12)
localStorage.removeItem('authUser');
location.reload();
```

## 🐛 Possíveis Erros

| Erro | Causa | Solução |
|------|-------|---------|
| "Cannot GET /api/auth/login" | Backend não implementado | Seguir `BACKEND_EXEMPLO.md` |
| CORS error | CORS não configurado | Configurar CORS no backend |
| "Invalid token" | JWT secret diferente | Usar mesmo secret no backend |
| Logout automático | Session expirado | Aumentar `sessionTimeout` |
| Header não mostra usuário | Response sem `funcionario` | Verificar resposta do backend |

## 📚 Documentação

| Arquivo | Conteúdo |
|---------|----------|
| `IMPLEMENTACAO_COMPLETA.md` | Visão completa da implementação |
| `AUTENTICACAO.md` | Documentação técnica detalhada |
| `SEGURANCA_GUIA.md` | Guia rápido e prático |
| `BACKEND_EXEMPLO.md` | Exemplo implementação Spring Boot |

## ✅ Checklist

- [ ] npm install executado
- [ ] environment.ts configurado
- [ ] Backend implementado
- [ ] Usuário de teste criado
- [ ] Login testado
- [ ] Header mostra nome do usuário
- [ ] Logout funciona
- [ ] Rotas protegidas
- [ ] CORS configurado
- [ ] App funcionando sem erros

## 🚀 Deploy para Produção

### Build
```bash
ng build --prod
```

### Configurações
1. Alterar `apiUrlAuth` para URL de produção
2. Alterar `production: true` em environment.ts
3. Usar HTTPS
4. Armazenar secrets em variáveis de ambiente

## 📞 Suporte

Para dúvidas sobre:
- **Autenticação**: Ver `AUTENTICACAO.md`
- **Uso rápido**: Ver `SEGURANCA_GUIA.md`
- **Backend**: Ver `BACKEND_EXEMPLO.md`
- **Erros**: Abrir console (F12) para ver mensagens

## 🎉 Implementação Completa!

Seu projeto está **seguro e pronto para usar**.

Próximos passos:
1. Implementar backend (`BACKEND_EXEMPLO.md`)
2. Testar login
3. Configurar timeout adequadamente
4. Adicionar mais rotas com guards
5. Implementar controle de módulos

**Boa sorte!** 🚀

---

**Versão:** 1.0  
**Data:** Abril 2025  
**Status:** ✅ Completo

