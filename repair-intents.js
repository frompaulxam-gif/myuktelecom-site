'use strict';

const faultSection = document.querySelector('[data-fault-enquiry]');
if (faultSection) {
  const select = faultSection.querySelector('#repair-fault');
  const whatsapp = faultSection.querySelector('[data-ui="whatsapp_fault"]');
  const call = faultSection.querySelector('[data-ui="call_fault"]');
  const defaultURL = whatsapp.href;

  function updateFaultEnquiry() {
    const fault = select.selectedOptions[0];
    const code = fault.value;
    const url = new URL(defaultURL);
    if (code) {
      const [greeting, source] = url.searchParams.get('text').split('\n\n');
      url.searchParams.set('text', greeting + '\n\nFault: ' + fault.label + '\n\n' + source);
    }
    whatsapp.href = url.href;
    whatsapp.dataset.repairFault = code;
    call.dataset.repairFault = code;
  }

  select.addEventListener('change', updateFaultEnquiry);
  faultSection.querySelector('.fault-control').hidden = false;
  function openLinkedFault() {
    const prefix = '#fault-';
    if (!location.hash.startsWith(prefix)) return;
    const requested = location.hash.slice(prefix.length);
    if (!Array.from(select.options).some(option => option.value === requested)) return;
    select.value = requested;
    updateFaultEnquiry();
    faultSection.scrollIntoView();
  }

  updateFaultEnquiry();
  openLinkedFault();
  window.addEventListener('hashchange', openLinkedFault);
}
