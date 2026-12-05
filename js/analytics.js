/**
 * CASPRO LLC - Google Analytics 4 (CSP-Compliant External Loader)
 * Replace 'G-XXXXXXX' below with your actual GA4 Measurement ID.
 */
(function () {
  var GA_MEASUREMENT_ID = 'G-XXXXXXX';

  if (!GA_MEASUREMENT_ID || GA_MEASUREMENT_ID.indexOf('XXXX') !== -1) {
    return;
  }

  var gtagScript = document.createElement('script');
  gtagScript.async = true;
  gtagScript.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
  document.head.appendChild(gtagScript);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA_MEASUREMENT_ID);
})();
