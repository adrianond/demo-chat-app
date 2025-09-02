import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { LoginService } from 'src/app/services/login/login.service';
import { WebsocketService } from 'src/app/services/websocket/websocket.service';

@Component({
  selector: 'app-auth',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  jwtToken!: string;
  usuario!: string;


  constructor(
    public auth: AuthService,
    private router: Router,
    private loginService: LoginService,
    private webSocketService: WebsocketService,
  ) { }



  ngOnInit() {
    console.log('login!')
    console.log(this.auth.isAuthenticated$)
    this.login();

    //depois do login (quando o usuário volta para o app)  pega os dados do usuário
    this.auth.isAuthenticated$.subscribe((isAuthenticated) => {
      if (isAuthenticated) {
        this.auth.user$.subscribe((user) => {
          console.log('Usuário:', user);
          console.log('Usuário:', user?.name);
          this.usuario = user?.name ?? 'Usuário Desconhecido';
          sessionStorage.setItem('usuario', this.usuario);
        });
      }
    });
  }


  login() {
    this.auth.isAuthenticated$.subscribe((isAuthenticated) => {
      if (!isAuthenticated) {
        console.log('Não autenticado');
        this.auth.loginWithRedirect({
          authorizationParams: {
            redirect_uri: window.location.origin
          }
        });
      }
      this.getToken();// obter token do usuario
    }, (error) => {
      console.error('Ocorreu erro ao autenticar o usuário:', error);
      this.router.navigateByUrl('/login-error', {
        state: {
          msg: 'Ocorreu erro ao autenticar o usuário'
        }
      });
    });
  }



  getToken(): void {
    this.auth.idTokenClaims$.subscribe(claims => {
      if (claims) {
        this.jwtToken = claims.__raw;
        console.log('this.jwtToken: ', this.jwtToken)
        sessionStorage.setItem('ws_token', this.jwtToken);
        this.getTicketUsuario(this.jwtToken); // chama API para obter ticket do usuario
      }
    },
      (error) => {
        console.error('Erro ao obter JWT Token:', error);
        this.router.navigateByUrl('/login-error', {
          state: {
            msg: 'Ocorreu erro ao gerar token do usuário'
          }
        });
      });
  }


  getTicketUsuario(token: string): void {
    console.log(token)
    this.loginService.obterTicketUsuario(token).subscribe(
      (response) => {
        if (response?.ticketMap?.ticket) {
          console.log('ticket do usuário: ', response.ticketMap.ticket)
          this.executarConexaoWebSocket(response?.ticketMap?.ticket)
        }
        else {
          this.router.navigateByUrl('/login-error', {
            state: {
              msg: 'Ticket de autenticação do usuário inválido'
            }
          });
        }
      },
      (error) => {
        this.router.navigateByUrl('/login-error', {
          state: {
            msg: 'Ocorreu erro ao gerar o ticket de autenticação do usuário',
          }
        });
      }
    );
  }

  executarConexaoWebSocket(ticketUsuario: string) {
    this.webSocketService.connect(ticketUsuario);

    this.webSocketService.connectionStatus$.subscribe(status => {
      if (status === true) {
        this.router.navigateByUrl('/chat');
      }
    });
  }

  logout() {
    this.auth.logout({ logoutParams: { returnTo: window.location.origin } });

  }
}




