import { ChangeDetectorRef, Component } from '@angular/core';
import { Router } from '@angular/router';
import { ClienteService } from '../../service/cliente.service';
import { ContaService } from '../../service/conta.service';
import { Cliente } from './../../models/cliente';
import { Conta } from './../../models/conta';
@Component({
  selector: 'app-conta',
  templateUrl: './conta.component.html',
  styleUrls: ['./conta.component.css']
})
export class ContaComponent {

  cliente: Cliente = {
    nome: '',
    idade: 0,
    email: '',
    cpf: '',
    id: 0
  };

  clientes: Cliente[] = [];

  conta: Conta = {
    id: 0,
    saldo: undefined,
    contaNumero: 0
  };

  contaNumero : number = 0;
  errorMessage: string = '';
  cliId: number = 0;
  displaySuccess: boolean = false;
  displayError: boolean = false;

  constructor(
    private clienteService: ClienteService,
    private contaService: ContaService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) { }

  validateNumber(event: KeyboardEvent) {
    const charCode = event.key ;
    if ((charCode < '0' || charCode > '9') && (charCode !== ' ' && charCode !== '-' && charCode !== '.')) {
      event.preventDefault();
      }
    }

  checkFormValidity() {
    if (this.cliId === 0 || this.contaNumero === undefined || this.contaNumero === 0) {
      return;
    }


    this.salvarConta();
  }

  salvarConta() {
    this.clienteService.buscarClientePorId(this.cliId).subscribe({
      next: (cliente: Cliente) => {
        console.log('Cliente Localizado com sucesso:', cliente);
        this.errorMessage = '';
        this.cliente = cliente;
        this.cdr.detectChanges();

        this.conta.contaNumero = this.contaNumero;

        this.contaService.salvarConta(this.cliente.id, this.contaNumero).subscribe({
          next: (response) => {
            console.log('Conta criada com sucesso:', response);
            this.errorMessage = '';
            this.conta.id = response.id;
            this.displaySuccess = true;
            this.cdr.detectChanges();
            this.router.navigate(['conta']);
            this.resetForm();
          },
          error: (error) => {
            console.error('Ocorreu um erro ao salvar a conta:', error);
            this.errorMessage = error;
            this.displayError = true;
          }
        });
      },
      error: (error) => {
        console.error('Ocorreu um erro ao buscar o cliente:', error);
        this.errorMessage = error;
        this.displayError = true;
      }
    });
  }

  resetForm() {
    this.conta = {
      id: undefined,
      saldo: BigInt(0),
      contaNumero: 0
    };
    this.displaySuccess = false;
    this.displayError = false;
  }
}
function resetForm() {
  throw new Error('Function not implemented.');
}

