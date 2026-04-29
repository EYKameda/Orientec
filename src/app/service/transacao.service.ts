import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Transacao } from '../models/transacao';

@Injectable({
  providedIn: 'root'
})
export class TransacaoService {

  private apiUrl: string = environment.apiUrlTrans;

  constructor(private http: HttpClient) {}

  transacao(contaId: number, valor: bigint, tipo: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}`, null, {
      params: { contaId: contaId.toString(), valor: valor.toString(), tipo: tipo}
    });
  }

  findAll(): Observable<Transacao[]> {
    return this.http.get<Transacao[]>(`${this.apiUrl}`);
  }

  findById(id: number): Observable<Transacao> {
    return this.http.get<Transacao>(`${this.apiUrl}/${id}`);
  }

  findTransacaoByConta(idConta: number): Observable<Transacao>{
    return this.http.get<Transacao>(`${this.apiUrl}/conta/${idConta}`);
  }
}
