describe("The home page", function() {
    before(function () {
        cy.visit("http://localhost:8080/home");
    });

    it("display sign up and login button", function() {
        cy.get("#login-components li").should("have.length", 2);
        cy.get("#login-components li").first("have.text", "Login");
        cy.get("#login-components li").last("have.text", "Sign Up");
    });

    it("should be able to navigate to pages", function() {
        cy.get('a').contains('Login').click();
        cy.location('pathname').should('eq', '/login');
        cy.go('back');

        cy.get('a').contains('Sign Up').click();
        cy.location('pathname').should('eq', '/register');
        cy.go('back');

        cy.get('a').contains('Receipt Collection').click();
        cy.location('pathname').should('eq', '/collection');
        cy.go('back');

        cy.get('a').contains('Template').click();
        cy.location('pathname').should('eq', '/create-template');
        cy.go('back')

        cy.get('a').contains('Upload Receipt').click();
        cy.location('pathname').should('eq', '/upload');
        cy.go('back');
    });
});

describe("The sign up page", function() {
    before(function () {
        cy.visit("http://localhost:8080/register");
    });

    it("display the input boxes", function() {
        cy.get(".input-box input").should("have.length", 6);
    });

    it("should be able to get the text in the form", function() {
        cy.get('.firstname').type('Thanakrittz');
        cy.get('.lastname').type('Wongsawangpanich');
        cy.get('.email').type('thanakrittz.won@student.mahidol.edu');
        cy.get('.phonenumber').type('0918356199');
        cy.get('.password').type('password');
        cy.get('.confirmpassword').type('password');

        cy.get('.remember-me input[type="checkbox"]').not('[disabled]')
      .check().should('be.checked');
    });

    it("should be able to navigate to login", function() {
        cy.get('a').contains('Log in').click();
        cy.location('pathname').should('eq', '/login');
        cy.go('back');
    });
});

describe("The login page", function() {
    before(function () {
        cy.visit("http://localhost:8080/login");
    });

    it("display email and password input boxes", function() {
        cy.get(".input-box input").should("have.length", 2);
    });

    it("should be able to navigate to sign up page", function() {
        cy.get('a').contains('Sign up').click();
        cy.location('pathname').should('eq', '/register');
        cy.go('back');
    });

    it("should be able to log in", function() {
        cy.get('.email').type('waiwarit.wog@student.mahidol.edu');
        cy.get('.password').type('u6188045');

        cy.get('.remember-me input[type="checkbox"]').not('[disabled]')
      .check().should('be.checked');

        cy.get('.login-btn input').click();
        cy.location('pathname').should('eq', '/home');
        cy.getCookie('uid').should('have.property', 'value', 'u6188045');
    });
});

describe("The upload receipt page", function() {
    before(function () {
        cy.visit("http://localhost:8080/upload");
    });

    it("should be able to upload file", function() {
        cy.get("input[type='file']").should("have.length", 1);
        
        const filepath = 'P:\\My Code\\receipt-recognizer\\receipt-example\\receipt-image\\203.jpg'
        cy.get('input[type="file"]').selectFile(filepath)
        cy.get('input[type="file"]').should('have.value' , 'C:\\fakepath\\P:\\My Code\\receipt-recognizer\\receipt-example\\receipt-image\\203.jpg')
    });

    it("should display the scanning result", function() {
        cy.get('.box-head input[type="submit"]').click();
        cy.location('pathname').should('eq', '/create-from-upload');
    
        cy.get('#preview-image').should('have.attr', 'src', '/upload/203.jpg');
        cy.get('#issue_date').should('have.value' , '2022-01-29');
        cy.get('#due_date').should('have.value' , '2022-02-12');
        cy.get('#rev_num').should('have.value' , '2022010001');
        cy.get('#s_buz_name').should('have.value' , 'Nitwarit Part., Ltd.');
        cy.get('#s_tax_no').should('have.value' , '0343551000511');
        cy.get('#s_phone_1').should('have.value' , '0910011752');
        cy.get('#s_branch').should('have.value' , '');
        cy.get('#s_add_1').should('have.value' , '203 M. 7 Leang Mueng Road');
        cy.get('#s_add_2').should('have.value' , 'Jaeramae,');
        cy.get('#s_province').should('have.value' , 'Ubon Ratchathani');
        cy.get('#s_post_code').should('have.value' , '34000');
        cy.get('#c_buz_name').should('have.value' , 'Leang Mueng Ubon Service Part., Ltd.');
        cy.get('#c_tax_no').should('have.value' , '0343536001332');
        cy.get('#c_phone_1').should('have.value' , '045206223');
        cy.get('#c_branch').should('have.value' , '');
        cy.get('#c_add_1').should('have.value' , '181 M. 7 Leang Mueng Road');
        cy.get('#c_add_2').should('have.value' , 'Jaeramae,');
        cy.get('#c_province').should('have.value' , 'Ubon Ratchathani');
        cy.get('#c_post_code').should('have.value' , '34000');
        cy.get('#subtotal').should('have.value' , '2000');
        cy.get('#discount').should('have.value' , '0');
        cy.get('#new_subtotal').should('have.value' , '2000');
        cy.get('#diff').should('have.value' , '0');
        cy.get('#total').should('have.value' , '2000');
        cy.get('#vat').should('have.value' , '140');
        cy.get('#nettotal').should('have.value' , '2140');
    });
});

