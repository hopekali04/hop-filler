// Import the DataGenerator class
const dataGenerator = new DataGenerator();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'GET_FORM_COUNT') {
    const formElements = document.querySelectorAll('input, textarea, select');
    sendResponse({ count: formElements.length });
  } else if (request.action === 'FILL_FORMS_FROM_POPUP') {
    fillForms(request.settings);
  } else if (request.action === 'CLEAR_FORMS_FROM_POPUP') {
    clearForms();
  }
});

function fillForms(settings) {
  const person = dataGenerator.generatePerson();
  const formElements = document.querySelectorAll('input, textarea, select');

  formElements.forEach(element => {
    switch (element.type) {
      case 'text':
      case 'textarea':
        if (element.name.toLowerCase().includes('email')) {
          element.value = person.email;
        } else if (element.name.toLowerCase().includes('first')) {
          element.value = person.firstName;
        } else if (element.name.toLowerCase().includes('last')) {
          element.value = person.lastName;
        } else if (element.name.toLowerCase().includes('company')) {
          element.value = person.company;
        } else if (element.name.toLowerCase().includes('address') || element.name.toLowerCase().includes('street')) {
          element.value = person.address.street;
        } else if (element.name.toLowerCase().includes('city')) {
          element.value = person.address.city;
        } else if (element.name.toLowerCase().includes('state')) {
          element.value = person.address.state;
        } else if (element.name.toLowerCase().includes('zip') || element.name.toLowerCase().includes('postal')) {
          element.value = person.address.zipCode;
        } else {
          element.value = dataGenerator.generateLoremText(5);
        }
        break;
      case 'email':
        element.value = person.email;
        break;
      case 'tel':
        element.value = dataGenerator.generatePhone(settings.phoneFormat);
        break;
      case 'password':
        if (settings.fillPasswords) {
          element.value = dataGenerator.generatePassword();
        }
        break;
      case 'date':
        element.value = dataGenerator.generateDate();
        break;
      case 'number':
        element.value = dataGenerator.generateNumber();
        break;
      case 'url':
        element.value = dataGenerator.generateUrl();
        break;
      case 'select-one':
        const randomIndex = Math.floor(Math.random() * (element.options.length - 1)) + 1; // Avoid the first option if it's a placeholder
        element.selectedIndex = randomIndex;
        break;
      case 'radio':
        // For radio buttons, we need to find all radio buttons with the same name and check one of them
        const radioButtons = document.querySelectorAll(`input[type="radio"][name="${element.name}"]`);
        if (radioButtons.length > 0) {
          const randomRadio = radioButtons[Math.floor(Math.random() * radioButtons.length)];
          randomRadio.checked = true;
        }
        break;
      case 'checkbox':
        element.checked = Math.random() > 0.5;
        break;
    }
  });
}

function clearForms() {
  const formElements = document.querySelectorAll('input, textarea, select');
  formElements.forEach(element => {
    switch (element.type) {
      case 'text':
      case 'textarea':
      case 'email':
      case 'tel':
      case 'password':
      case 'date':
      case 'number':
      case 'url':
        element.value = '';
        break;
      case 'select-one':
        element.selectedIndex = 0;
        break;
      case 'radio':
      case 'checkbox':
        element.checked = false;
        break;
    }
  });
}