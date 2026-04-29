# Implementação Backend - Spring Boot

## Overview

Este arquivo contém exemplos de como implementar a autenticação no backend Spring Boot para funcionar com o frontend Angular.

## 1. Dependências (pom.xml)

```xml
<!-- JWT -->
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.12.3</version>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-impl</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-jackson</artifactId>
    <version>0.12.3</version>
    <scope>runtime</scope>
</dependency>

<!-- Spring Security -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>

<!-- Spring Web -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
</dependency>

<!-- JPA -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
```

## 2. Propriedades (application.properties)

```properties
# JWT
jwt.secret=sua_chave_secreta_super_segura_aqui_quanto_mais_longa_melhor
jwt.expiration=1800000

# CORS
cors.allowed-origins=http://localhost:4200
cors.allowed-methods=GET,POST,PUT,DELETE,OPTIONS
cors.allowed-headers=*
cors.allow-credentials=true
```

## 3. Entidade Funcionario

```java
package com.orieutec.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "funcionarios")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Funcionario {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long codigo;
    
    @Column(nullable = false, unique = true)
    private String login;
    
    @Column(nullable = false)
    private String senha;
    
    @Column(nullable = false)
    private String nome;
    
    private String apelido;
    private Integer nivel;
    private String funcao;
    private String sede;
    private String cartao;
    
    @Column(name = "ferias_inicio")
    private LocalDate feriasInicio;
    
    @Column(name = "ferias_termino")
    private LocalDate feriasTermino;
    
    @Column(name = "entrada_data")
    private LocalDateTime entradaData;
    
    @Column(name = "saida_data")
    private LocalDateTime saidaData;
    
    private String entrada;
    private String saida;
    private String atraso;
    private String minimo;
    private String situacao;
    private String dentro;
    
    @Column(name = "modulo_backup")
    private Boolean moduloBackup = false;
    
    @Column(name = "modulo_cadastros")
    private Boolean moduloCadastros = false;
    
    @Column(name = "modulo_caixa")
    private Boolean moduloCaixa = false;
    
    @Column(name = "modulo_estoque")
    private Boolean moduloEstoque = false;
    
    @Column(name = "modulo_financeiro")
    private Boolean moduloFinanceiro = false;
    
    @Column(name = "modulo_gerencial")
    private Boolean moduloGerencial = false;
    
    @Column(name = "modulo_os")
    private Boolean moduloOs = false;
    
    @Column(name = "modulo_ponto")
    private Boolean moduloPonto = false;
    
    @Column(name = "modulo_tabelas")
    private Boolean moduloTabelas = false;
    
    @Column(name = "modulo_vendas")
    private Boolean moduloVendas = false;
    
    @Column(name = "bate_ponto")
    private Boolean batePonto = false;
    
    @Column(nullable = false)
    private Boolean ativo = true;
    
    @Column(name = "data_exclusao")
    private LocalDateTime dataExclusao;
    
    @Column(name = "usuario_exclusao")
    private String usuarioExclusao;
    
    // Horários (t11, t12, t13, ... t76)
    private String t11, t12, t13, t14, t15, t16;
    private String t21, t22, t23, t24, t25, t26;
    private String t31, t32, t33, t34, t35, t36;
    private String t41, t42, t43, t44, t45, t46;
    private String t51, t52, t53, t54, t55, t56;
    private String t61, t62, t63, t64, t65, t66;
    private String t71, t72, t73, t74, t75, t76;
}
```

## 4. DTO para Login

```java
package com.orieutec.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoginRequest {
    private String login;
    private String senha;
}

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoginResponse {
    private String token;
    private long expiresIn;
    private FuncionarioDTO funcionario;
}

@Data
@AllArgsConstructor
@NoArgsConstructor
public class FuncionarioDTO {
    private Long codigo;
    private String login;
    private String nome;
    private String apelido;
    private Integer nivel;
    private String funcao;
    private String sede;
    private String cartao;
    private Boolean ativo;
    private Boolean moduloBackup;
    private Boolean moduloCadastros;
    private Boolean moduloCaixa;
    private Boolean moduloEstoque;
    private Boolean moduloFinanceiro;
    private Boolean moduloGerencial;
    private Boolean moduloOs;
    private Boolean moduloPonto;
    private Boolean moduloTabelas;
    private Boolean moduloVendas;
    // ... adicione outros campos conforme necessário
}
```

## 5. Utilidade JWT

