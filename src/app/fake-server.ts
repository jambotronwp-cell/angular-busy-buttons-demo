import { HttpErrorResponse, HttpEvent, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { Observable, delay, mergeMap, of, throwError, timer } from 'rxjs';

import { Operation } from './operations';

/** How long the server holds a request before it answers "202, still working". We use 8 seconds in production. */
const WAIT = 5_000;

interface Action {
  title: string;
  takes: number;
  error?: string;
}

const ACTIONS: Record<string, Action> = {
  name: { title: 'Rename the project', takes: 300 },
  limits: { title: 'Apply memory limits', takes: 4_000 },
  port: { title: 'Open port 5432', takes: 3_000, error: 'Port 5432 is already open' },
  domain: { title: 'Connect shop.example.com', takes: 15_000 }
};

/** Requests the server received, for the counters on the page. */
export const received = { before: signal(0), after: signal(0) };

const operations = new Map<string, Operation & { endsAt: number }>();
let lastId = 0;

/**
 * POST /api/before/:action — answers when the work is done, however long it takes
 * POST /api/after/:action  — the same, but after WAIT answers 202 with an operation
 * GET  /api/operations/:id — how that operation is doing
 */
export const fakeServer: HttpInterceptorFn = (request, next) => {
  const [, api, group, name] = request.url.split('/');
  if (api !== 'api') {
    return next(request);
  }

  if (group === 'operations') {
    const operation = operations.get(name)!;
    const status = Date.now() >= operation.endsAt ? 'done' : 'running';
    return reply(200, { id: operation.id, title: operation.title, startedAt: operation.startedAt, status }, 100);
  }

  const action = ACTIONS[name];
  received[group as 'before' | 'after'].update(n => n + 1);

  if (group === 'after' && action.takes > WAIT) {
    const startedAt = Date.now();
    const operation: Operation = { id: String(++lastId), title: action.title, startedAt, status: 'running' };
    operations.set(operation.id, { ...operation, endsAt: startedAt + action.takes });
    return reply(202, operation, WAIT);
  }
  return action.error
    ? timer(action.takes).pipe(mergeMap(() => throwError(() => new HttpErrorResponse({ status: 409, error: action.error }))))
    : reply(200, null, action.takes);
};

function reply(status: number, body: unknown, after: number): Observable<HttpEvent<unknown>> {
  return of(new HttpResponse({ status, body })).pipe(delay(after));
}
