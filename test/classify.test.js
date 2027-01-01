const test = require('node:test');
const assert = require('node:assert/strict');
require('../content.js');

const { classify } = globalThis.HopFiller;

const CASES = {
  firstName: ['firstName', 'first_name', 'user[first_name]', 'billing_first'],
  lastName: ['lastName', 'Surname'],
  fullName: ['name', 'Full name', 'cc-name', 'Name on card'],
  email: ['email', 'E-mail address', 'userEmail'],
  phone: ['phoneNumber', 'Mobile', 'tel-national'],
  street: ['address', 'streetAddress', 'address-line1'],
  addressLine2: ['address_line_2', 'address2', 'Apartment'],
  city: ['address[city]', 'billingCity'],
  state: ['address[state]', 'address-level1'],
  zipCode: ['address[zip]', 'postalCode', 'zipcode'],
  country: ['address[country]'],
  company: ['company_name', 'organization'],
  cardNumber: ['cardNumber', 'cc-number'],
  cardCvc: ['cvv', 'cc-csc'],
  cardExpiry: ['cc-exp', 'Expiry date'],
  birthDate: ['dob', 'Date of birth'],
  lorem: ['message', 'company description']
};

for (const [kind, descriptions] of Object.entries(CASES)) {
  test(`recognizes ${kind}`, () => {
    for (const text of descriptions) assert.equal(classify([text]), kind, text);
  });
}

test('does not match words that merely contain a keyword', () => {
  for (const text of ['statement', 'capacity', 'page', 'product name', 'last 4 digits']) {
    assert.equal(classify([text]), null, text);
  }
});

test('falls back to the label when the name says nothing', () => {
  assert.equal(classify(['', 'field_7', 'Phone number']), 'phone');
});

test('prefers the more reliable description', () => {
  assert.equal(classify(['given-name', 'email']), 'firstName');
});