describe("The receipt collection page", function() {
    beforeEach(function () {
        cy.setCookie('uid', 'u6188045');
        cy.visit("http://localhost:8080/collection");
    });

    it("display receipt collection", function() {
        cy.get(".row-receipt").should("have.length", 5);
    });

    it("should be able to search", function() {
        cy.get('#search-text').type('Nitwarit');
        cy.get('#search-btn').click();
        cy.get(".row-receipt").should("have.length", 1);

        cy.get(".row-receipt a img").click();
        cy.location('pathname').should('eq', '/view-receipt/RE-00003');

        cy.get('#preview-image').should('have.attr', 'src', '/upload/203.jpg');
        cy.get('#inv_no').should('have.value' , 'RE-00003');
        cy.get('#issue_date').should('have.value' , '2022-01-29');
        cy.get('#due_date').should('have.value' , '2022-02-12');
        cy.get('#rev_num').should('have.value' , '2022010001');
        cy.get('#s_buz_name').should('have.value' , 'Nitwarit Part., Ltd.');
        cy.get('#s_tax_no').should('have.value' , '0343551000511');
        cy.get('#s_phone_1').should('have.value' , '0910011752');
        cy.get('#s_branch').should('have.value' , '0');
        cy.get('#s_add_1').should('have.value' , '203 M. 7 Leang Mueng Road');
        cy.get('#s_add_2').should('have.value' , 'Jaeramae,');
        cy.get('#s_province').should('have.value' , 'Ubon Ratchathani');
        cy.get('#s_post_code').should('have.value' , '34000');
        cy.get('#c_buz_name').should('have.value' , 'Leang Mueng Ubon Service Part., Ltd.');
        cy.get('#c_tax_no').should('have.value' , '0343536001332');
        cy.get('#c_phone_1').should('have.value' , '045206223');
        cy.get('#c_branch').should('have.value' , '0');
        cy.get('#c_add_1').should('have.value' , '181 M. 7 Leang Mueng Road');
        cy.get('#c_add_2').should('have.value' , 'Jaeramae,');
        cy.get('#c_province').should('have.value' , 'Ubon Ratchathani');
        cy.get('#c_post_code').should('have.value' , '34000');
        cy.get('#description1').should('have.value' , 'NitroGen');
        cy.get('#qty1').should('have.value' , '1');
        cy.get('#unit1').should('have.value' , '2000');
        cy.get('#net1').should('have.value' , '2000');
        cy.get('#subtotal').should('have.value' , '2000');
        cy.get('#discount').should('have.value' , '0');
        cy.get('#new_subtotal').should('have.value' , '2000');
        cy.get('#diff').should('have.value' , '0');
        cy.get('#total').should('have.value' , '2000');
        cy.get('#vat').should('have.value' , '140');
        cy.get('#nettotal').should('have.value' , '2140');
    });

    it("should be able to navigate to create temlate page", function() {
        cy.get('.create-btn a button').click();
        cy.location('pathname').should('eq', '/create-new');
        cy.go('back');
    });
});

describe("The create new receipt page", function() {
    before(function(){
        cy.visit("http://localhost:8080/create-new");
    });

    it("should be able to create new receipt", function () {
        cy.get('#issue_date').type('2022-01-29');
    cy.get('#due_date').type('2022-02-12');
    cy.get('#rev_num').type('2022010001');
    cy.get('#s_buz_name').type('Nitwarit Part., Ltd.');
    cy.get('#s_tax_no').type('0343551000511');
    cy.get('#s_phone_1').type('0910011752');
    cy.get('#s_branch').type('0');
    cy.get('#s_add_1').type('203 M. 7 Leang Mueng Road');
    cy.get('#s_add_2').type('Jaeramae,');
    cy.get('#s_province').type('Ubon Ratchathani');
    cy.get('#s_post_code').type('34000');
    cy.get('#c_buz_name').type('Leang Mueng Ubon Service Part., Ltd.');
    cy.get('#c_tax_no').type('0343536001332');
    cy.get('#c_phone_1').type('045206223');
    cy.get('#c_branch').type('0');
    cy.get('#c_add_1').type('181 M. 7 Leang Mueng Road');
    cy.get('#c_add_2').type('Jaeramae,');
    cy.get('#c_province').type('Ubon Ratchathani');
    cy.get('#c_post_code').type('34000');
    cy.get('#description1').type('NitroGen');
    cy.get('#qty1').type('1');
    cy.get('#unit1').type('2000');
    cy.get('#net1').type('2000');
    cy.get('#subtotal').type('2000');
    cy.get('#discount').type('0');
    cy.get('#new_subtotal').type('2000');
    cy.get('#diff').type('0');
    cy.get('#total').type('2000');
    cy.get('#vat').type('140');
    cy.get('#nettotal').type('2140');

    cy.get('#save-btn').click();

    cy.on('window:alert',(t)=>{
        //assertions
        expect(t).to.contains('Something went wrong (receipt)');
    });
    });
});