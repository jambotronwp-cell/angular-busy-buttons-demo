import { HttpClient, HttpResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { Observable, last, of, switchMap, takeWhile, tap, timer } from 'rxjs';

export interface Operation {
  id: string;
  title: string;
  startedAt: number;
  status: 'running' | 'done';
}

/** Work that went to the background. Lives outside the pages, so its card survives leaving them. */
@Injectable({ providedIn: 'root' })
export class Operations {
  private readonly http = inject(HttpClient);
  readonly cards = signal<Operation[]>([]);

  /**
   * 200 — the server has finished: the answer goes through as it is.
   * 202 — it needs more time: show a card and wait for the end.
   * The caller does not care which one happened.
   */
  settle(request: Observable<HttpResponse<unknown>>): Observable<unknown> {
    return request.pipe(
      switchMap(response => response.status === 202 ? this.follow(response.body as Operation) : of(response.body))
    );
  }

  dismiss(id: string): void {
    this.cards.update(cards => cards.filter(card => card.id !== id));
  }

  private follow(operation: Operation): Observable<Operation> {
    this.cards.update(cards => [...cards, operation]);
    return timer(1_000, 1_000).pipe(
      switchMap(() => this.http.get<Operation>(`/api/operations/${operation.id}`)),
      tap(fresh => this.cards.update(cards => cards.map(card => card.id === fresh.id ? fresh : card))),
      takeWhile(fresh => fresh.status === 'running', true),
      last(),
      tap(() => setTimeout(() => this.dismiss(operation.id), 6_000))
    );
  }
}
