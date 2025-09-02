import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AuthModule } from '@auth0/auth0-angular';
import { LoginModule } from './components/login/login.module';
import { HttpClientModule } from '@angular/common/http';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { LoginErrorComponent } from './components/login-error/login-error.component';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';


@NgModule({
  declarations: [
    AppComponent,
    LoginErrorComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    LoginModule,
    HttpClientModule,
    MatTooltipModule,
    BrowserAnimationsModule,  // Necessário para animações do Material
    MatSnackBarModule,  // Importando o Snackbar
    MatCardModule,
    MatButtonModule,
    MatIconModule,

    AuthModule.forRoot({
      domain: 'dev-ofz0hqhktej2jr5i.us.auth0.com',
      clientId: 'RfxPucbdTNTd6QTMYVTsbbGQULpM2XzP',
      cacheLocation: 'localstorage',
      useRefreshTokens: true
    }),

    //client-secret: BOJFp06c8VBYJhuKuer9TCcR-I0F2JX8j4hSOSRphAZVZlAZddR1Eh4Djl7q7Qmp - apenas para se necessário
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
