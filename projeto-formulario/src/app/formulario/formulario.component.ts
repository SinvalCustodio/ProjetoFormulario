import { Component } from '@angular/core';

@Component({
  selector: 'app-formulario',
  templateUrl: './formulario.component.html',
  styleUrls: ['./formulario.component.css']
})
export class FormularioComponent {
  nome = '';
  sobrenome = '';
  email = '';
  senha = '';
  confirmSenha = '';
  genero = '';

  serverMessage = '';
  serverMessageClass = '';
  pwdScore = 0;

  constructor() { }

  strengthLabel(score: number){
    return ['Muito fraca','Fraca','Média','Boa','Forte'][score] || '—';
  }

  async evaluatePassword(pwd: string){
    // tenta carregar o zxcvbn do bundle (instalado via npm)
    try{
      const zxcvbnModule = await import('zxcvbn');
      const zxcvbn = (zxcvbnModule && (zxcvbnModule as any).default) || (zxcvbnModule as any);
      const res = zxcvbn(pwd);
      this.pwdScore = res.score;
      const warn = res.feedback && res.feedback.warning ? ' — ' + res.feedback.warning : '';
      const suggestions = res.feedback && res.feedback.suggestions ? ' ' + res.feedback.suggestions.join(' ') : '';
      return `Força: ${this.strengthLabel(this.pwdScore)}${warn}${suggestions}`;
    }catch(e){
      // fallback local simples
      let score = 0;
      if(pwd.length >= 6) score++;
      if(/[A-Z]/.test(pwd)) score++;
      if(/[0-9]/.test(pwd)) score++;
      if(/[^A-Za-z0-9]/.test(pwd)) score++;
      this.pwdScore = Math.min(4, score);
      return `Força: ${this.strengthLabel(this.pwdScore)}`;
    }
  }

  simulateServerValidation(data: any){
    return new Promise((resolve, reject)=>{
      setTimeout(()=>{
        const errors: any = {};
        if(data.email && data.email.endsWith('@taken.com')) errors.email = 'Este e-mail já está em uso.';
        if(data.nome && data.nome.toLowerCase() === 'admin') errors.nome = 'Nome não permitido.';
        if(Object.keys(errors).length) reject({errors});
        else resolve({ok:true});
      }, 800);
    });
  }

  onSubmit(){
    this.serverMessage = '';
    // validações simples
    if(!this.nome.trim()){ this.serverMessage = 'O nome é obrigatório.'; this.serverMessageClass = 'server-error'; return; }
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.email)){ this.serverMessage = 'Informe um e-mail válido.'; this.serverMessageClass = 'server-error'; return; }
    if(this.senha.length < 6){ this.serverMessage = 'A senha deve ter pelo menos 6 caracteres.'; this.serverMessageClass = 'server-error'; return; }
    if(this.pwdScore < 2){ this.serverMessage = 'A senha é muito fraca. Escolha uma senha mais forte.'; this.serverMessageClass = 'server-error'; return; }
    if(this.senha !== this.confirmSenha){ this.serverMessage = 'As senhas não coincidem.'; this.serverMessageClass = 'server-error'; return; }

    const data = { nome: this.nome.trim(), sobrenome: this.sobrenome.trim(), email: this.email.trim(), senha: this.senha, genero: this.genero };

    this.serverMessage = 'Enviando...'; this.serverMessageClass = '';

    this.simulateServerValidation(data)
      .then(()=>{
        this.serverMessage = 'Cadastro realizado com sucesso!';
        this.serverMessageClass = 'server-success';
        this.nome = this.sobrenome = this.email = this.senha = this.confirmSenha = this.genero = '';
        this.pwdScore = 0;
      })
      .catch((err)=>{
        this.serverMessage = 'Erros ao enviar o formulário.'; this.serverMessageClass = 'server-error';
        if(err && err.errors){
          if(err.errors.email) this.serverMessage = err.errors.email;
          else if(err.errors.nome) this.serverMessage = err.errors.nome;
        }
      });
  }
}