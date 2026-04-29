export interface Funcionario {
  codigo: number;
  login: string;
  nome: string;
  apelido?: string;
  senha?: string;
  nivel?: number;
  funcao?: string;
  sede?: string;
  cartao?: string;
  ferias_inicio?: Date;
  ferias_termino?: Date;
  entrada_data?: Date;
  saida_data?: Date;
  entrada?: string;
  saida?: string;
  atraso?: string;
  minimo?: string;
  situacao?: string;
  dentro?: string;
  modulo_backup?: boolean;
  modulo_cadastros?: boolean;
  modulo_caixa?: boolean;
  modulo_estoque?: boolean;
  modulo_financeiro?: boolean;
  modeulo_gerencial?: boolean;
  modulo_gerencial?: boolean;
  modulo_os?: boolean;
  modulo_ponto?: boolean;
  modulo_tabelas?: boolean;
  modulo_vendas?: boolean;
  bate_ponto?: boolean;
  ativo?: boolean;
  data_exclusao?: Date;
  usuario_exclusao?: string;
  // Horários (dias 1-7, períodos 1-6)
  t11?: string;
  t12?: string;
  t13?: string;
  t14?: string;
  t15?: string;
  t16?: string;
  t21?: string;
  t22?: string;
  t23?: string;
  t24?: string;
  t25?: string;
  t26?: string;
  t31?: string;
  t32?: string;
  t33?: string;
  t34?: string;
  t35?: string;
  t36?: string;
  t41?: string;
  t42?: string;
  t43?: string;
  t44?: string;
  t45?: string;
  t46?: string;
  t51?: string;
  t52?: string;
  t53?: string;
  t54?: string;
  t55?: string;
  t56?: string;
  t61?: string;
  t62?: string;
  t63?: string;
  t64?: string;
  t65?: string;
  t66?: string;
  t71?: string;
  t72?: string;
  t73?: string;
  t74?: string;
  t75?: string;
  t76?: string;
}

export interface LoginResponse {
  token: string;
  funcionario: Funcionario;
  expiresIn: number;
}

export interface AuthUser {
  funcionario: Funcionario;
  token: string;
  tokenExpiry: number;
}

