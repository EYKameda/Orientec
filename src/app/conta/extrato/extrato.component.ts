import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { Transacao } from '../../models/transacao';
import { ContaService } from '../../service/conta.service';
import { TransacaoService } from '../../service/transacao.service';
import { ExtratoService } from './../../service/extrato.service';

@Component({
  selector: 'app-extrato',
  templateUrl: './extrato.component.html',
  styleUrls: ['./extrato.component.css'] // Corrigido o nome da propriedade
})
export class ExtratoComponent {

  numero: string = '';
  tipo: string = '';

  displaySuccess: boolean = false;
  successMessage: string = '';
  displayError: boolean = false;
  errorMessage: string = '';
  errorMessage1: string = '';

  constructor(
    private contaService: ContaService,
    private extratoService: ExtratoService,
    private transacaoService: TransacaoService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  resetForm() {
    this.tipo = '';
    this.numero = '';
    this.displaySuccess = false;
    this.displayError = false;
  }

  validateNumber(event: KeyboardEvent) {
    const charCode = (event.key);
    if (isNaN(Number(charCode)) && charCode !== 'Backspace') {
      event.preventDefault();
    }
  }

  checkFormValidity() {
    this.numero = this.numero.replace(/\s+/g, '');
    if (!this.numero || !this.tipo) {
      this.errorMessage = 'Por favor, preencha os campos obrigatórios.';
      this.displayError = true;
      return;
    }

    this.efetuarTransacao();
  }

  efetuarTransacao() {
    this.extratoService.buscarExtrato(this.numero, this.tipo).subscribe({
      next: (extrato: Transacao[]) => {
        if (extrato.length > 0) {
          let lines: string[] = [];

          lines.push(`Extrato do Numero: ${this.numero}`);

          extrato.forEach((transacao: Transacao) => {
            lines.push(`ID: ${transacao.id}, Valor: ${transacao.valor}, Tipo: ${transacao.tipo}`);
          });

          this.successMessage = lines.join('\n');
          this.displaySuccess = true;
        } else {
          this.successMessage = "Não há transação para os dados informados.";
          this.displaySuccess = true;
        }
      },
      error: (error) => {
        this.errorMessage1 = 'Erro ao Buscar Extrato\n';
        this.errorMessage = error.message;
        this.displayError = true;
      }
    });
  }



}
