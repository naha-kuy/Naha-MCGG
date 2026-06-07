export class BoardCtrl {
  constructor(state, calc, onUpdate, data) {
    this.state = state;
    this.calc = calc;
    this.onUpdate = onUpdate;
    this.HEROES = data.HEROES;
    this.draggedHeroId = null;
    this.draggedFromCell = null;
  }

  init() {
    this.createBoard();
    this.bindEvents();
  }

  createBoard() {
    const b = document.getElementById('board');
    b.innerHTML = '';
    for (let i = 0; i < 21; i++) {
      const c = document.createElement('div');
      c.className = 'board-cell empty';
      c.dataset.index = i;

      c.addEventListener('click', () => {
        if (!this.draggedHeroId) {
          document.dispatchEvent(new CustomEvent('open-popup', { detail: { index: i } }));
        }
      });

      c.addEventListener('dragover', e => {
        e.preventDefault();
        if (this.state.selectedHeroes[i]) {
          c.classList.add('board-cell-highlight');
          c.classList.remove('drag-over');
        } else {
          c.classList.add('drag-over');
          c.classList.remove('board-cell-highlight');
        }
      });

      c.addEventListener('dragleave', () => {
        c.classList.remove('board-cell-highlight');
        c.classList.remove('drag-over');
      });

      c.addEventListener('drop', e => {
        e.preventDefault();
        c.classList.remove('board-cell-highlight');
        c.classList.remove('drag-over');
        if (this.draggedHeroId != null && this.draggedFromCell != null) {
          if (this.draggedFromCell !== i) {
            this.state.swapHeroes(this.draggedFromCell, i);
            this.updateBoard();
            this.onUpdate();
          }
        } else if (this.draggedHeroId != null && !this.state.selectedHeroes[i]) {
          const instanceId = this.state.nextInstanceId++;
          this.state.selectedHeroes[i] = { id: parseInt(this.draggedHeroId), instanceId };
          this.state.heroExtras[instanceId] = { stars: 1, blessing: null };
          this.updateBoard();
          this.onUpdate();
          const cell = document.querySelector(`#board .board-cell[data-index="${i}"]`);
          if (cell) cell.classList.add('anim-pop');
        }
        this.draggedHeroId = null;
        this.draggedFromCell = null;
      });

      c.addEventListener('dragstart', e => {
        if (this.state.selectedHeroes[i]) {
          e.dataTransfer.setData('text/plain', this.state.selectedHeroes[i].id);
          this.draggedHeroId = this.state.selectedHeroes[i].id;
          this.draggedFromCell = i;
          c.classList.add('dragging');
        }
      });

      c.addEventListener('dragend', () => {
        setTimeout(() => {
          c.classList.remove('dragging');
          this.draggedHeroId = null;
          this.draggedFromCell = null;
        }, 100);
      });

      b.appendChild(c);
    }
    this.updateBoard();
  }

  updateBoard() {
    const cells = document.querySelectorAll('#board .board-cell');
    cells.forEach((c, i) => {
      if (this.state.selectedHeroes[i]) {
        const h = this.HEROES.find(x => x.id === this.state.selectedHeroes[i].id);
        const extra = this.state.heroExtras[this.state.selectedHeroes[i].instanceId];
        const stars = h.name === 'Hanabi'
          ? (this.calc.getDoomswornCount() >= 6 ? 3 : this.calc.getDoomswornCount() >= 4 ? 2 : this.calc.getDoomswornCount() >= 2 ? 1 : 1)
          : extra.stars;
        const costBadge = h.cost > 0
          ? `<div class="cost-badge cost-${h.cost}" style="border-color: currentColor">${h.cost}</div>`
          : '';
        const blessEl = h.name === 'Hanabi' ? '' : (extra.blessing ? '<div class="blessing-badge">♥</div>' : '');
        const starEl = stars > 0 ? `<div class="stars-overlay">${'★'.repeat(Math.min(stars, 3))}</div>` : '';
        c.className = 'board-cell filled';
        c.innerHTML = `<div class="hero-portrait"><img src="${h.image}" alt="${h.name}" />${costBadge}${blessEl}<div class="hero-name-cell cost-${h.cost}">${h.name}</div>${starEl}</div>`;
      } else {
        c.className = 'board-cell empty';
        c.innerHTML = '';
      }
    });
    document.getElementById('unitCount').textContent = this.state.getUnitCount();
    lucide.createIcons();
  }

  bindEvents() {
    document.addEventListener('dragstart-hero', e => {
      this.draggedHeroId = e.detail.heroId;
      this.draggedFromCell = e.detail.fromCell;
    });
    document.addEventListener('dragend-hero', () => {
      setTimeout(() => {
        this.draggedHeroId = null;
        this.draggedFromCell = null;
      }, 100);
    });
  }
}
