import { Component, OnInit } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { WebsocketService } from 'src/app/services/websocket/websocket.service';
import { Demochat } from './interface/demochat';
import { UserChat } from './interface/UserChat';


@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css']
})
export class ChatComponent implements OnInit {
  demochat: Demochat | undefined;
  usuarios: UserChat[] = [];
  messageLog: string = '';
  userId: string = '';
  userName: string = '';
  userNameDestino: string = '';
  userLogado: string = '';
  messageBoasVindas: string = '';
  usuarioSelecionado: string = '';
  mensagemDigitada: string = '';
  state: any;



  constructor(
    private webSocketService: WebsocketService, private auth: AuthService) {
  }

  ngOnInit(): void {
    const usuario = sessionStorage.getItem('usuario');
    this.webSocketService.getMessages().subscribe((msg: string) => {
      if (!msg) return; // ignora mensagens vazias
      try {
        console.log('mensagem', msg)

        const obj = JSON.parse(msg);
        console.log('obj', obj)

        if (obj.eventType === 'CHAT_USERS_WERE_UPDATED') {
          console.log('obj.payload', obj.payload)

          this.demochat = obj.payload as Demochat;
          console.log('demochat', this.demochat)
          console.log('this.demochat.userChatDTOList', this.demochat.userChatDTOList)


          this.userLogado = usuario ?? '';
          this.usuarios = this.demochat.userChatDTOList;
          this.usuarios = this.usuarios.filter(u => u.name !== this.userLogado);

          this.messageBoasVindas += `Olá ${this.userLogado}, seja bem vindo.`
        }

      } catch (e) {
        // Se não for JSON, ignora ou trata como ping/pong
        console.log('PING/PONG:', msg);
      }
    });
  }


  sendMessage(): void {
    console.log('Usuário selecionado: ', this.usuarioSelecionado);

    if (!this.mensagemDigitada || !this.usuarioSelecionado) return;
    const usuario = this.usuarios.find(u => u.id === this.usuarioSelecionado);
    const nomeUsuario = usuario ? usuario.name : this.usuarioSelecionado;

    // Adiciona ao log
    this.messageLog += `Para ${nomeUsuario}: ${this.mensagemDigitada}\n`;

    // Limpa o textarea
    this.mensagemDigitada = '';
  }

  ngOnDestroy() {
    // Fecha a conexão quando o componente for destruído
    this.webSocketService.closeConnection();
  }

  sair() {
    this.auth.logout();
  }

}
