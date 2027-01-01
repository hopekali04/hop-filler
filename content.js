/**
 * Finds, fills and clears form fields. Injected on demand by shared/actions.js,
 * possibly several times into the same page, so it must not declare globals
 * other than HopFiller.
 */
(() => {
  const TEXT_TYPES = new Set(['text', 'textarea', 'email', 'tel', 'url', 'password']);
  const VALUE_TYPES = new Set([
    ...TEXT_TYPES, 'number', 'range', 'color', 'date', 'datetime-local', 'month', 'week', 'time'
  ]);
  const CHOICE_TYPES = new Set(['select-one', 'select-multiple', 'radio', 'checkbox']);
  const SPECIAL_KINDS = new Set(['cardNumber', 'cardCvc', 'cardExpiry', 'url']);

  // First match wins, so specific rules come before general ones.
  const KIND_RULES = [
    ['lorem', /\b(description|message|comments?|notes?|subject|bio)\b/],
    ['cardExpiry', /\b(cc exp|expiry|expiration|exp date)\b/],
    ['cardCvc', /\b(cvc|cvv|csc|security code)\b/],
    ['fullName', /\b(cc name|card ?holder|name on card|card name)\b/],
    ['cardNumber', /\b(cc number|cc num|credit ?card|card ?(number|num|no))\b/],
    ['email', /\be ?mail\b/],
    ['phone', /\b(phone|telephone|mobile|cell|tel|fax)\b/],
    ['username', /\b(user ?name|user ?id|login)\b/],
    ['firstName', /\b(first ?name|given ?name|fname|forename)\b|\bfirst$/],
    ['lastName', /\b(last ?name|family ?name|lname|surname)\b|\blast$/],
    ['company', /\b(company|organi[sz]ation|employer|business ?name)\b/],
    ['jobTitle', /\b(job ?title|occupation|job role)\b/],
    ['birthDate', /\b(date of birth|birth ?da(te|y)|bday|dob)\b/],
    ['zipCode', /\b(zip|zip ?code|post ?code|postal( ?code)?)\b/],
    ['city', /\b(city|town|address level2)\b/],
    ['state', /\b(state|province|address level1)\b/],
    ['country', /\bcountry( name)?\b/],
    ['addressLine2', /\b(address ?(line ?)?2|apt|apartment|suite)\b/],
    ['street', /\b(street|address|addr|address ?(line ?)?1)\b/],
    ['url', /\b(url|website|web ?site|homepage)\b/],
    ['age', /\bage\b/],
    ['fullName', /\b(full ?name|your name)\b/]
  ];

  /** "billingAddress[zip_code]" -> "billing address zip code" */
  function normalize(text) {
    return (text || '')
      .replace(/([a-z\d])([A-Z])/g, '$1 $2')
      .replace(/[^a-zA-Z\d]+/g, ' ')
      .trim()
      .toLowerCase();
  }

  /** Works out what a field asks for, given its descriptions from most to least reliable. */
  function classify(descriptions) {
    const texts = descriptions.map(normalize).filter(Boolean);
    for (const text of texts) {
      const rule = KIND_RULES.find(([, pattern]) => pattern.test(text));
      if (rule) return rule[0];
    }
    return texts.includes('name') ? 'fullName' : null;
  }

  function labelText(element) {
    return [...(element.labels || [])].map((label) => {
      const copy = label.cloneNode(true);
      copy.querySelectorAll('select, textarea').forEach((field) => field.remove());
      return copy.textContent;
    }).join(' ');
  }

  function detectKind(element) {
    return classify([
      element.autocomplete,
      element.name,
      element.id,
      element.getAttribute('aria-label'),
      labelText(element),
      element.placeholder
    ]);
  }

  function isVisible(element) {
    return element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible';
  }

  function isFillable(element) {
    const isChoice = CHOICE_TYPES.has(element.type);
    if (!isChoice && !VALUE_TYPES.has(element.type)) return false;
    if (element.matches(':disabled') || element.readOnly) return false;
    // Styled checkboxes, radios and selects often hide the native control behind a label.
    return isVisible(element) || (isChoice && [...(element.labels || [])].some(isVisible));
  }

  /** Fillable controls, including those inside open shadow roots. */
  function findControls(root = document) {
    const controls = [];
    for (const element of root.querySelectorAll('*')) {
      if (element.matches('input, textarea, select') && isFillable(element)) controls.push(element);
      if (element.shadowRoot) controls.push(...findControls(element.shadowRoot));
    }
    return controls;
  }

  /** Groups controls into fields: a set of radio buttons is one field. */
  function findFields() {
    const fields = [];
    const radioGroups = new Map();
    for (const element of findControls()) {
      if (element.type !== 'radio' || !element.name) {
        fields.push([element]);
        continue;
      }
      const owner = element.form || element.getRootNode();
      if (!radioGroups.has(owner)) radioGroups.set(owner, new Map());
      const groups = radioGroups.get(owner);
      if (!groups.has(element.name)) {
        groups.set(element.name, []);
        fields.push(groups.get(element.name));
      }
      groups.get(element.name).push(element);
    }
    return fields;
  }

  /** Tells the page about a change the way a user's edit would. */
  function notify(element) {
    element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new FocusEvent('blur', { composed: true }));
    element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
  }

  function setValue(element, value) {
    element.value = value;
    notify(element);
  }

  function setChecked(element, checked) {
    // React only reacts to clicks on checkboxes and radio buttons.
    if (element.checked !== checked) element.click();
  }

  function matchesPattern(element, value) {
    if (!element.pattern) return true;
    try {
      return new RegExp(`^(?:${element.pattern})$`, 'v').test(value);
    } catch {
      return true; // Browsers ignore invalid patterns too.
    }
  }

  /** Picks the first candidate the field accepts, or truncates the preferred one. */
  function fit(element, candidates) {
    const limit = element.maxLength > 0 ? element.maxLength : Infinity;
    const accepted = candidates.find(
      (value) => value.length <= limit && matchesPattern(element, value)
    );
    return accepted ?? candidates[0].slice(0, limit);
  }

  function textCandidates(element, kind, generator, person, settings) {
    const { address } = person;
    switch (kind) {
      case 'email': return [person.email];
      case 'phone': return generator.phoneFormats(person.phone, settings.phoneFormat);
      case 'username': return [person.username];
      case 'firstName': return [person.firstName];
      case 'lastName': return [person.lastName];
      case 'fullName': return [`${person.firstName} ${person.lastName}`];
      case 'company': return [person.company];
      case 'jobTitle': return [person.jobTitle];
      case 'birthDate': return [person.birthDate];
      case 'age': return [person.age];
      case 'street': return [address.street];
      case 'addressLine2': return [address.line2];
      case 'city': return [address.city];
      case 'state': return [address.state, address.stateCode];
      case 'zipCode': return [address.zipCode];
      case 'country': return [address.country, address.countryCode];
      case 'url': return [generator.generateUrl()];
      case 'cardNumber': return generator.cardNumberFormats();
      case 'cardCvc': return [person.cardCvc, `${person.cardCvc}0`];
      case 'cardExpiry': return generator.cardExpiryFormats(person.cardExpiry);
      case 'password': return [person.password];
      default: return [generator.generateLoremText(5, element.minLength)];
    }
  }

  const NUMERIC_KINDS = new Set(['age', 'phone', 'zipCode', 'cardNumber', 'cardCvc']);

  function valueFor(element, kind, generator, person, settings) {
    const { type, min, max } = element;
    switch (type) {
      case 'number':
        if (NUMERIC_KINDS.has(kind)) {
          return textCandidates(element, kind, generator, person, settings)
            .map((value) => value.replace(/\D/g, ''))[0];
        }
        return generator.generateNumber({
          min, max, step: element.step, base: element.defaultValue
        });
      case 'range':
        return generator.generateNumber({
          min: min || '0', max: max || '100', step: element.step
        });
      case 'color': return generator.generateColor();
      case 'date':
        return kind === 'birthDate' && !min && !max ? person.birthDate : generator.generateDate(min, max);
      case 'datetime-local': return generator.generateDateTime(min, max);
      case 'month': return generator.generateMonth(min, max);
      case 'week': return generator.generateWeek(min, max);
      case 'time': return generator.generateTime(min, max);
      default:
        return fit(element, textCandidates(element, kind, generator, person, settings));
    }
  }

  /** The kind implied by the input type, falling back to what the field is called. */
  function resolveKind(element) {
    if (['email', 'url', 'password'].includes(element.type)) return element.type;
    return detectKind(element) || (element.type === 'tel' ? 'phone' : null);
  }

  function fillSelect(element, kind, generator, person) {
    const options = [...element.options].filter((option) =>
      option.value !== '' && !option.disabled && !option.parentElement.disabled);
    if (!options.length) return false;

    const wanted = {
      state: [person.address.state, person.address.stateCode],
      country: [person.address.country, person.address.countryCode, 'USA']
    }[kind] || [];
    const match = options.find((option) =>
      wanted.some((value) => [option.value, option.text.trim()].includes(value)));

    const choice = match || generator.randomChoice(options);
    if (element.multiple) {
      for (const option of element.options) option.selected = option === choice;
    } else {
      element.selectedIndex = choice.index;
    }
    notify(element);
    return true;
  }

  function fillField(controls, generator, person, settings) {
    const [element] = controls;
    if (element.type === 'radio') {
      setChecked(generator.randomChoice(controls), true);
      return true;
    }
    if (element.type === 'checkbox') {
      setChecked(element, element.required || generator.randomBoolean());
      return true;
    }

    const kind = resolveKind(element);
    if (kind === 'password' && !settings.fillPasswords) return false;
    if (SPECIAL_KINDS.has(kind) && !settings.includeSpecialFields) return false;
    if (element.matches('select')) return fillSelect(element, kind, generator, person);

    setValue(element, valueFor(element, kind, generator, person, settings));
    return true;
  }

  function clearField(controls) {
    for (const element of controls) {
      if (element.type === 'checkbox') {
        setChecked(element, false);
      } else if (element.type === 'radio') {
        // A click can select a radio button but never deselect it.
        if (!element.checked) continue;
        element.checked = false;
        notify(element);
      } else if (element.matches('select')) {
        element.selectedIndex = element.multiple ? -1 : 0;
        notify(element);
      } else {
        setValue(element, '');
      }
    }
  }

  globalThis.HopFiller = {
    classify,

    count: () => findFields().length,

    fill(settings) {
      const generator = new DataGenerator(settings.seed);
      const person = generator.generatePerson();
      return findFields()
        .filter((controls) => fillField(controls, generator, person, settings))
        .length;
    },

    clear() {
      const fields = findFields();
      fields.forEach(clearField);
      return fields.length;
    }
  };
})();
