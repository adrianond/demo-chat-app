import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';

@Component({
  selector: 'app-login-error',
  templateUrl: './login-error.component.html',
  styleUrls: ['./login-error.component.css']
})
export class LoginErrorComponent implements OnInit {
  messageError: string = '';
  state: any;

  constructor(private auth: AuthService, private router: Router,) {
    this.state = this.router.getCurrentNavigation()?.extras?.state;
    console.log(this.state)
  }


  ngOnInit(): void {
    if (sessionStorage.getItem('login_error_msg')) {
      this.messageError = sessionStorage.getItem('login_error_msg') || 'Erro desconhecido';

    }
    if (this.state?.msg) {
      console.log('passou')
      this.messageError += this.state?.msg;
    }
    console.log('sem state')
  }

  voltarParaLogin() {
    this.auth.logout();
  }

}
