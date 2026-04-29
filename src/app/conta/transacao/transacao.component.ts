import { Component } from "@angular/core";
import { TransacaoService } from "../../service/transacao.service";


@Component({
  selector: 'app-transacao',
  templateUrl: './transacao.component.html',
})
export class TransacaoComponent {
  transacao: any = {
    tipo: '',
    valor: null
  };
  contaNumero: string = '';

  displaySuccess: boolean = false;
  successMessage: string = '';
  displayError: boolean = false;
  errorMessage: string = '';
  errorMessage1: string = '';

  constructor(private transacaoService: TransacaoService) { }

  validateNumber(event: KeyboardEvent) {
    const charCode = (event.key);
    if (isNaN(Number(charCode)) && charCode !== 'Backspace') {
      event.preventDefault();
    }
  }

  checkFormValidity() {
    if (this.transacao.valor < 0) {
      this.errorMessage1 = 'Valor tem que ser acima de 0';
      this.displayError = true;
    } else {
      if (!this.transacao.tipo || !this.contaNumero || !this.transacao.valor) {
        this.errorMessage = 'Por favor, preencha todos os campos obrigatórios.';
        this.displayError = true;
        return;
      }
      this.efetuarTransacao();
    }
  }

  efetuarTransacao() {
    const valor = BigInt(this.transacao.valor);
    const contaId = parseInt(this.contaNumero, 10);

    if (this.transacao.tipo !== '') {
      this.transacaoService.transacao(contaId, valor, this.transacao.tipo).subscribe({
        next: () => {
          this.successMessage = 'Transação realizado com sucesso';
          this.displaySuccess = true;
        },
        error: (error) => {
          this.errorMessage1 = 'Erro ao realizar Transação\n';
          this.errorMessage = error.message;
          this.displayError = true;
        }
      });
    }
  }

  resetForm() {
    this.transacao = {
      tipo: '',
      valor: null
    };
    this.contaNumero = '';
    this.displaySuccess = false;
    this.displayError = false;
  }
}
