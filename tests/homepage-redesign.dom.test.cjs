const fs=require('node:fs'); const vm=require('node:vm');const assert=require('node:assert/strict');
const script=fs.readFileSync('public/js/homepage-redesign.js','utf8');
function fixture({live=true,landing=true,missing=false}={}){
  const nodes=new Map(), watchers=[];
  class El {
    constructor(id='',text=''){this.id=id;this.textContent=text;this.attrs={};this.children=[];this.queries={};this._classes=new Set();this.classList={add:c=>this._classes.add(c),remove:c=>this._classes.delete(c),contains:c=>this._classes.has(c),toggle:(c,on)=>on?this._classes.add(c):this._classes.delete(c)};this.events={};this.hidden=false;if(id)nodes.set(id,this);}
    querySelector(sel){return this.queries[sel]||null;}
    querySelectorAll(sel){return this.queries[sel]||[];}
    setAttribute(key,val){this.attrs[key]=val;}
    closest(sel){return this.queries[sel]||null;}
    insertBefore(el,ref){this.children.push(el);}
    insertAdjacentElement(where,el){this.after=el;}
    addEventListener(k,cb){this.events[k]=cb;}
    set innerHTML(html){this.markup=html;if(html.includes('id="als-hero-price"')){new El('als-hero-price');new El('als-hero-price-unit');new El('als-hero-tokens');}}
    get innerHTML(){return this.markup||'';}
    matches(sel){return sel==='.landing-page'&&landing;}
  }
  const body=new El(),main=new El(),hero=new El(),heroInner=new El(),how=new El('how-it-works'),templates=new El('templates'),checkout=new El('paywallTitle'),price=new El('priceText','R600 per logbook'),tokenAllowance=new El('tokenAllowanceText','Each logbook includes 3 download tokens'),video=new El(),videoP=new El('', 'No spreadsheets. No manual tracking. Just results.'),nav=new El(),navCta=new El('', 'Start Generating Your Logbook'),heroCta=new El('', 'Start Generating Your Logbook'),practitioner=new El('openPractitionerModal'),menu=new El('hamburgerBtn'),reviews=new El('reviewsList'),reviewSection=new El('what-users-say'),footerRoot=new El('site-footer'),footer=new El(),bulk=new El(live?'logbook-packages':''),bulkH=new El('', 'Official & Compliant'),bulkP=new El('', 'old');
  if(missing)nodes.delete('priceText');
  main.queries['.hero']=hero;hero.queries['.hero-inner']=heroInner;main.queries['.video-section']=video;video.queries['p']=[videoP];
  main.queries['.logbook-packages']=null;bulk.queries['h3']=[bulkH];bulkH.parentElement=new El();bulkH.parentElement.queries.p=bulkP;
  navCta.queries['.site-nav']=nav;nav.queries['.als-nav-cta']=navCta;
  footerRoot.queries['.footer-content']=footer;
  const steps=Array.from({length:3},()=>{const e=new El();e.queries.h3=new El();e.queries.p=new El();return e});how.queries['.how-card']=steps;
  const doc={body,readyState:'complete',getElementById:id=>nodes.get(id)||null,querySelector:s=>s==='.landing-main'?main:s==='.site-nav'?nav:null,querySelectorAll:s=>s==='a[href="#generate-logbook-section"]'?[navCta,heroCta]:[],createElement:()=>new El()};
  const MutationObserver=class{constructor(cb){this.cb=cb;}observe(target){watchers.push({target,cb:this.cb});}};
  const context=vm.createContext({document:doc,MutationObserver});
  vm.runInContext(script,context);
  return {nodes,watchers,body,hero,heroInner,how,checkout,price,tokenAllowance,navCta,heroCta,bulk,bulkH,bulkP,videoP,steps,reviewSection,reviews,footer,menu,nav,practitioner,context,run:target=>watchers.filter(w=>w.target===target).forEach(w=>w.cb())};
}
for(const live of [true,false]){
 const f=fixture({live});
 assert(f.body.classList.contains('als-home'));
 assert(f.heroInner.innerHTML.includes('Your travel logbook.'));
 assert(f.heroInner.innerHTML.includes('href="#paywallTitle"'));
 assert(f.heroInner.innerHTML.includes('Illustrative preview'));
 assert.equal(f.nodes.get('als-hero-price').textContent,'R600');assert.equal(f.nodes.get('als-hero-tokens').textContent,' · 3 downloads included');f.tokenAllowance.textContent='Each logbook includes 5 download tokens';f.run(f.tokenAllowance);assert.equal(f.nodes.get('als-hero-tokens').textContent,' · 5 downloads included');
 const prior=f.price.textContent;
 for(const [price,expected] of [['R349 per logbook','R349'],['R499 per logbook','R499'],['R 1 249.50 per logbook','R1 249.50'],['Unavailable','View pricing']]){
  f.price.textContent=price;f.run(f.price);assert.equal(f.nodes.get('als-hero-price').textContent,expected);assert.equal(f.price.textContent,price);
 }
 assert(f.nodes.get('als-hero-price-unit').hidden);
 assert.equal(f.navCta.attrs.href,'#paywallTitle');assert.equal(f.heroCta.attrs.href,'#paywallTitle');assert(f.navCta.classList.contains('als-nav-cta'));
 assert(f.how.after.markup.includes(live?'#logbook-packages':'#openPractitionerModal'));
 assert.equal(f.steps[2].queries.h3.textContent,'Generate & review');
 if(live){assert.equal(f.bulkH.textContent,'Designed for review');assert.equal(f.bulk.id,'logbook-packages');}
 assert(f.reviewSection.classList.contains('als-no-reviews'));
 f.reviews.queries['.review-card']={};f.run(f.reviews);assert(!f.reviewSection.classList.contains('als-no-reviews'));
 assert.equal(f.footer.children[0].textContent,'A Surekeel Product');
 assert.equal(f.menu.attrs['aria-expanded'],'false');f.nav.classList.add('active');f.run(f.nav);assert.equal(f.menu.attrs['aria-expanded'],'true');f.nav.events.click({target:{closest:()=>true}});assert(!f.nav.classList.contains('active'));
 const markup=f.heroInner.markup;vm.runInContext(script,f.context);assert.equal(f.heroInner.markup,markup);
 console.log((live?'Live-markup model':'Repository-markup model')+': PASS — scope, dynamic price, links, reviews, footer, menu, idempotence');
}
assert(!fixture({landing:false}).body.classList.contains('als-home'));assert(!fixture({missing:true}).body.classList.contains('als-home'));
console.log('Scope guards: PASS — non-home and missing checkout controls untouched.');
