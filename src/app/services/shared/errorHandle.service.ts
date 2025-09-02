import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '@auth0/auth0-angular';

@Injectable({
  providedIn: 'root'
})

export class ErrorHandleservice {

  constructor(private snackBar: MatSnackBar, public auth: AuthService,) { }


  showMessageError(mensagem: string) {
    const snackBarRef = this.snackBar.open(mensagem, 'Fechar', {
      duration: 5000, // 5 segundos
      horizontalPosition: 'center',
      verticalPosition: 'top',
      panelClass: ['error-snackbar'] // Classe CSS para estilização
    });

    // Aguarda o snackbar fechar antes de executar alguma ação
   // snackBarRef.afterDismissed().subscribe(() => {
   //   this.auth.logout();
   // });

  }


}
