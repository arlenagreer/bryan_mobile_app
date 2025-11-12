const screens = [...document.querySelectorAll('.screen')];
const crumb = document.getElementById('crumb');
function show(name){
  screens.forEach(s=>s.classList.toggle('visible', s.dataset.screen===name));
  if(crumb) crumb.textContent = name;
  window.scrollTo(0,0);
}
document.body.addEventListener('click', e=>{
  const go = e.target.closest('[data-go]');
  if(go){ show(go.dataset.go); return; }
  const nxt = e.target.closest('[data-next]');
  if(nxt){
    const parent = e.target.closest('.screen');
    const nextKey = nxt.dataset.next;
    if(parent && nextKey){
      // hide current visible card; show next data-step card
      parent.querySelectorAll('[data-step]').forEach(c=>c.classList.add('hidden'));
      const nextCard = parent.querySelector(`[data-step="${nextKey}"]`);
      if(nextCard) nextCard.classList.remove('hidden');
      return;
    }
  }
  const prev = e.target.closest('[data-prev]');
  if(prev){
    const parent = e.target.closest('.screen');
    const cards = [...parent.querySelectorAll('[data-step]')];
    const idx = cards.findIndex(c=>!c.classList.contains('hidden'));
    if(idx>0){
      cards[idx].classList.add('hidden');
      cards[idx-1].classList.remove('hidden');
    }
  }
  if(e.target.matches('[data-next="Describe"]')){
    const screen = e.target.closest('.screen');
    screen.querySelector('[data-step="Describe"]').classList.remove('hidden');
  }
});
// Default to Splash
show('Splash');
