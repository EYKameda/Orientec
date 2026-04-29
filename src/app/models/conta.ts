import { Cliente } from "./cliente";

export interface Conta {
  id?: number | undefined;
  clientes?: Cliente [];
  saldo?: bigint | undefined;
  contaNumero?: number;
}
