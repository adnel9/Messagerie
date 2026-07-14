describe('Tests de gestion des groupes', () => {

  beforeEach(() => {
    cy.visit('/');
    cy.get('[data-testid="login-email"]').type('Sebastien.Viardot@grenoble-inp.fr');
    cy.get('[data-testid="login-password"]').type('123456');
    cy.get('[data-testid="login-btn"]').click();
    cy.contains('Sebastien Viardot').should('exist');
  });

  it('Permet à l\'utilisateur de créer un nouveau groupe', () => {
    cy.get('button[aria-label="Créer un nouveau groupe"]').click();
    cy.get('input[aria-label="Nom du nouveau groupe"]').type('Mon Groupe Cypress');
    cy.contains('button', 'Créer').click();
    cy.contains('Mon Groupe Cypress').should('exist');
  });

  it('Ouvre la discussion d\'un groupe', () => {
    cy.contains('Groupe 1').click();
    cy.get('[data-testid="message-input"]').should('exist');
  });

  it('Peut ajouter un membre via le panneau admin', () => {
    cy.get('button[aria-label="Gérer mes groupes"]').click();
    cy.get('[aria-label="Gérer le groupe Groupe 1"]').click();
    cy.get('input[aria-label="Email du membre à ajouter"]').type('aymane@grenoble-inp.fr');
    cy.contains('button', 'Ajouter').first().click();
  });
});
