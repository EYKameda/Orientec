import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ClienteComponent } from './cliente/cliente/cliente.component';
import { ContaComponent } from './conta/conta/conta.component';
import { ExtratoComponent } from './conta/extrato/extrato.component';
import { TransacaoComponent } from './conta/transacao/transacao.component';
import { LoginComponent } from './auth/login/login.component';
import { AcessoNegadoComponent } from './auth/acesso-negado/acesso-negado.component';
import { AuthGuard } from './auth/auth.guard';


const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'acesso-negado', component: AcessoNegadoComponent },
  { path: '', redirectTo: 'cliente', pathMatch: 'full' },
  { path: 'cliente', component: ClienteComponent, canActivate: [AuthGuard] },
  { path: 'conta', component: ContaComponent, canActivate: [AuthGuard] },
  { path: 'transacao', component: TransacaoComponent, canActivate: [AuthGuard] },
  { path: 'extrato', component: ExtratoComponent, canActivate: [AuthGuard] },
  { path: 'criaConta', component: ContaComponent, canActivate: [AuthGuard] },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
