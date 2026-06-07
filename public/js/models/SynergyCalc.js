export class SynergyCalc {
  constructor(state, data) {
    this.state = state;
    this.HEROES = data.HEROES;
    this.SYNERGIES = data.SYNERGIES;
  }

  getDoomswornCount() {
    const counts = this.calculateCounts();
    return counts.Doomsworn || 0;
  }

  calculateCounts() {
    const counts = {};
    const idUsed = new Set();

    this.state.selectedHeroes.forEach(slot => {
      if (!slot) return;
      const h = this.HEROES.find(x => x.id === slot.id);
      if (!h || h.synergies.includes('Special')) return;
      if (idUsed.has(h.id)) return;
      idUsed.add(h.id);
      const extra = this.state.heroExtras[slot.instanceId] || { stars: 1, blessing: null };
      h.synergies.forEach(s => {
        counts[s] = (counts[s] || 0) + 1 + (extra.blessing === s ? 1 : 0);
      });
    });

    return counts;
  }

  calculate() {
    const counts = this.calculateCounts();

    if (counts.Doomsworn >= 2 && !this.state.hanabiAdded) {
      const empty = this.state.selectedHeroes.findIndex(x => !x);
      if (empty !== -1) {
        const instanceId = this.state.nextInstanceId++;
        this.state.selectedHeroes[empty] = { id: 56, instanceId };
        this.state.heroExtras[instanceId] = { stars: 1, blessing: null };
        this.state.hanabiAdded = true;
        return { counts, changed: true };
      }
    }
    if (counts.Doomsworn < 2 && this.state.hanabiAdded) {
      const idx = this.state.selectedHeroes.findIndex(x => x && x.id === 56);
      if (idx !== -1) {
        this.state.selectedHeroes[idx] = null;
        this.state.hanabiAdded = false;
        return { counts, changed: true };
      }
    }

    return { counts, changed: false };
  }

  getActiveCount(counts) {
    return Object.keys(this.SYNERGIES).filter(s => (counts[s] || 0) >= 2).length;
  }

  getSynergyList(counts) {
    const list = [];
    Object.keys(this.SYNERGIES).forEach(s => {
      const c = counts[s] || 0;
      if (c > 0) {
        list.push({ s, c });
      }
    });
    list.sort((a, b) => b.c - a.c);
    return list;
  }
}
