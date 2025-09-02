import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { BehaviorSubject, interval, Observable } from 'rxjs';
import { environment } from "src/environments/environment";

@Injectable({
  providedIn: 'root'
})
export class WebsocketService {
  private socket!: WebSocket;
  // guarda a ultima mensagem recebida
  private messageSubject = new BehaviorSubject<string>('');
  // indica o status da conexão
  private connectionStatusSubject = new BehaviorSubject<boolean | null>(null);
  connectionStatus$ = this.connectionStatusSubject.asObservable();
  private pingInterval: any;
  private pongTimeout: any;
  private readonly PING_INTERVAL_MS = 10000; // Envia ping a cada 10s
  private readonly PONG_TIMEOUT_MS = 5000;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 20;


  constructor(
    public auth: AuthService,
    private router: Router
  ) {
    this.connectionStatus$.subscribe(status => {
      console.log('[WebSocket] Status da conexão:', status);
    });
  }

  connect(ticketUsuario: string): void {
    this.fecharConexaoAtual(); // Garante que não tem conexão antiga

    const url = `${environment.webSocketApiUrl}/chat?ticket=${encodeURIComponent(ticketUsuario)}`;
    this.socket = new WebSocket(url);

    /**
     * Adiciona o ticket do usuario na sessão
     * Inicia rotina de ping
     */
    this.socket.onopen = () => {
      const usuario = sessionStorage.getItem('usuario');
      console.log('[WebSocket] Conectado');
      console.log('Enviando usuário logado:', usuario);
      this.connectionStatusSubject.next(true);
      sessionStorage.setItem('ws_ticket', ticketUsuario);

      // Envia o nome do usuário de forma segura via mensagem JSON para o back end pegar na sessão
      const registerMessage = {
        type: 'REGISTER',
        usuario: usuario
      };
      this.socket.send(JSON.stringify(registerMessage));

     // this.iniciarPing();
    };

    /**
     * realiza ping pong tanto do cliente front end quando do servidor
     * se for pong", apenas confirma que o servidor respondeu (cliente enviou ping, servidor respondeu com pong)
     * se for ping", responde com pong o servidor (servidor enviou ping, cliente responde com pong)
     * caso contrário, repassa a mensagem recebida para os assinantes.
     */
    this.socket.onmessage = (event) => {
      console.log('[WebSocket] Mensagem recebida:', event.data);

      /*
      if (event.data === 'pong') {
        console.log('servidor enviou pong')
        this.cancelarPongTimeout();
        return;
      }

      if (event.data === 'ping') {
        console.log('servidor enviou ping')
        this.socket.send('pong');
        return;
      }
        */

      this.messageSubject.next(event.data);
    };

    this.socket.onerror = (error) => {
      console.error('[WebSocket] Erro:', error);
      this.connectionStatusSubject.next(false);
    };

    /**
     * callback executado quando o evento close acontecer
     * marca como desconectado
     * para o ping
     * tenta reconectar.
     */
    this.socket.onclose = () => {
      console.warn('[WebSocket] Conexão fechada');
      this.connectionStatusSubject.next(false);
      //this.pararPing();
      this.tentarReconectar(ticketUsuario);
    };
  }

  /**
   * fecha o WebSocket.
   * atualiza status para false.
   * remove o ticket do sessionStorage.
   */
  closeConnection(): void {
    this.fecharConexaoAtual();
    this.connectionStatusSubject.next(false);
    sessionStorage.removeItem('ws_ticket');
  }

  /**
   * só envia se a conexão estiver aberta (WebSocket.OPEN).
   * @param message
   */
  sendMessage(message: string): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(message);
    } else {
      console.warn('[WebSocket] Não é possível enviar: conexão não está aberta');
    }
  }

  getMessages(): Observable<string> {
    return this.messageSubject.asObservable();
  }

  private fecharConexaoAtual(): void {
    if (this.socket) {
      this.socket.close();
    }
  }

  private cancelarPongTimeout(): void {
    if (this.pongTimeout) {
      clearTimeout(this.pongTimeout);
      this.pongTimeout = null;
    }
  }

  /**
   * a cada 10s envia "ping" para o servidor
   * se não receber "pong" em até 5s, fecha a conexão e força o ciclo de reconexão.
   */
  private iniciarPing(): void {
    this.pingInterval = setInterval(() => {
      if (this.socket && this.socket.readyState === WebSocket.OPEN) {
        this.socket.send('ping');
        this.pongTimeout = setTimeout(() => {
          console.warn('[WebSocket] Pong não recebido. Reconectando...');
          this.socket?.close(); // Força reconexão no onclose (executa callback - this.socket.onclose)
        }, this.PONG_TIMEOUT_MS);
      }
    }, this.PING_INTERVAL_MS);
  }

  private pararPing(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
    this.cancelarPongTimeout();
  }

  private tentarReconectar(ticketUsuario: string): void {
    const ticket = sessionStorage.getItem('ws_ticket');

    if (!ticket) {
      console.error('[WebSocket] Ticket ausente. Redirecionando...');
      this.router.navigateByUrl('/login-error');
      return;
    }

    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('[WebSocket] Máximo de tentativas atingido. Redirecionando...');
      this.router.navigateByUrl('/login-error');
      return;
    }

    this.reconnectAttempts++;
    setTimeout(() => {
      console.log('[WebSocket] Tentando reconectar...');
      this.connect(ticket);
    }, 5000); // espera 5s antes de reconectar
  }

}
