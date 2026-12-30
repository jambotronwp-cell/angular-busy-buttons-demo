import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

import { received } from './fake-server';
import { JtDo, JtWork } from './lib/jt-do';
import { Operations } from './operations';

/** The same four actions. Two things are added: jtDo on the buttons, settle() around the request. */
@Component({
  selector: 'app-after',
  imports: [JtDo],
  template: `
    <header>
      <h2>After</h2>
      <span class="count">Requests sent: <b>{{ sent() }}</b></span>
    </header>
    <ul>
      <li><p>Rename the project</p><button type="button" jtDo="name" [in]="work" (click)="send('name', 'Saving', 'Saved')">Save</button><output>{{ result()['name'] }}</output></li>
      <li><p>Memory limits</p><button type="button" jtDo="limits" [in]="work" (click)="send('limits', 'Applying', 'Applied')">Apply</button><output>{{ result()['limits'] }}</output></li>
      <li><p>Port 5432</p><button type="button" jtDo="port" [in]="work" (click)="send('port', 'Opening', 'Opened')">Open</button><output>{{ result()['port'] }}</output></li>
      <li><p>Domain shop.example.com</p><button type="button" jtDo="domain" [in]="work" (click)="send('domain', 'Connecting', 'Connected')">Connect</button><output>{{ result()['domain'] }}</output></li>
    </ul>
  `
})
export class After {
  private readonly http = inject(HttpClient);
  private readonly operations = inject(Operations);
  protected readonly work = new JtWork();
  protected readonly sent = received.after;
  protected readonly result = signal<Record<string, string>>({});

  protected async send(action: string, words: string, done: string): Promise<void> {
    this.show(action, '');
    try {
      await this.work.run(action, words, () =>
        this.operations.settle(this.http.post(`/api/after/${action}`, null, { observe: 'response' })));
      this.show(action, done);
    } catch (error) {
      this.show(action, (error as HttpErrorResponse).error);
    }
  }

  private show(action: string, text: string): void {
    this.result.update(result => ({ ...result, [action]: text }));
  }
}
