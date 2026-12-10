const websiteSource = 'Via the UK Telecom website';

function prepareEnquiryLinks(container) {
  for (const link of container.querySelectorAll('a[href^="https://wa.me/447727209985"]')) {
    const url = new URL(link.href);
    const text = url.searchParams.get('text');
    if (text && !text.includes(websiteSource)) {
      url.searchParams.set('text', text + '\n\n' + websiteSource);
      link.href = url.href;
    }
  }
}

prepareEnquiryLinks(document);
document.addEventListener('uktelecom:enquiry-rendered', event => {
  prepareEnquiryLinks(event.target);
});
