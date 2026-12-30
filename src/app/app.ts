import { Component, signal } from '@angular/core';

import { After } from './after';
import { Before } from './before';
import { OperationCards } from './operation-cards';

@Component({
  selector: 'app-root',
  imports: [Before, After, OperationCards],
  template: `
    <main>
      <nav>
        <button type="button" [attr.aria-pressed]="page() === 'project'" (click)="page.set('project')">Project</button>
        <button type="button" [attr.aria-pressed]="page() === 'other'" (click)="page.set('other')">Another page</button>
      </nav>

      @if (page() === 'project') {
        <h1>Did the button work?</h1>
        <p class="lead">Same four actions, same slow server. Press each button under Before, then under After. Press twice if you feel like it.</p>
        <div class="sides">
          <app-before />
          <app-after />
        </div>
      } @else {
        <h1>Another page</h1>
        <p class="lead">Press “Connect” under After, wait for the card in the corner, then come here. The card stays and says when the domain is ready.</p>
      }
    </main>
    <app-operation-cards />
  `
})
export class App {
  protected readonly page = signal<'project' | 'other'>('project');
}
