import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { FormularioComponent } from './formulario.component';

describe('FormularioComponent', () => {
  let component: FormularioComponent;
  let fixture: ComponentFixture<FormularioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [FormularioComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(FormularioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('senhas iguais não devem falhar a validação', () => {
    component.senha = 'Abc123!';
    component.confirmSenha = 'Abc123!';
    component.evaluatePassword(component.senha);
    expect(component.pwdScore).toBeGreaterThanOrEqual(1);
  });

  it('deve rejeitar nome inválido no mock do servidor', async () => {
    try{
      await component.simulateServerValidation({nome:'admin', email:'ok@example.com'});
      fail('deveria ter rejeitado');
    }catch(e:any){
      expect(e.errors.nome).toBe('Nome não permitido.');
    }
  });
});