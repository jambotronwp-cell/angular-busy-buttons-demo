import { Component, inject } from '@angular/core';

import { Operations } from './operations';

@Component({
  selector: 'app-operation-cards',
  template: `
    @for (card of operations.cards(); track card.id) {
      <article class="card" role="status">
        @if (card.status === 'running') {
          <span class="spinner" aria-hidden="true"></span>
        } @else {
          <span class="tick" aria-hidden="true">✓</span>
        }
        <div>
          <strong>{{ card.title }}</strong>
          <span>{{ card.status === 'running' ? 'Still working, you can leave this page' : 'Done' }}</span>
        </div>
        <button type="button" class="close" aria-label="Hide" (click)="operations.dismiss(card.id)">×</button>
      </article>
    }
  `
})
export class OperationCards {
  protected readonly operations = inject(Operations);
}