```java
package com.orieutec.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import java.security.Key;
import java.util.Date;

@Component
public class JwtUtil {
    
    @Value("${jwt.secret}")
    private String secret;
    
    @Value("${jwt.expiration}")
    private long expiration;
    
    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }
    
    /**
     * Gera JWT token para um usuário
     */
    public String generateToken(String login) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + expiration);
        
        return Jwts.builder()
                .subject(login)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey(), SignatureAlgorithm.HS512)
                .compact();
    }
    
    /**
     * Extrai login do token
     */
    public String getLoginFromToken(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
        return claims.getSubject();
    }
    
    /**
     * Valida o token
     */
    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token);
            return true;
        } catch (Exception e) {
            return false;
        }
    }
    
    /**
     * Retorna tempo de expiração em milissegundos
     */
    public long getExpirationTime() {
        return expiration;
    }
}
```

## 6. Repository

```java
package com.orieutec.repository;

import com.orieutec.model.Funcionario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface FuncionarioRepository extends JpaRepository<Funcionario, Long> {
    Optional<Funcionario> findByLogin(String login);
}
```

## 7. Serviço de Autenticação

```java
package com.orieutec.service;

import com.orieutec.dto.FuncionarioDTO;
import com.orieutec.dto.LoginRequest;
import com.orieutec.dto.LoginResponse;
import com.orieutec.model.Funcionario;
import com.orieutec.repository.FuncionarioRepository;
import com.orieutec.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    
    @Autowired
    private FuncionarioRepository funcionarioRepository;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    /**
     * Realiza login
     */
    public LoginResponse login(LoginRequest request) throws Exception {
        Funcionario funcionario = funcionarioRepository.findByLogin(request.getLogin())
                .orElseThrow(() -> new Exception("Funcionário não encontrado"));
        
        // Verificar se está ativo
        if (!funcionario.getAtivo()) {
            throw new Exception("Funcionário inativo");
        }
        
        // Validar senha
        if (!passwordEncoder.matches(request.getSenha(), funcionario.getSenha())) {
            throw new Exception("Senha incorreta");
        }
        
        // Gerar token
        String token = jwtUtil.generateToken(funcionario.getLogin());
        
        // Preparar resposta
        FuncionarioDTO dto = converterParaDTO(funcionario);
        LoginResponse response = new LoginResponse();
        response.setToken(token);
        response.setExpiresIn(jwtUtil.getExpirationTime() / 1000); // em segundos
        response.setFuncionario(dto);
        
        return response;
    }
    
    /**
     * Converte entidade para DTO
     */
    private FuncionarioDTO converterParaDTO(Funcionario funcionario) {
        FuncionarioDTO dto = new FuncionarioDTO();
        dto.setCodigo(funcionario.getCodigo());
        dto.setLogin(funcionario.getLogin());
        dto.setNome(funcionario.getNome());
        dto.setApelido(funcionario.getApelido());
        dto.setNivel(funcionario.getNivel());
        dto.setFuncao(funcionario.getFuncao());
        dto.setSede(funcionario.getSede());
        dto.setCartao(funcionario.getCartao());
        dto.setAtivo(funcionario.getAtivo());
        dto.setModuloBackup(funcionario.getModuloBackup());
        dto.setModuloCadastros(funcionario.getModuloCadastros());
        dto.setModuloCaixa(funcionario.getModuloCaixa());
        dto.setModuloEstoque(funcionario.getModuloEstoque());
        dto.setModuloFinanceiro(funcionario.getModuloFinanceiro());
        dto.setModuloGerencial(funcionario.getModuloGerencial());
        dto.setModuloOs(funcionario.getModuloOs());
        dto.setModuloPonto(funcionario.getModuloPonto());
        dto.setModuloTabelas(funcionario.getModuloTabelas());
        dto.setModuloVendas(funcionario.getModuloVendas());
        return dto;
    }
}
```

## 8. Controller

```java
package com.orieutec.controller;

import com.orieutec.dto.LoginRequest;
import com.orieutec.dto.LoginResponse;
import com.orieutec.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {
    
    @Autowired
    private AuthService authService;
    
    /**
     * POST /api/auth/login
     * Realiza login do funcionário
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            LoginResponse response = authService.login(request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponse("Login ou senha incorretos"));
        }
    }
    
    /**
     * GET /api/auth/validate
     * Valida token (opcional, para renovação)
     */
    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestHeader("Authorization") String bearerToken) {
        try {
            String token = bearerToken.replace("Bearer ", "");
            // Adicione validação aqui
            return ResponseEntity.ok(new SuccessResponse("Token válido"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ErrorResponse("Token inválido"));
        }
    }
}

class ErrorResponse {
    public String message;
    
    public ErrorResponse(String message) {
        this.message = message;
    }
}

class SuccessResponse {
    public String message;
    
    public SuccessResponse(String message) {
        this.message = message;
    }
}
```

## 9. Filtro JWT (Opcional)

```java
package com.orieutec.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) throws ServletException, IOException {
        
        String bearerToken = request.getHeader("Authorization");
        
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            String token = bearerToken.substring(7);
            
            if (jwtUtil.validateToken(token)) {
                String login = jwtUtil.getLoginFromToken(token);
                UsernamePasswordAuthenticationToken auth = 
                    new UsernamePasswordAuthenticationToken(login, null, new ArrayList<>());
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }
        
        filterChain.doFilter(request, response);
    }
}
```

