import { computed, Directive, effect, ElementRef, inject, input, signal } from '@angular/core';
import { lastValueFrom, Observable } from 'rxjs';

/** Faster than this — show nothing: a spinner would only blink. */
const DELAY = 1_000;

interface Doing {
  key: string;
  words: string;
  since: number;
}

/** What the page is doing now. One action at a time: a second press does nothing. */
export class JtWork {
  private readonly current = signal<Doing | null>(null);
  readonly doing = this.current.asReadonly();

  /** Runs the request and keeps its button busy until the end. False — something is already running. */
  async run(key: string, words: string, request: () => Observable<unknown>): Promise<boolean> {
    if (this.current()) {
      return false;
    }
    this.current.set({ key, words, since: Date.now() });
    try {
      await lastValueFrom(request(), { defaultValue: null });
    } finally {
      this.current.set(null);
    }
    return true;
  }
}

/**
 * <button jtDo="save" [in]="work" (click)="save()">Save</button>
 *
 * After a second the pressed button shows a spinner, what is being done and for how long.
 * The other buttons of the same JtWork wait. The busy button keeps the keyboard focus:
 * aria-disabled, not disabled.
 */
@Directive({
  selector: 'button[jtDo]',
  host: {
    '[attr.aria-busy]': 'mine() || null',
    '[attr.aria-disabled]': '(mine() || waits()) || null',
    '[class.is-waiting]': 'waits()'
  }
})
export class JtDo {
  readonly key = input.required<string>({ alias: 'jtDo' });
  readonly in = input.required<JtWork>();

  private readonly button = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;
  private readonly now = signal(0);

  protected readonly mine = computed(() => this.in().doing()?.key === this.key());
  private readonly late = computed(() => {
    const doing = this.in().doing();
    return !!doing && this.now() - doing.since >= DELAY;
  });
  protected readonly waits = computed(() => this.late() && !this.mine());

  constructor() {
    // Capture: runs before the page's own (click), so a busy button cannot send the request twice
    this.button.addEventListener('click', event => {
      if (this.in().doing()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    }, { capture: true });

    // The clock ticks only while something is running
    effect(clean => {
      if (!this.in().doing()) {
        return;
      }
      this.now.set(Date.now());
      const timer = setInterval(() => this.now.set(Date.now()), 200);
      clean(() => clearInterval(timer));
    });

    // The label is replaced on screen and comes back untouched
    let face: HTMLElement | null = null;
    effect(() => {
      const doing = this.in().doing();
      if (!doing || !this.mine() || !this.late()) {
        face?.remove();
        face = null;
        this.button.classList.remove('is-busy');
        return;
      }
      if (!face) {
        face = document.createElement('span');
        face.className = 'busy-face';
        face.innerHTML = '<span class="spinner" aria-hidden="true"></span><span role="status"></span><time aria-hidden="true"></time>';
        this.button.append(face);
        this.button.classList.add('is-busy');
        face.children[1].textContent = doing.words;
      }
      face.children[2].textContent = clock(this.now() - doing.since);
    });
  }
}

/** 7000 → "0:07" */
export function clock(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
