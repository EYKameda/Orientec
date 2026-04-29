import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Transacao } from '../models/transacao';

@Injectable({
  providedIn: 'root'
})
export class ExtratoService {

  private apiUrl: string = environment.apiUrlExtra;

  constructor(private http: HttpClient) {}

  buscarExtrato(contaNumero: string, tipo: string): Observable<Transacao[]> {
    let params = new HttpParams()
      .set('contaNumero', contaNumero)
      .set('tipo', tipo);

    return this.http.get<Transacao[]>(this.apiUrl, { params });
  }

  findById(id: number): Observable<Transacao> {
    return this.http.get<Transacao>(`${this.apiUrl}/${id}`);
  }

}
