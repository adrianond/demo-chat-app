import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginErrorComponent } from './components/login-error/login-error.component';

const routes: Routes = [
	{ path: 'auth', loadChildren: () => import('./components/login/login.module').then(m => m.LoginModule) },
  { path: 'chat', loadChildren: () => import('./components/chat/chat.module').then(m => m.ChatModule) },
  { path: 'login-error', component: LoginErrorComponent },
  { path: '**', redirectTo: 'auth' }, // Redireciona qualquer rota desconhecida para login
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
