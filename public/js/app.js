import { BoardState } from './models/BoardState.js';
import { SynergyCalc } from './models/SynergyCalc.js';
import { HeroPanel } from './controllers/HeroPanel.js';
import { BoardCtrl } from './controllers/BoardCtrl.js';
import { SynergyPanel } from './controllers/SynergyPanel.js';
import { PopupModal } from './controllers/PopupModal.js';
import { SaveLoad } from './controllers/SaveLoad.js';
import { showToast } from './utils/toast.js';

const params = new URLSearchParams(window.location.search);
const seasonId = params.get('s') || 's3';

import(`./data/${seasonId}.js`).then(mod => {
  const data = mod.default;

  document.title = `MCGG ${data.name} — Lineup Builder`;
  document.getElementById('seasonTitle').textContent = `Magic Chess Go Go (${data.name}) — Lineup Builder`;

  const state = new BoardState();
  const calc = new SynergyCalc(state, data);

  function refresh() {
    synergyPanel.render();
    board.updateBoard();
  }

  function placeHero(heroId) {
    const idx = state.addHero(heroId);
    if (idx === -1) {
      showToast('Board is full! Remove a hero first.', 'warning');
      return;
    }
    refresh();
    const cell = document.querySelector(`#board .board-cell[data-index="${idx}"]`);
    if (cell) cell.classList.add('anim-pop');
  }

  const heroPanel = new HeroPanel(state, placeHero, data);
  const board = new BoardCtrl(state, calc, refresh, data);
  const synergyPanel = new SynergyPanel(calc, data);
  const popup = new PopupModal(state, refresh, data);
  const saveLoad = new SaveLoad(state, refresh);

  document.getElementById('resetBtn').addEventListener('click', () => {
    state.clear();
    refresh();
    showToast('Board cleared', 'info');
  });

  document.addEventListener('hanabi-added', () => {
    showToast('Doomsworn detected — Hanabi has joined the board!', 'info', 3000);
  });
  document.addEventListener('hanabi-removed', () => {
    showToast('Doomsworn count too low — Hanabi has left.', 'warning');
  });

  heroPanel.init();
  board.init();
  synergyPanel.render();
  popup.init();
  saveLoad.init();
  lucide.createIcons();
  document.getElementById('loadingOverlay').classList.add('hidden');
}).catch(err => {
  document.getElementById('board').innerHTML = `
    <div class="col-span-7 text-center py-20">
      <p class="text-red-400 text-xl mb-4">Season data not found</p>
      <p class="text-gray-400">Could not load data for season: ${seasonId}</p>
      <a href="/" class="btn btn-primary inline-block mt-6 px-6 py-3">Back to season selection</a>
    </div>
  `;
  document.getElementById('loadingOverlay').classList.add('hidden');
  showToast(`Failed to load season: ${seasonId}`, 'error');
});
