export class SynergyPanel {
  constructor(calc, data) {
    this.calc = calc;
    this.SYNERGIES = data.SYNERGIES;
    this.SYNERGY_ICONS = data.SYNERGY_ICONS;
  }

  render() {
    const cont = document.getElementById('synergiesContainer');
    cont.innerHTML = '';

    if (!this.calc.state.selectedHeroes.some(x => x)) {
      cont.innerHTML = `
        <div class="text-center py-8">
          <div class="empty-state-icon">⚔️</div>
          <div class="empty-state-text">Place heroes to see synergies</div>
        </div>`;
      document.getElementById('activeSynergies').textContent = 0;
      return;
    }

    const result = this.calc.calculate();
    if (result.changed) {
      const hasHanabi = this.calc.state.selectedHeroes.some(x => x && x.id === 56);
      this.calc.state.hanabiAdded = hasHanabi;
      document.dispatchEvent(new CustomEvent(hasHanabi ? 'hanabi-added' : 'hanabi-removed'));
    }

    const counts = this.calc.calculateCounts();
    const list = this.calc.getSynergyList(counts);
    const active = this.calc.getActiveCount(counts);

    list.forEach(o => {
      const { s, c } = o;
      const cfg = this.SYNERGIES[s];
      const disp = s === 'Weapon Master' ? 'W.Master' : s;
      const maxThreshold = cfg.thresholds[cfg.thresholds.length - 1];
      const isActive = c >= cfg.thresholds[0];
      const el = document.createElement('div');
      el.className = `synergy-item ${isActive ? '' : 'inactive'}`;

      const thresholdBadges = cfg.thresholds.map(t =>
        `<span class="synergy-threshold ${c >= t ? 'met' : ''}">${t}</span>`
      ).join('');

      el.innerHTML = `
        <img src="${this.SYNERGY_ICONS[s]}" alt="${s}" class="synergy-icon" />
        <div class="synergy-info">
          <div class="flex items-center justify-between">
            <span class="synergy-name">${disp}</span>
            <span class="synergy-count ${isActive ? 'active' : 'inactive'}">${c}/${maxThreshold}</span>
          </div>
          <div class="synergy-thresholds">${thresholdBadges}</div>
          <div class="synergy-bar-track">${cfg.thresholds.map(t => `<div class="synergy-bar ${c >= t ? 'filled' : ''}"></div>`).join('')}</div>
        </div>`;
      cont.appendChild(el);
    });

    document.getElementById('activeSynergies').textContent = active;
  }
}
