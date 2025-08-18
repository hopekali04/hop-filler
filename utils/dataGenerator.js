/**
 * Data Generator Utility
 * Generates realistic fake data for form filling
 */

class DataGenerator {
  constructor() {
    this.firstNames = [
      'James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda',
      'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
      'Thomas', 'Sarah', 'Christopher', 'Karen', 'Charles', 'Nancy', 'Daniel', 'Lisa',
      'Matthew', 'Betty', 'Anthony', 'Helen', 'Mark', 'Sandra', 'Donald', 'Donna',
      'Steven', 'Carol', 'Paul', 'Ruth', 'Andrew', 'Sharon', 'Joshua', 'Michelle',
      'Kenneth', 'Laura', 'Kevin', 'Sarah', 'Brian', 'Kimberly', 'George', 'Deborah'
    ];

    this.lastNames = [
      'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
      'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
      'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
      'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
      'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores'
    ];

    this.companies = [
      'TechCorp Solutions', 'Innovate Labs', 'Digital Dynamics', 'Future Systems',
      'NextGen Technologies', 'Quantum Innovations', 'Stellar Enterprises', 'Apex Industries',
      'Vertex Corporation', 'Pinnacle Systems', 'Catalyst Ventures', 'Synergy Solutions',
      'Momentum Technologies', 'Frontier Innovations', 'Horizon Corporation', 'Summit Solutions'
    ];

    this.streets = [
      'Main Street', 'Oak Avenue', 'Pine Street', 'Maple Drive', 'Cedar Lane',
      'First Street', 'Second Avenue', 'Park Place', 'Washington Street', 'Lincoln Avenue',
      'Elm Street', 'Sunset Boulevard', 'Broadway', 'Church Street', 'School Street'
    ];

    this.cities = [
      'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
      'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
      'San Francisco', 'Indianapolis', 'Columbus', 'Fort Worth', 'Charlotte', 'Seattle'
    ];

    this.states = [
      'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
      'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
      'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
      'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire',
      'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
      'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
      'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia',
      'Wisconsin', 'Wyoming'
    ];

    this.loremWords = [
      'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
      'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
      'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
      'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
      'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
      'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint'
    ];
  }

  random(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  generatePerson() {
    const firstName = this.randomChoice(this.firstNames);
    const lastName = this.randomChoice(this.lastNames);
    
    return {
      firstName,
      lastName,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${this.random(1, 999)}@example.com`,
      phone: this.generatePhone(),
      company: this.randomChoice(this.companies),
      address: {
        street: `${this.random(100, 9999)} ${this.randomChoice(this.streets)}`,
        city: this.randomChoice(this.cities),
        state: this.randomChoice(this.states),
        zipCode: this.generateZipCode(),
        country: 'United States'
      }
    };
  }

  generatePhone(format = 'US') {
    if (format === 'US') {
      return `(${this.random(200, 999)}) ${this.random(200, 999)}-${this.random(1000, 9999)}`;
    }
    return `+1${this.random(2000000000, 9999999999)}`;
  }

  generatePassword(length = 12) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  generateDate(type = 'random') {
    const now = new Date();
    let date;

    switch (type) {
      case 'past':
        date = new Date(now.getTime() - this.random(1, 365 * 5) * 24 * 60 * 60 * 1000);
        break;
      case 'future':
        date = new Date(now.getTime() + this.random(1, 365 * 2) * 24 * 60 * 60 * 1000);
        break;
      default:
        const pastOrFuture = Math.random() > 0.5 ? 1 : -1;
        date = new Date(now.getTime() + pastOrFuture * this.random(1, 365 * 3) * 24 * 60 * 60 * 1000);
    }

    return date.toISOString().split('T')[0]; // YYYY-MM-DD format
  }

  generateZipCode() {
    return String(this.random(10000, 99999));
  }

  generateLoremText(wordCount = 50) {
    const words = [];
    for (let i = 0; i < wordCount; i++) {
      words.push(this.randomChoice(this.loremWords));
    }
    
    let text = words.join(' ');
    // Capitalize first letter and add period at end
    text = text.charAt(0).toUpperCase() + text.slice(1) + '.';
    
    return text;
  }

  generateUrl() {
    const domains = ['example.com', 'test.org', 'sample.net', 'demo.io', 'placeholder.dev'];
    return `https://www.${this.randomChoice(domains)}`;
  }

  generateNumber(min = 1, max = 1000) {
    return String(this.random(min, max));
  }

  generateCreditCard() {
    // Generate a fake credit card number (Visa format for testing)
    const prefix = '4111111111111';
    const lastDigit = this.random(100, 999);
    return `${prefix}${lastDigit}`;
  }

  generateTime() {
    const hour = String(this.random(0, 23)).padStart(2, '0');
    const minute = String(this.random(0, 59)).padStart(2, '0');
    return `${hour}:${minute}`;
  }
}

// Export for use in content script
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DataGenerator;
} else if (typeof window !== 'undefined') {
  window.DataGenerator = DataGenerator;
}

// log to confirm script injection
console.log('DataGenerator loaded');
