document.getElementById('year').textContent = new Date().getFullYear();

let products = [];
async function loadProducts(){
  const res = await fetch('data/products.json', {cache:'no-store'});
  products = await res.json();
  setupFilters();
  render();
}
function setupFilters(){
  const tagSelect = document.getElementById('tagSelect');
  const uniqueTags = Array.from(new Set(products.flatMap(p => p.tags)));
  uniqueTags.forEach(t => { const opt = document.createElement('option'); opt.value = t; opt.textContent = t; tagSelect.appendChild(opt); });
  document.getElementById('q').addEventListener('input', render);
  tagSelect.addEventListener('change', render);
  document.getElementById('sortSelect').addEventListener('change', render);
}
function fmtYen(n){ return n.toLocaleString('ja-JP'); }

function renderCard(p){
  const daysLabel = typeof p.days === 'number' ? `${p.days}日間` : p.days;
  const fit = p.imageFit === 'contain' ? 'fit-contain' : '';
  const ratioStyle = p.ratio ? `style="aspect-ratio:${p.ratio}"` : '';
  return `
  <article class="card">
    <div class="card__media ${fit}" ${ratioStyle}>
      <img src="${p.image}" alt="${p.title_ja}" loading="lazy" decoding="async"
      onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 1200 900%22><rect width=%221200%22 height=%22900%22 fill=%27%23F3FAFF%27/><text x=%22600%22 y=%22460%22 text-anchor=%27middle%27 font-size=%27120%27 fill=%27%2389A%27 font-family=%27Noto Sans JP, Arial%27>NO IMAGE</text></svg>'; this.parentElement.classList.add('fit-contain');">
    </div>
    <div class="card__body">
      <div class="badges">${p.tags.map(t=>`<span class='badge'>${t}</span>`).join('')}</div>
      <h3 class="title-en">${p.title_en}</h3>
      <div class="title-ja">${p.title_ja}</div>
      <p class="desc">${p.desc}</p>
    </div>
    <div class="card__foot">
      <div class="l"><span class="pill">${daysLabel}</span> <span class="price">¥${fmtYen(p.priceFrom)}〜</span></div>
    </div>
  </article>`;
}
function render(){
  const q = document.getElementById('q').value.trim().toLowerCase();
  const tag = document.getElementById('tagSelect').value;
  const sort = document.getElementById('sortSelect').value;
  let list = products.slice();
  if (q){ list = list.filter(p => (p.title_ja+p.title_en+p.desc+p.tags.join('|')).toLowerCase().includes(q)); }
  if (tag){ list = list.filter(p => p.tags.includes(tag)); }
  switch (sort){
    case 'manual': /* keep original order */ break;
    case 'priceAsc': list.sort((a,b)=>a.priceFrom-b.priceFrom); break;
    case 'priceDesc': list.sort((a,b)=>b.priceFrom-a.priceFrom); break;
    case 'nameAsc': list.sort((a,b)=>a.title_ja.localeCompare(b.title_ja,'ja')); break;
    default: list.sort((a,b)=>b.popular-a.popular);
  }
  document.getElementById('productsGrid').innerHTML = list.map(renderCard).join('');
}
loadProducts();

// ===== Simple Image Modal (all devices) =====
(() => {
  // すでに作成済なら二重作成しない
  if (document.getElementById('imgModal')) return;

  // モーダル要素を動的に生成
  const modal = document.createElement('div');
  modal.id = 'imgModal';
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-hidden', 'true');
  modal.setAttribute('aria-label', '画像プレビュー');

  modal.innerHTML = `
    <div class="modal__inner" tabindex="-1">
      <button class="modal__close" aria-label="閉じる">×</button>
      <img class="modal__img" id="modalImg" alt="">
    </div>
  `;
  document.body.appendChild(modal);

  const inner = modal.querySelector('.modal__inner');
  const modalImg = modal.querySelector('#modalImg');
  const btnClose = modal.querySelector('.modal__close');

  function openModal(src, alt){
    modalImg.src = src;
    modalImg.alt = alt || '';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    // 背景スクロール固定
    document.documentElement.style.overflow = 'hidden';
    // フォーカスを閉じるボタンへ
    btnClose.focus({ preventScroll: true });
  }

  function closeModal(){
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    modalImg.src = '';
    document.documentElement.style.overflow = '';
  }

  // 背景クリック（モーダル外クリック）で閉じる
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  // ×ボタン
  btnClose.addEventListener('click', closeModal);
  // Escキー
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });
  // 画像タップ/クリックで開く（イベント委譲）
  document.addEventListener('click', (e) => {
    const img = e.target.closest('.card__media img');
    if (!img) return;
    const src = img.currentSrc || img.src;
    openModal(src, img.alt);
  }, { passive: true });

  // 画像長押しでコンテキストが邪魔な場合は必要に応じて解除（任意）
  // modalImg.addEventListener('contextmenu', e => e.preventDefault());
})();
