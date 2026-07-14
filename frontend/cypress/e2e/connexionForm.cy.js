describe('Connexion', () => {

  beforeEach(() => {
    cy.visit('/');
  });

  it('Connecte un utilisateur avec succès', () => {
    cy.get('[data-testid="login-email"]').type('Sebastien.Viardot@grenoble-inp.fr');
    cy.get('[data-testid="login-password"]').type('123456');
    cy.get('[data-testid="login-btn"]').click();
    cy.contains('Sebastien Viardot').should('exist');
  });

  it('Affiche une erreur en cas de connexion avec des identifiants incorrects', () => {
    cy.get('[data-testid="login-email"]').type('Sebastien.Viardot@grenoble-inp.fr');
    cy.get('[data-testid="login-password"]').type('MotDePasseIncorrect');
    cy.get('[data-testid="login-btn"]').click();
    cy.contains('Email ou mot de passe incorrect').should('exist');
  });

  it('Affiche une erreur lorsque les champs sont vides', () => {
    cy.get('[data-testid="login-btn"]').click();
    cy.contains('Veuillez remplir tous les champs').should('exist');
  });
});
