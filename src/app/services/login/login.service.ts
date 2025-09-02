import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';


interface TicketResponse {
  ticketMap: {
    ticket: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  jwtToken!: string;


  constructor(
    private http: HttpClient,
    private injector: Injector // <-- injeta o Angular Injector - evitar dependência circular entre o LoginService e o WebsocketService
  ) { }


  obterTicketUsuario(token: string): Observable<TicketResponse> {
    const url = `${environment.apiUrl}/v1/ticket`;
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.post<TicketResponse>(url, null, { headers });
  }

}
