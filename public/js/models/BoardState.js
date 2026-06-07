export class BoardState {
  constructor() {
    this.selectedHeroes = Array(21).fill(null);
    this.heroExtras = {};
    this.blessingOwner = null;
    this.hanabiAdded = false;
    this.nextInstanceId = 1;
  }

  addHero(heroId) {
    const empty = this.selectedHeroes.findIndex(x => !x);
    if (empty === -1) return -1;
    const instanceId = this.nextInstanceId++;
    this.selectedHeroes[empty] = { id: heroId, instanceId };
    this.heroExtras[instanceId] = { stars: 1, blessing: null };
    return empty;
  }

  removeHero(index) {
    const slot = this.selectedHeroes[index];
    if (!slot) return;
    if (this.heroExtras[slot.instanceId]) {
      if (this.blessingOwner === slot.instanceId) this.blessingOwner = null;
      delete this.heroExtras[slot.instanceId];
    }
    this.selectedHeroes[index] = null;
  }

  swapHeroes(from, to) {
    const temp = this.selectedHeroes[to];
    this.selectedHeroes[to] = this.selectedHeroes[from];
    this.selectedHeroes[from] = temp;
  }

  getHeroAt(index) {
    return this.selectedHeroes[index] || null;
  }

  getExtra(instanceId) {
    return this.heroExtras[instanceId] || null;
  }

  getUnitCount() {
    return this.selectedHeroes.filter(x => x).length;
  }

  clear() {
    this.selectedHeroes = Array(21).fill(null);
    this.heroExtras = {};
    this.blessingOwner = null;
    this.hanabiAdded = false;
  }
}
