import { showToast } from '../utils/toast.js';

export class SaveLoad {
  constructor(state, onUpdate) {
    this.state = state;
    this.onUpdate = onUpdate;
  }

  init() {
    document.getElementById('saveBtn').addEventListener('click', () => this.save());
    document.getElementById('loadBtn').addEventListener('click', () => this.showLoadModal());
    document.getElementById('modalClose').addEventListener('click', () => this.hideLoadModal());
    document.getElementById('cancelLoadBtn').addEventListener('click', () => this.hideLoadModal());
    document.getElementById('confirmLoadBtn').addEventListener('click', () => this.load());
    document.getElementById('loadModal').addEventListener('click', e => {
      if (e.target === document.getElementById('loadModal')) this.hideLoadModal();
    });
  }

  save() {
    const payload = {
      b: this.state.selectedHeroes.map(s => s ? s.id : 0),
      e: Object.values(this.state.heroExtras).map(x => [x.stars, x.blessing || '']),
      o: this.state.blessingOwner || 0,
      n: this.state.nextInstanceId
    };
    const compressed = pako.deflate(JSON.stringify(payload), { level: 9 });
    const code = btoa(String.fromCharCode(...compressed));
    navigator.clipboard.writeText(code).then(() => {
      document.getElementById('saveText').textContent = 'Copied!';
      setTimeout(() => document.getElementById('saveText').textContent = 'Save', 2000);
      showToast('Lineup code copied to clipboard!', 'success');
    }).catch(() => {
      showToast('Failed to copy to clipboard', 'error');
    });
  }

  showLoadModal() {
    document.getElementById('loadModal').classList.add('open');
    document.getElementById('loadCodeInput').value = '';
    setTimeout(() => document.getElementById('loadCodeInput').focus(), 300);
  }

  hideLoadModal() {
    document.getElementById('loadModal').classList.remove('open');
  }

  load() {
    try {
      const code = document.getElementById('loadCodeInput').value.trim();
      if (!code) {
        showToast('Enter a code first', 'warning');
        return;
      }
      const binary = Uint8Array.from(atob(code), c => c.charCodeAt(0));
      const str = pako.inflate(binary, { to: 'string' });
      const obj = JSON.parse(str);

      this.state.selectedHeroes = obj.b.map(id => id ? { id, instanceId: this.state.nextInstanceId++ } : null);
      this.state.heroExtras = {};
      obj.e.forEach(entry => {
        const existing = this.state.selectedHeroes.find(s => s && !this.state.heroExtras[s.instanceId]);
        if (existing) {
          this.state.heroExtras[existing.instanceId] = {
            stars: entry[0],
            blessing: entry[1] || null
          };
        }
      });
      this.state.blessingOwner = obj.o || null;
      this.state.nextInstanceId = obj.n || 1;
      this.state.hanabiAdded = this.state.selectedHeroes.some(s => s && s.id === 56);

      this.hideLoadModal();
      this.onUpdate();
      showToast('Lineup loaded successfully!', 'success');
    } catch {
      showToast('Invalid code. Please check and try again.', 'error');
    }
  }
}
