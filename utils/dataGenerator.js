/**
 * Generates realistic fake data for form filling.
 *
 * Contact details never belong to a real person: emails and URLs use domains
 * reserved by RFC 2606, and phone numbers use the 555-01XX range reserved for
 * fictional use. Two generators created with the same seed produce the same data.
 *
 * Declared with `var` because the file may be injected into a page repeatedly.
 */
var DataGenerator = class {
  constructor(seed = Math.floor(Math.random() * 2 ** 32)) {
    this.seed = seed >>> 0;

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

    this.jobTitles = [
      'Product Manager', 'Software Engineer', 'Account Executive', 'Operations Manager',
      'Financial Analyst', 'Marketing Director', 'Data Analyst', 'Project Coordinator'
    ];

    // City, state, state code, ZIP code and area code that belong together.
    this.locations = [
      ['New York', 'New York', 'NY', '10001', '212'],
      ['Los Angeles', 'California', 'CA', '90012', '213'],
      ['Chicago', 'Illinois', 'IL', '60601', '312'],
      ['Houston', 'Texas', 'TX', '77002', '713'],
      ['Phoenix', 'Arizona', 'AZ', '85004', '602'],
      ['Philadelphia', 'Pennsylvania', 'PA', '19103', '215'],
      ['San Diego', 'California', 'CA', '92101', '619'],
      ['Dallas', 'Texas', 'TX', '75201', '214'],
      ['Austin', 'Texas', 'TX', '78701', '512'],
      ['Jacksonville', 'Florida', 'FL', '32202', '904'],
      ['San Francisco', 'California', 'CA', '94105', '415'],
      ['Columbus', 'Ohio', 'OH', '43215', '614'],
      ['Charlotte', 'North Carolina', 'NC', '28202', '704'],
      ['Seattle', 'Washington', 'WA', '98101', '206'],
      ['Denver', 'Colorado', 'CO', '80202', '303'],
      ['Boston', 'Massachusetts', 'MA', '02108', '617']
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

  /** Seeded random number in [0, 1), using mulberry32. */
  next() {
    this.seed = (this.seed + 0x6d2b79f5) >>> 0;
    let t = this.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  }

  random(min, max) {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  randomChoice(array) {
    return array[this.random(0, array.length - 1)];
  }

  randomBoolean() {
    return this.next() < 0.5;
  }

  pad(number) {
    return String(number).padStart(2, '0');
  }

  generatePerson() {
    const firstName = this.randomChoice(this.firstNames);
    const lastName = this.randomChoice(this.lastNames);
    const [city, state, stateCode, zipCode, areaCode] = this.randomChoice(this.locations);
    const username = `${firstName}.${lastName}${this.random(1, 999)}`.toLowerCase();
    const thisYear = new Date().getFullYear();
    const age = this.random(21, 70);

    return {
      firstName,
      lastName,
      username,
      email: `${username}@example.com`,
      password: this.generatePassword(),
      phone: `${areaCode}55501${this.pad(this.random(0, 99))}`,
      company: this.randomChoice(this.companies),
      jobTitle: this.randomChoice(this.jobTitles),
      age: String(age),
      // 1 January, so the age is right whatever today's date is.
      birthDate: `${thisYear - age}-01-01`,
      cardCvc: String(this.random(100, 999)),
      cardExpiry: {
        month: this.pad(this.random(1, 12)),
        year: String(thisYear + this.random(1, 4))
      },
      address: {
        street: `${this.random(100, 9999)} ${this.randomChoice(this.streets)}`,
        line2: `Suite ${this.random(100, 999)}`,
        city,
        state,
        stateCode,
        zipCode,
        country: 'United States',
        countryCode: 'US'
      }
    };
  }

  /** Ways to write a ten-digit US number, preferred format first. */
  phoneFormats(digits, format = 'US') {
    const [area, exchange, line] = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6)];
    const us = `(${area}) ${exchange}-${line}`;
    const international = `+1${digits}`;
    const preferred = format === 'US' ? [us, international] : [international, us];
    return [...preferred, `${area}-${exchange}-${line}`, digits];
  }

  /** A well-known test card number that payment providers never charge. */
  cardNumberFormats() {
    return ['4242424242424242', '4242 4242 4242 4242'];
  }

  cardExpiryFormats({ month, year }) {
    const shortYear = year.slice(2);
    return [
      `${month}/${shortYear}`, `${month}/${year}`, `${month} / ${shortYear}`, `${month}${shortYear}`
    ];
  }

  /** Starts with one character of each class, so truncating it keeps it valid. */
  generatePassword(length = 14) {
    const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnpqrstuvwxyz', '23456789', '!@#$%^&*'];
    const all = sets.join('');
    let password = sets.map((set) => this.randomChoice(set)).join('');
    while (password.length < length) password += this.randomChoice(all);
    return password;
  }

  /** Keeps a zero-padded date or time string within optional min and max strings. */
  clamp(value, min, max) {
    if (max && value > max) return max;
    if (min && value < min) return min;
    return value;
  }

  /** YYYY-MM-DD, within three years of this January unless min or max say otherwise. */
  generateDate(min = '', max = '') {
    const day = 24 * 60 * 60 * 1000;
    const range = 3 * 365 * day;
    const from = min ? Date.parse(min) : null;
    const to = max ? Date.parse(max) : null;
    // Anchored to the year, not the day, so a fixed seed repeats tomorrow.
    const anchor = Date.UTC(new Date().getFullYear(), 0, 1);
    const start = from ?? (to !== null ? to - range : anchor - range);
    const end = to ?? (from !== null ? from + range : anchor + range);
    const days = Math.max(0, Math.floor((end - start) / day));
    return new Date(start + this.random(0, days) * day).toISOString().slice(0, 10);
  }

  generateDateTime(min = '', max = '') {
    const date = this.generateDate(min.slice(0, 10), max.slice(0, 10));
    return this.clamp(`${date}T${this.generateTime()}`, min, max);
  }

  generateMonth(min = '', max = '') {
    const date = this.generateDate(min && `${min}-01`, max && `${max}-01`);
    return this.clamp(date.slice(0, 7), min, max);
  }

  generateWeek(min = '', max = '') {
    const date = this.generateDate(
      min && `${min.slice(0, 4)}-01-01`,
      max && `${max.slice(0, 4)}-12-31`
    );
    return this.clamp(`${date.slice(0, 4)}-W${this.pad(this.random(1, 52))}`, min, max);
  }

  generateTime(min = '', max = '') {
    return this.clamp(`${this.pad(this.random(0, 23))}:${this.pad(this.random(0, 59))}`, min, max);
  }

  /** A number that satisfies an input's min, max and step attributes, given as strings. */
  generateNumber({ min = '', max = '', step = '', base = '' } = {}) {
    const increment = Number(step) > 0 ? Number(step) : 1;
    const origin = Number(min || base || 0);
    const low = min ? Number(min) : Math.min(1, max ? Number(max) - 999 * increment : 1);
    const high = max ? Number(max) : low + 999 * increment;
    // The tolerance absorbs floating point error in steps such as 0.1.
    const first = Math.ceil((low - origin) / increment - 1e-9);
    const last = Math.max(first, Math.floor((high - origin) / increment + 1e-9));
    const decimals = Math.max(
      ...[increment, origin].map((number) => (String(number).split('.')[1] || '').length)
    );
    return (origin + this.random(first, last) * increment).toFixed(decimals);
  }

  generateColor() {
    return `#${this.random(0, 0xffffff).toString(16).padStart(6, '0')}`;
  }

  generateLoremText(wordCount = 50, minLength = 0) {
    let text = this.randomChoice(this.loremWords);
    for (let i = 1; i < wordCount || text.length + 1 < minLength; i++) {
      text += ` ${this.randomChoice(this.loremWords)}`;
    }
    return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
  }

  generateUrl() {
    return `https://www.${this.randomChoice(['example.com', 'example.org', 'example.net'])}`;
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = DataGenerator;
}