## 10. Configuração de Segurança

```java
package com.orieutec.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.builders.AuthenticationManagerBuilder;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(authz -> authz
                .requestMatchers("/api/auth/**").permitAll()
                .anyRequest().authenticated()
            );
        
        return http.build();
    }
    
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList("http://localhost:4200"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
```

## 11. Script SQL para criar tabela (Opcional)

```sql
CREATE TABLE funcionarios (
    codigo BIGINT PRIMARY KEY AUTO_INCREMENT,
    login VARCHAR(255) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    nome VARCHAR(255) NOT NULL,
    apelido VARCHAR(255),
    nivel INT,
    funcao VARCHAR(255),
    sede VARCHAR(255),
    cartao VARCHAR(255),
    ferias_inicio DATE,
    ferias_termino DATE,
    entrada_data DATETIME,
    saida_data DATETIME,
    entrada VARCHAR(255),
    saida VARCHAR(255),
    atraso VARCHAR(255),
    minimo VARCHAR(255),
    situacao VARCHAR(255),
    dentro VARCHAR(255),
    modulo_backup BOOLEAN DEFAULT FALSE,
    modulo_cadastros BOOLEAN DEFAULT FALSE,
    modulo_caixa BOOLEAN DEFAULT FALSE,
    modulo_estoque BOOLEAN DEFAULT FALSE,
    modulo_financeiro BOOLEAN DEFAULT FALSE,
    modulo_gerencial BOOLEAN DEFAULT FALSE,
    modulo_os BOOLEAN DEFAULT FALSE,
    modulo_ponto BOOLEAN DEFAULT FALSE,
    modulo_tabelas BOOLEAN DEFAULT FALSE,
    modulo_vendas BOOLEAN DEFAULT FALSE,
    bate_ponto BOOLEAN DEFAULT FALSE,
    ativo BOOLEAN DEFAULT TRUE NOT NULL,
    data_exclusao DATETIME,
    usuario_exclusao VARCHAR(255),
    t11 VARCHAR(50), t12 VARCHAR(50), t13 VARCHAR(50), 
    t14 VARCHAR(50), t15 VARCHAR(50), t16 VARCHAR(50),
    t21 VARCHAR(50), t22 VARCHAR(50), t23 VARCHAR(50),
    t24 VARCHAR(50), t25 VARCHAR(50), t26 VARCHAR(50),
    t31 VARCHAR(50), t32 VARCHAR(50), t33 VARCHAR(50),
    t34 VARCHAR(50), t35 VARCHAR(50), t36 VARCHAR(50),
    t41 VARCHAR(50), t42 VARCHAR(50), t43 VARCHAR(50),
    t44 VARCHAR(50), t45 VARCHAR(50), t46 VARCHAR(50),
    t51 VARCHAR(50), t52 VARCHAR(50), t53 VARCHAR(50),
    t54 VARCHAR(50), t55 VARCHAR(50), t56 VARCHAR(50),
    t61 VARCHAR(50), t62 VARCHAR(50), t63 VARCHAR(50),
    t64 VARCHAR(50), t65 VARCHAR(50), t66 VARCHAR(50),
    t71 VARCHAR(50), t72 VARCHAR(50), t73 VARCHAR(50),
    t74 VARCHAR(50), t75 VARCHAR(50), t76 VARCHAR(50)
);

-- Inserir um usuário de teste com senha "123456"
INSERT INTO funcionarios (login, senha, nome, nivel, ativo, modulo_vendas, modulo_cadastros) 
VALUES ('admin', '$2a$10$G7V9I5Ou8nXEuCpQvdwJeu2Mj5ZYgZzaKn/Wp.Y0nKz3f2V0sMIgy', 'Administrador', 5, TRUE, TRUE, TRUE);
```

## 12. Testando o Endpoint

```bash
# POST /api/auth/login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "login": "admin",
    "senha": "123456"
  }'
```

Resposta esperada:
```json
{
  "token": "eyJhbGciOiJIUzUxMiJ9...",
  "expiresIn": 1800,
  "funcionario": {
    "codigo": 1,
    "login": "admin",
    "nome": "Administrador",
    "nivel": 5,
    "ativo": true,
    "moduloVendas": true,
    "moduloCadastros": true
  }
}
```

---

**Notas Importantes:**

1. ✅ Sempre use `BCryptPasswordEncoder` para senhas
2. ✅ Nunca envie senhas no DTO de resposta
3. ✅ Configure CORS corretamente
4. ✅ Use HTTPS em produção
5. ✅ Store JWT secret em variável de ambiente
6. ✅ Valide token em cada requisição
7. ✅ Implemente rate limiting para login

