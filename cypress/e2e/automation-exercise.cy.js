describe('Cypress Automation Exercise Suite', () => {

  beforeEach(() => {
    // 1. Force the viewport size to prevent responsive design elements from breaking selectors
    cy.viewport(1280, 800)
    cy.visit('https://automationexercise.com')

    // 2. Global handling mechanism to prevent third-party overlay/ad modal blocks
    cy.get('body').then(($body) => {
      if ($body.find('.modal-content').length > 0) {
        cy.get('.modal-content').invoke('remove')
      }
    })
  })

  it('Test Case 1: Verify Homepage Loads', () => {
    cy.url().should('include', 'automationexercise.com')
    cy.get('.logo img').should('be.visible')
    cy.get('.nav.navbar-nav').should('be.visible')
    cy.contains('Signup / Login').should('be.visible')
  })

  it('Test Case 2: Register a New User', () => {
    // Unique dynamic email ensures this isolated creation test never fails
    const dynamicUserEmail = `student_${Date.now()}@test.com`

    cy.contains('Signup / Login').click()
    cy.get('[data-qa="signup-name"]').type('QA Student')
    cy.get('[data-qa="signup-email"]').type(dynamicUserEmail)
    cy.get('[data-qa="signup-button"]').click()

    // Filling user onboarding profile properties
    cy.get('#id_gender1').check()
    cy.get('[data-qa="password"]').type('SecurePass123!')
    cy.get('[data-qa="days"]').select('15')
    cy.get('[data-qa="months"]').select('January')
    cy.get('[data-qa="years"]').select('2000')

    // Populating demographic details
    cy.get('[data-qa="first_name"]').type('QA')
    cy.get('[data-qa="last_name"]').type('Student')
    cy.get('[data-qa="address"]').type('123 Testing Lane')
    cy.get('[data-qa="country"]').select('United States')
    cy.get('[data-qa="state"]').type('California')
    cy.get('[data-qa="city"]').type('Los Angeles')
    cy.get('[data-qa="zipcode"]').type('90001')
    cy.get('[data-qa="mobile_number"]').type('1234567890')

    cy.get('[data-qa="create-account"]').click()
    cy.get('[data-qa="account-created"]').should('be.visible').and('contain', 'Account Created!')

    cy.get('[data-qa="continue-button"]').click()
    cy.contains('Logged in as').should('be.visible')

    // Clean up state immediately after verification
    cy.contains('Delete Account').click()
    cy.get('[data-qa="account-deleted"]').should('be.visible')
  })

  it('Test Case 3: Login With Valid Credentials', () => {
    // We create a dedicated account for this test block and do NOT delete it at the end
    // Run it once to register, subsequent runs will log straight in
    const loginEmail = 'valid_login_suite_user@test.com'
    const loginPassword = 'ValidPass123!'

    cy.contains('Signup / Login').click()
    
    cy.get('body').then(($body) => {
      // If the login input exists, try logging in first
      cy.get('[data-qa="login-email"]').type(loginEmail)
      cy.get('[data-qa="login-password"]').type(loginPassword)
      cy.get('[data-qa="login-button"]').click()
      
      // If it fails because the account doesn't exist yet, catch it and register it
      if ($body.text().includes('Your email or password is incorrect!')) {
        cy.get('[data-qa="signup-name"]').type('QA User')
        cy.get('[data-qa="signup-email"]').type(loginEmail)
        cy.get('[data-qa="signup-button"]').click()
        
        cy.get('#id_gender1').check()
        cy.get('[data-qa="password"]').type(loginPassword)
        cy.get('[data-qa="first_name"]').type('QA')
        cy.get('[data-qa="last_name"]').type('User')
        cy.get('[data-qa="address"]').type('123 Test St')
        cy.get('[data-qa="country"]').select('United States')
        cy.get('[data-qa="state"]').type('CA')
        cy.get('[data-qa="city"]').type('LA')
        cy.get('[data-qa="zipcode"]').type('90001')
        cy.get('[data-qa="mobile_number"]').type('1234567890')
        cy.get('[data-qa="create-account"]').click()
        cy.get('[data-qa="continue-button"]').click()
      }
    })

    cy.contains('Logged in as').should('be.visible')
    cy.contains('Logout').click()
    cy.url().should('include', '/login')
  })

  it('Test Case 4: Login With Invalid Credentials', () => {
    cy.contains('Signup / Login').click()
    cy.get('[data-qa="login-email"]').type('invalid_user_account@nonexistent.com')
    cy.get('[data-qa="login-password"]').type('WrongPassword123!')
    cy.get('[data-qa="login-button"]').click()

    cy.get('.login-form form p')
      .should('be.visible')
      .and('contain', 'Your email or password is incorrect!')
  })

  it('Test Case 5: Search for a Product', () => {
    cy.contains('Products').click()
    cy.url().should('include', '/products')
    cy.get('#search_product').type('dress')
    cy.get('#submit_search').click()
    cy.get('.title').should('contain', 'Searched Products')

    cy.get('.productinfo').should('have.length.gt', 0).each(($el) => {
      cy.wrap($el).should('be.visible')
    })
  })

  it('Test Case 6: View Product Details', () => {
    cy.contains('Products').click()
    // Using force: true to ensure background ad frames don't intercept clicks
    cy.get('.choose > .nav > li > a').first().click({ force: true })
    cy.url().should('include', '/product_details')

    cy.get('.product-information h2').should('be.visible')
    cy.get('.product-information p').contains('Category:').should('be.visible')
    cy.get('.product-information span span').should('be.visible')
    cy.get('.product-information b').contains('Availability:').should('be.visible')
    cy.get('.product-information b').contains('Condition:').should('be.visible')
    cy.get('.product-information b').contains('Brand:').should('be.visible')
  })

  it('Test Case 7: Add Product to Cart', () => {
    cy.contains('Products').click()
    cy.get('.add-to-cart').first().click({ force: true })
    cy.contains('View Cart').click()
    cy.get('#cart_info_table').should('be.visible')
    cy.get('.cart_description').should('be.visible')
    cy.get('.cart_quantity').should('be.visible')
    cy.get('.cart_price').should('be.visible')
  })

  it('Test Case 8: Remove Product From Cart', () => {
    cy.contains('Products').click()
    cy.get('.add-to-cart').first().click({ force: true })
    cy.contains('View Cart').click()
    cy.get('.cart_quantity_delete').click()
    // Explicitly wait or assert the text changes to handle progressive DOM updates
    cy.get('#empty_cart').should('be.visible')
  })

  it('Test Case 9: Submit Contact Us Form', () => {
    cy.contains('Contact us').click()
    cy.get('[data-qa="name"]').type('QA Tester')
    cy.get('[data-qa="email"]').type('tester@test.com')
    cy.get('[data-qa="subject"]').type('Bug Report')
    cy.get('[data-qa="message"]').type('Found an issue with automated assertions workflow.')

    // Automation exercise uses a window confirm choice dialog box, not an alert box
    cy.on('window:confirm', (text) => {
      expect(text).to.contains('Press OK to proceed')
      return true // Clicks "OK" automatically
    })

    cy.get('[data-qa="submit-button"]').click()
    cy.get('.status.alert.alert-success').should('be.visible')
  })

  it('Challenge 2: Verify Product Quantity modification', () => {
    // Navigates directly to the first product to avoid listing load shifts
    cy.contains('Products').click()
    cy.get('.choose > .nav > li > a').first().click({ force: true })
    cy.get('#quantity').clear().type('3')
    cy.get('button.cart').click()
    cy.contains('View Cart').click()
    cy.get('.cart_quantity button').should('have.text', '3')
  })

  it('Challenge 3: Subscribe to Newsletter via Footer', () => {
    cy.get('#footer').scrollIntoView()
    cy.get('#susbscribe_email').type('subscriber@test.com')
    cy.get('#subscribe').click()
    cy.get('.alert-success').should('be.visible')
  })
})
