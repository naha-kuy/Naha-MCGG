import { showToast } from '../utils/toast.js';

export class PopupModal {
  constructor(state, onUpdate, data) {
    this.state = state;
    this.onUpdate = onUpdate;
    this.HEROES = data.HEROES;
    this.popupSlotIndex = null;
  }

  init() {
    document.getElementById('popupClose').addEventListener('click', () => this.close());
    document.getElementById('removeHeroBtn').addEventListener('click', () => this.removeHero());
    document.addEventListener('open-popup', e => this.open(e.detail.index));
  }

  open(idx) {
    const slot = this.state.selectedHeroes[idx];
    if (!slot) return;
    const h = this.HEROES.find(x => x.id === slot.id);
    if (h.name === 'Hanabi') return;
    this.popupSlotIndex = idx;
    const extra = this.state.heroExtras[slot.instanceId];

    document.getElementById('popupTitle').innerHTML = `<span class="cost-${h.cost}">${h.name}</span>`;

    const sb = document.getElementById('starBox');
    sb.innerHTML = '';
    for (let i = 1; i <= 3; i++) {
      const btn = document.createElement('button');
      btn.className = `star-btn ${i === extra.stars ? 'active' : ''}`;
      btn.textContent = '★';
      btn.addEventListener('click', () => {
        extra.stars = i;
        this.onUpdate();
        this.close();
        showToast(`${h.name} upgraded to ⭐${i}`, 'success');
      });
      sb.appendChild(btn);
    }

    const sel = document.getElementById('blessSelect');
    sel.innerHTML = '<option value="">None</option>';
    h.synergies.forEach(s => {
      const opt = document.createElement('option');
      opt.value = s;
      opt.textContent = s;
      if (extra.blessing === s) opt.selected = true;
      sel.appendChild(opt);
    });
    sel.onchange = () => {
      if (this.state.blessingOwner && this.state.blessingOwner !== slot.instanceId) {
        const prevExtra = this.state.heroExtras[this.state.blessingOwner];
        if (prevExtra) prevExtra.blessing = null;
      }
      extra.blessing = sel.value || null;
      this.state.blessingOwner = extra.blessing ? slot.instanceId : null;
      this.onUpdate();
      showToast(extra.blessing ? `${h.name} blessed with ${extra.blessing}` : `${h.name} blessing removed`, 'info');
    };

    document.getElementById('heroPopup').classList.add('open');
  }

  close() {
    document.getElementById('heroPopup').classList.remove('open');
    this.popupSlotIndex = null;
  }

  removeHero() {
    if (this.popupSlotIndex === null) return;
    const slot = this.state.selectedHeroes[this.popupSlotIndex];
    const h = slot ? this.HEROES.find(x => x.id === slot.id) : null;
    this.state.removeHero(this.popupSlotIndex);
    this.close();
    this.onUpdate();
    if (h) showToast(`${h.name} removed from board`, 'warning');
  }
}
