import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

import { received } from './fake-server';

/** How most forms start: send the request, show the result. Nothing in between. */
@Component({
  selector: 'app-before',
  template: `
    <header>
      <h2>Before</h2>
      <span class="count">Requests sent: <b>{{ sent() }}</b></span>
    </header>
    <ul>
      <li><p>Rename the project</p><button type="button" (click)="send('name', 'Saved')">Save</button><output>{{ result()['name'] }}</output></li>
      <li><p>Memory limits</p><button type="button" (click)="send('limits', 'Applied')">Apply</button><output>{{ result()['limits'] }}</output></li>
      <li><p>Port 5432</p><button type="button" (click)="send('port', 'Opened')">Open</button><output>{{ result()['port'] }}</output></li>
      <li><p>Domain shop.example.com</p><button type="button" (click)="send('domain', 'Connected')">Connect</button><output>{{ result()['domain'] }}</output></li>
    </ul>
  `
})
export class Before {
  private readonly http = inject(HttpClient);
  protected readonly sent = received.before;
  protected readonly result = signal<Record<string, string>>({});

  protected send(action: string, done: string): void {
    this.http.post(`/api/before/${action}`, null).subscribe({
      next: () => this.show(action, done),
      error: (error: HttpErrorResponse) => this.show(action, error.error)
    });
  }

  private show(action: string, text: string): void {
    this.result.update(result => ({ ...result, [action]: text }));
  }
}
