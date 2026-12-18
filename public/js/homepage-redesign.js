/* Presentation-only enhancement for the public Auto Logbook SA homepage.
 * Never writes prices, contacts a backend, or alters checkout/generator handlers.
 * Leaves the existing page untouched if the expected homepage anchors are absent.
 */
(function () {
  'use strict';
  function init() {
    if (!document.body.matches('.landing-page') || document.body.classList.contains('als-home')) return;
    var main = document.querySelector('.landing-main');
    var hero = main && main.querySelector('.hero');
    var heroInner = hero && hero.querySelector('.hero-inner');
    var how = document.getElementById('how-it-works');
    var templates = document.getElementById('templates');
    var checkout = document.getElementById('paywallTitle');
    var price = document.getElementById('priceText');
    var tokenAllowance = document.getElementById('tokenAllowanceText');
    if (!main || !hero || !heroInner || !how || !templates || !checkout || !price) return;

    var video = main.querySelector('.video-section');
    if (video && !video.id) video.id = 'als-demo';
    var bulk = document.getElementById('logbook-packages') || main.querySelector('.logbook-packages');
    var practitioner = document.getElementById('openPractitionerModal');
    if (bulk && !bulk.id) bulk.id = 'als-bulk-packages';
    var practiceTarget = bulk ? '#' + bulk.id : practitioner ? '#' + practitioner.id : '';
    var demoTarget = video ? '#' + video.id : '#templates';

    document.body.classList.add('als-home');
    hero.classList.add('als-hero');

    // Update only the hero; all existing generator, payment and template controls stay intact.
    heroInner.innerHTML = [
      '<div class="hero-content">',
      '<h1>Your travel logbook.<br>Without the paperwork.</h1>',
      '<p class="als-lede">Upload your completed visit list and generate an editable Excel travel logbook, ready for your review.</p>',
      '<p class="als-price" aria-live="polite"><span class="als-price-value" id="als-hero-price">View pricing</span><span class="als-price-unit" id="als-hero-price-unit" hidden>per logbook</span></p>',
      '<p class="als-price-note">Once-off payment<span id="als-hero-tokens"></span></p>',
      '<div class="als-actions"><a class="als-action als-action-primary" href="#paywallTitle">Create my logbook</a>',
      '<a class="als-action" href="' + demoTarget + '">' + (video ? 'Watch demo' : 'Templates &amp; example') + '</a></div>',
      '</div>',
      '<figure class="als-preview" aria-label="Illustrative example of an exported travel logbook">',
      '<div class="als-preview-title"><span class="als-file-icon" aria-hidden="true">X</span><h2>Example travel logbook</h2><span class="als-preview-label">Illustrative preview</span></div>',
      '<div class="als-table-wrap" tabindex="0" role="region" aria-label="Example trips; scroll horizontally if needed"><table class="als-table"><thead><tr><th scope="col">Date</th><th scope="col">From</th><th scope="col">To</th><th scope="col">Purpose</th><th scope="col">km</th></tr></thead>',
      '<tbody><tr><td>08 Jan</td><td>Office</td><td>Client A</td><td>Meeting</td><td>26.4</td></tr><tr><td>10 Jan</td><td>Client A</td><td>Client B</td><td>Site visit</td><td>8.7</td></tr><tr><td>15 Jan</td><td>Office</td><td>Client C</td><td>Consultation</td><td>34.1</td></tr></tbody></table></div>',
      '<p class="als-summary-title">Odometer summary</p><dl class="als-summary"><div><dt>Opening (km)</dt><dd>42,318</dd></div><div><dt>Closing (km)</dt><dd>42,987</dd></div><div><dt>Total travel (km)</dt><dd>669</dd></div></dl>',
      '<a class="als-preview-link" href="#templates">See example logbook and templates</a></figure>'
    ].join('');

    // Read (never write) the existing checkout display. No separately hardcoded price.
    var heroPrice = document.getElementById('als-hero-price');
    var heroUnit = document.getElementById('als-hero-price-unit');
    function mirrorPrice() {
      var shown = (price.textContent || '').trim().match(/R\s*[0-9]+(?:[\s.,][0-9]+)*/i);
      heroPrice.textContent = shown ? shown[0].replace(/^R\s*/i, 'R') : 'View pricing';
      heroUnit.hidden = !shown;
    }
    mirrorPrice();
    new MutationObserver(mirrorPrice).observe(price, {childList:true, characterData:true, subtree:true});
    var heroTokens = document.getElementById('als-hero-tokens');
    if (tokenAllowance && heroTokens) {
      function mirrorTokens() {
        var shown = (tokenAllowance.textContent || '').match(/([0-9]+)\s*(?:download\s+)?tokens?/i);
        heroTokens.textContent = shown ? ' · ' + shown[1] + ' downloads included' : '';
      }
      mirrorTokens();
      new MutationObserver(mirrorTokens).observe(tokenAllowance, {childList:true, characterData:true, subtree:true});
    }

    var benefits = document.createElement('div');
    benefits.className = 'als-benefit-strip';
    benefits.innerHTML = '<ul class="als-benefit-list"><li><span class="als-check" aria-hidden="true">✓</span> Editable Excel format</li><li><span class="als-check" aria-hidden="true">✓</span> Review before submission</li><li><span class="als-check" aria-hidden="true">✓</span> No subscription</li></ul>';
    hero.insertAdjacentElement('afterend', benefits);
    benefits.insertAdjacentElement('afterend', how);

    // Existing paid package / practitioner flows remain exactly where they are.
    if (practiceTarget) {
      var practice = document.createElement('section');
      practice.id = 'als-practitioners';
      practice.className = 'als-practitioners';
      practice.innerHTML = '<div class="als-practitioners-inner"><div><h2>Managing logbooks for multiple clients?</h2><p>Tax practitioners and bulk buyers</p></div><a class="als-action" href="' + practiceTarget + '">' + (bulk ? 'View bulk packages' : 'Practitioner pricing') + '</a></div>';
      how.insertAdjacentElement('afterend', practice);
    }

    // Normal individual purchase CTAs bypass bulk packages. Existing checkout is unchanged.
    document.querySelectorAll('a[href="#generate-logbook-section"]').forEach(function (link) {
      link.setAttribute('href', '#paywallTitle');
      if (/start generating your logbook/i.test(link.textContent)) link.textContent = 'Create my logbook';
      if (link.closest('.site-nav')) link.classList.add('als-nav-cta');
    });
    var nav = document.querySelector('.site-nav');
    if (practiceTarget && nav && !nav.querySelector('a[href="#als-practitioners"]')) {
      var navPractice = document.createElement('a');
      navPractice.href = '#als-practitioners';
      navPractice.textContent = 'For practitioners';
      var cta = nav.querySelector('.als-nav-cta');
      nav.insertBefore(navPractice, cta || null);
    }
    var menu = document.getElementById('hamburgerBtn');
    if (menu && nav) {
      function updateMenuExpanded() {menu.setAttribute('aria-expanded', String(nav.classList.contains('active')));}
      updateMenuExpanded();
      new MutationObserver(updateMenuExpanded).observe(nav, {attributes:true, attributeFilter:['class']});
      nav.addEventListener('click', function (event) {
        if (event.target.closest('a') && nav.classList.contains('active')) nav.classList.remove('active');
      });
    }

    // Copy corrections, not tax calculations or compliance logic.
    var steps = how.querySelectorAll('.how-card');
    if (steps.length === 3) {
      var stepCopy = [
        ['Download a template','Choose the Excel template that suits your work.'],
        ['Upload your visit list','Complete and upload your Excel visit list.'],
        ['Generate & review','Review and download your logbook in Excel.']
      ];
      steps.forEach(function (step, index) {
        var h = step.querySelector('h3'), p = step.querySelector('p');
        if (h) h.textContent = stepCopy[index][0];
        if (p) p.textContent = stepCopy[index][1];
      });
    }
    if (video) video.querySelectorAll('p').forEach(function(p) {
      if (/no spreadsheets/i.test(p.textContent)) p.textContent = 'See how to prepare your visit list and review your logbook.';
    });
    if (bulk) bulk.querySelectorAll('h3').forEach(function(h) {
      if (h.textContent.trim() === 'Official & Compliant') {
        h.textContent = 'Designed for review';
        var p = h.parentElement.querySelector('p');
        if (p) p.textContent = 'Structured travel logbooks for review before submission.';
      }
    });

    // Keep the review form accessible, but hide empty testimonial messaging.
    var reviewList = document.getElementById('reviewsList');
    var reviewSection = document.getElementById('what-users-say');
    if (reviewList && reviewSection) {
      function syncReviews() {reviewSection.classList.toggle('als-no-reviews', !reviewList.querySelector('.review-card'));}
      syncReviews();
      new MutationObserver(syncReviews).observe(reviewList,{childList:true,subtree:true});
    }

    // Footer is loaded asynchronously; append without replacing existing legal links.
    var footerRoot = document.getElementById('site-footer');
    if (footerRoot) {
      function syncFooter() {
        var footer = footerRoot.querySelector('.footer-content');
        if (!footer || footer.querySelector('.als-credit')) return;
        var credit = document.createElement('p');
        credit.className = 'als-credit';
        credit.textContent = 'A Surekeel Product';
        footer.insertBefore(credit, footer.firstChild);
      }
      syncFooter();
      new MutationObserver(syncFooter).observe(footerRoot,{childList:true,subtree:true});
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
