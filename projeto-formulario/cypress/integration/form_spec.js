describe('Formulário - e2e', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('carrega a página e mostra o formulário', () => {
    cy.contains('Criar Conta');
    cy.get('#nome').should('exist');
    cy.get('#email').should('exist');
  });

  it('mostra erro ao tentar enviar com nome vazio', () => {
    cy.get('button[type=submit]').click();
    cy.contains('O nome é obrigatório.');
  });

  it('mostra sugestões e força da senha ao digitar', () => {
    cy.get('#senha').type('abc');
    cy.contains('Força:');
    cy.get('#pwdSuggestions').should('exist');
  });

  it('requer aceite dos termos antes de submeter', () => {
    cy.get('#nome').type('Teste');
    cy.get('#email').type('teste@example.com');
    cy.get('#senha').type('Senha123!');
    cy.get('#confirmSenha').type('Senha123!');
    cy.get('button[type=submit]').click();
    cy.contains('Você precisa aceitar os Termos de Uso para continuar.');
  });

  it('submete com sucesso quando dados válidos e termos aceitos', () => {
    cy.get('#nome').clear().type('Maria');
    cy.get('#email').clear().type('maria@example.com');
    cy.get('#senha').clear().type('StrongPass123!');
    cy.get('#confirmSenha').clear().type('StrongPass123!');
    cy.get('#terms').check();
    cy.get('button[type=submit]').click();
    cy.contains('Cadastro realizado com sucesso!');
  });

  it('simula erro de servidor quando email termina com @taken.com', () => {
    cy.get('#nome').type('João');
    cy.get('#email').type('user@taken.com');
    cy.get('#senha').type('Senha123!');
    cy.get('#confirmSenha').type('Senha123!');
    cy.get('button[type=submit]').click();
    cy.contains('Este e-mail já está em uso.');
  });

  it('submete com sucesso quando dados válidos', () => {
    cy.get('#nome').clear().type('Maria');
    cy.get('#email').clear().type('maria@example.com');
    cy.get('#senha').clear().type('StrongPass123!');
    cy.get('#confirmSenha').clear().type('StrongPass123!');
    cy.get('button[type=submit]').click();
    cy.contains('Cadastro realizado com sucesso!');
  });

  it('alterna tema ao clicar no toggle', () => {
    cy.get('#themeToggle').should('exist').click();
    cy.document().its('documentElement').should('have.attr','data-theme');
  });
});