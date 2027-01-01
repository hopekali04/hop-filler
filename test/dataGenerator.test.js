const test = require('node:test');
const assert = require('node:assert/strict');
const DataGenerator = require('../utils/dataGenerator.js');

const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);

test('the same seed repeats the same person', () => {
  assert.deepEqual(new DataGenerator(7).generatePerson(), new DataGenerator(7).generatePerson());
  assert.notDeepEqual(new DataGenerator(7).generatePerson(), new DataGenerator(8).generatePerson());
});

test('contact details are reserved for fictional use', () => {
  for (const seed of SEEDS) {
    const generator = new DataGenerator(seed);
    const person = generator.generatePerson();
    assert.match(person.phone, /^[2-9]\d{2}55501\d{2}$/);
    assert.match(person.email, /@example\.com$/);
    assert.match(generator.generateUrl(), /^https:\/\/www\.example\.(com|org|net)$/);
  }
});

test('passwords contain every character class within eight characters', () => {
  for (const seed of SEEDS) {
    const start = new DataGenerator(seed).generatePassword().slice(0, 8);
    for (const pattern of [/[A-Z]/, /[a-z]/, /\d/, /[!@#$%^&*]/]) assert.match(start, pattern);
  }
});

test('card numbers pass the Luhn check', () => {
  for (const number of new DataGenerator(1).cardNumberFormats()) {
    const sum = [...number.replace(/ /g, '')].reverse().reduce((total, digit, index) => {
      const value = Number(digit) * (index % 2 ? 2 : 1);
      return total + (value > 9 ? value - 9 : value);
    }, 0);
    assert.equal(sum % 10, 0);
  }
});

test('numbers respect min, max and step', () => {
  for (const seed of SEEDS) {
    const generator = new DataGenerator(seed);
    const seats = Number(generator.generateNumber({ min: '5', max: '10' }));
    assert.ok(seats >= 5 && seats <= 10);
    assert.match(generator.generateNumber({ min: '0', max: '1', step: '0.1' }), /^(0\.\d|1\.0)$/);
    assert.ok(Number(generator.generateNumber({ max: '-5' })) <= -5);
    assert.equal(Number(generator.generateNumber({ step: '5' })) % 5, 0);
  }
});

test('dates and times respect min and max', () => {
  const ranges = {
    generateDate: ['2030-01-01', '2030-01-05'],
    generateDateTime: ['2030-01-01T10:00', '2030-01-01T10:30'],
    generateMonth: ['2030-02', '2030-04'],
    generateWeek: ['2030-W10', '2030-W12'],
    generateTime: ['09:00', '17:00']
  };
  for (const seed of SEEDS) {
    for (const [method, [min, max]] of Object.entries(ranges)) {
      const generator = new DataGenerator(seed);
      const value = generator[method](min, max);
      assert.ok(value >= min && value <= max, `${method} returned ${value}`);
      assert.ok(generator[method](min) >= min);
      assert.ok(generator[method]('', max) <= max);
    }
  }
});
