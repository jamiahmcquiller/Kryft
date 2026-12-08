(() => {
  'use strict';
  const form = document.getElementById('salesform');
  if (!form) return;
  const download = form.querySelector('[type="submit"]');
  const status = document.getElementById('salesstatus');
  const emailLink = document.getElementById('sales-email');
  const inquiryText = () => Array.from(new FormData(form), ([key,value]) => key + ': ' + value).join('\n');
  function configureEmail() {
    const recipient = form.dataset.businessInbox || '';
    if (!/^[\w.!$%&'*+/=?^`{|}~-]+@[\w.-]+\.[a-z]{2,}$/i.test(recipient)) return;
    emailLink.hidden = false;
    // Open a user-controlled draft. No app or network delivery is implied.
    emailLink.href = 'mailto:' + recipient;
    emailLink.addEventListener('click', event => {
      if (!form.reportValidity()) { event.preventDefault(); return; }
      const subject = 'Kryft inquiry';
      emailLink.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(inquiryText());
      status.textContent = 'Review and send the draft in your email app. The website has not sent it.';
    });
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const url = URL.createObjectURL(new Blob([inquiryText()], {type:'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kryft-inquiry.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Inquiry saved to a local file. It has not been sent.';
  });
  download.disabled = false;
  configureEmail();
})();
