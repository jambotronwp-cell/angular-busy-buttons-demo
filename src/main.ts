import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { App } from './app/app';
import { fakeServer } from './app/fake-server';

bootstrapApplication(App, {
  // Every /api request is answered by fake-server.ts: slow, but there is no backend to start
  providers: [provideHttpClient(withInterceptors([fakeServer]))]
}).catch(error => console.error(error));
