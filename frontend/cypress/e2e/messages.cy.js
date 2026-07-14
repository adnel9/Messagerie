describe('Tests de messagerie', () => {

  beforeEach(() => {
    cy.visit('/');
    cy.get('[data-testid="login-email"]').type('Sebastien.Viardot@grenoble-inp.fr');
    cy.get('[data-testid="login-password"]').type('123456');
    cy.get('[data-testid="login-btn"]').click();
    cy.contains('Sebastien Viardot').should('exist');
    cy.contains('Groupe 1').click();
    cy.get('[data-testid="message-input"]').should('exist');
  });

  it('Envoie un message dans un groupe de discussion', () => {
    cy.get('[data-testid="message-input"]').type('Message de test Cypress');
    cy.get('[data-testid="send-message-button"]').click();
    cy.contains('Message de test Cypress').should('exist');
  });

  it('Ne peut pas envoyer un message vide', () => {
    cy.get('[data-testid="send-message-button"]').should('be.disabled');
  });

  it('Le bouton envoi est désactivé avec uniquement des espaces', () => {
    cy.get('[data-testid="message-input"]').type('   ');
    cy.get('[data-testid="send-message-button"]').should('be.disabled');
  });
});
