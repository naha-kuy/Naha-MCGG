export class HeroPanel {
  constructor(state, onPlace, data) {
    this.state = state;
    this.onPlace = onPlace;
    this.HEROES = data.HEROES;
    this.ALL_SYNERGIES = data.ALL_SYNERGIES;
    this.SYNERGY_ICONS = data.SYNERGY_ICONS;
    this.heroFilter = '';
    this.synergyFilter = '';
    this.costFilter = '';
    this.filtersOpen = false;
    this.tooltipEl = null;
  }

  init() {
    this.createTooltip();
    this.createFilters();
    this.renderHeroes();
    this.bindEvents();
  }

  createTooltip() {
    this.tooltipEl = document.createElement('div');
    this.tooltipEl.className = 'hero-tooltip';
    document.body.appendChild(this.tooltipEl);
  }

  showTooltip(h, e) {
    const synHTML = h.synergies.map(s =>
      `<span class="tt-syn">${s}</span>`
    ).join('');
    this.tooltipEl.innerHTML = `
      <div class="tt-name cost-${h.cost}">${h.name}</div>
      <div class="tt-cost text-muted">Cost ${h.cost}</div>
      <div class="tt-syn-label">Synergies</div>
      <div class="tt-syns">${synHTML}</div>
    `;
    this.positionTooltip(e);
    requestAnimationFrame(() => this.tooltipEl.classList.add('visible'));
  }

  positionTooltip(e) {
    const x = e.clientX + 14;
    const y = e.clientY - 10;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const tw = this.tooltipEl.offsetWidth || 200;
    const th = this.tooltipEl.offsetHeight || 80;
    this.tooltipEl.style.left = (x + tw > w ? x - tw - 28 : x) + 'px';
    this.tooltipEl.style.top = (y + th > h ? h - th - 10 : y) + 'px';
  }

  hideTooltip() {
    this.tooltipEl.classList.remove('visible');
  }

  createFilters() {
    const sf = document.getElementById('synergyFilters');
    const all = document.createElement('div');
    all.className = 'filter-badge active';
    const allInner = document.createElement('div');
    allInner.className = 'all-label';
    allInner.textContent = 'ALL';
    all.appendChild(allInner);
    all.title = 'All';
    all.addEventListener('click', () => {
      document.querySelectorAll('.filter-badge').forEach(b => b.classList.remove('active'));
      all.classList.add('active');
      this.synergyFilter = '';
      this.renderHeroes();
    });
    sf.appendChild(all);

    [...this.ALL_SYNERGIES].sort().forEach(syn => {
      const b = document.createElement('div');
      b.className = 'filter-badge';
      b.innerHTML = `<img src="${this.SYNERGY_ICONS[syn]}" alt="${syn}" />`;
      b.title = syn;
      b.addEventListener('click', () => {
        document.querySelectorAll('.filter-badge').forEach(el => el.classList.remove('active'));
        b.classList.add('active');
        this.synergyFilter = syn;
        this.renderHeroes();
      });
      sf.appendChild(b);
    });

    const cf = document.getElementById('costFilter');
    const allCost = document.createElement('button');
    allCost.className = 'cost-btn active';
    allCost.textContent = 'All';
    allCost.onclick = () => {
      document.querySelectorAll('.cost-btn').forEach(b => b.classList.remove('active'));
      allCost.classList.add('active');
      this.costFilter = '';
      this.renderHeroes();
    };
    cf.appendChild(allCost);
    [1, 2, 3, 4, 5].forEach(c => {
      const b = document.createElement('button');
      b.className = 'cost-btn';
      b.textContent = c;
      b.dataset.cost = c;
      b.addEventListener('click', () => {
        document.querySelectorAll('.cost-btn').forEach(el => el.classList.remove('active'));
        b.classList.add('active');
        this.costFilter = c;
        this.renderHeroes();
      });
      cf.appendChild(b);
    });
  }

  renderHeroes() {
    const cont = document.getElementById('heroesContainer');
    cont.innerHTML = '';

    const filtered = this.HEROES.filter(h => {
      if (h.name === 'Hanabi') return false;
      const matchSearch = h.name.toLowerCase().includes(this.heroFilter.toLowerCase()) ||
        h.synergies.some(s => s.toLowerCase().includes(this.heroFilter.toLowerCase()));
      const matchSynergy = !this.synergyFilter || h.synergies.includes(this.synergyFilter);
      const matchCost = !this.costFilter || h.cost === parseInt(this.costFilter);
      return matchSearch && matchSynergy && matchCost;
    });

    const countBadge = document.getElementById('heroCount');
    if (countBadge) countBadge.textContent = `${filtered.length} hero${filtered.length !== 1 ? 'es' : ''}`;

    filtered.forEach(h => {
      const card = document.createElement('div');
      card.className = 'hero-card';
      card.draggable = true;
      card.dataset.heroId = h.id;
      card.innerHTML = `<img src="${h.image}" alt="${h.name}" /><span class="hero-label cost-${h.cost}">${h.name}</span>`;

      card.addEventListener('mouseenter', e => this.showTooltip(h, e));
      card.addEventListener('mousemove', e => this.positionTooltip(e));
      card.addEventListener('mouseleave', () => this.hideTooltip());

      card.addEventListener('dragstart', e => {
        e.dataTransfer.setData('text/plain', h.id);
        card.classList.add('dragging');
        document.dispatchEvent(new CustomEvent('dragstart-hero', { detail: { heroId: h.id, fromCell: null } }));
      });

      card.addEventListener('dragend', () => {
        setTimeout(() => {
          card.classList.remove('dragging');
          document.dispatchEvent(new CustomEvent('dragend-hero'));
        }, 100);
      });

      card.addEventListener('click', () => {
        if (!document.querySelector('.dragging')) {
          this.onPlace(h.id);
        }
      });

      cont.appendChild(card);
    });
  }

  bindEvents() {
    document.getElementById('searchInput').addEventListener('input', e => {
      this.heroFilter = e.target.value;
      this.renderHeroes();
    });

    document.getElementById('toggleFilters').addEventListener('click', () => {
      this.filtersOpen = !this.filtersOpen;
      document.getElementById('filtersDropdown').classList.toggle('open', this.filtersOpen);
      const i = document.getElementById('toggleFilters').querySelector('i');
      i.setAttribute('data-lucide', this.filtersOpen ? 'chevron-up' : 'chevron-down');
      lucide.createIcons();
    });
  }
}
