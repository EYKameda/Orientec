import { Conta } from "./conta";

export interface Transacao {
  id?: number;
  valor: bigint;
  dataHora?: Date;
  tipo?: string;
  conta?: Conta;
}
