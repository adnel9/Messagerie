describe('Enregistrement', () => {

  beforeEach(() => {
    cy.visit('/');
    cy.contains('button', 'Inscription').click();
  });

  it('Enregistre un nouvel utilisateur avec succès', () => {
    const uniqueEmail = `testuser.cypress.${Date.now()}@example.com`;
    cy.get('input[placeholder="Votre nom"]').type('TestUser');
    cy.get('input[placeholder="exemple@email.com"]').type(uniqueEmail);
    cy.get('input[placeholder="••••••••"]').first().type('P@ssw0rd1');
    cy.get('input[placeholder="••••••••"]').last().type('P@ssw0rd1');
    cy.get('[data-testid="register-submit"]').click();
    cy.contains('Compte créé').should('exist');
  });

  it('Affiche une erreur lorsque les mots de passe ne correspondent pas', () => {
    cy.get('input[placeholder="Votre nom"]').type('John Doe');
    cy.get('input[placeholder="exemple@email.com"]').type('john.doe@example.com');
    cy.get('input[placeholder="••••••••"]').first().type('P@ssw0rd1');
    cy.get('input[placeholder="••••••••"]').last().type('P@ssw0rd2');
    cy.get('[data-testid="register-submit"]').click();
    cy.contains('Les mots de passe ne correspondent pas').should('exist');
  });

  it('Affiche une erreur lorsque le nom est vide', () => {
    cy.get('input[placeholder="exemple@email.com"]').type('john.doe@example.com');
    cy.get('input[placeholder="••••••••"]').first().type('P@ssw0rd1');
    cy.get('input[placeholder="••••••••"]').last().type('P@ssw0rd1');
    cy.get('[data-testid="register-submit"]').click();
    cy.contains('Le nom est requis').should('exist');
  });

  it('Affiche une erreur lorsque le mot de passe est trop faible', () => {
    cy.get('input[placeholder="Votre nom"]').type('John Doe');
    cy.get('input[placeholder="exemple@email.com"]').type('john.doe@example.com');
    cy.get('input[placeholder="••••••••"]').first().type('faible');
    cy.get('input[placeholder="••••••••"]').last().type('faible');
    cy.get('[data-testid="register-submit"]').click();
    cy.contains('8+ caractères').should('exist');
  });

  it('Affiche une erreur lorsque l\'email est invalide', () => {
    cy.get('input[placeholder="Votre nom"]').type('John Doe');
    cy.get('input[placeholder="exemple@email.com"]').type('email-invalide');
    cy.get('[data-testid="register-submit"]').click();
    cy.contains('Adresse email invalide').should('exist');
  });
});
