import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Note } from './features/note/note';
import { DraftStore } from './data/draft-store';

describe('routing', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it('renders the Note view at /note with the shared draft', async () => {
    const draft = TestBed.inject(DraftStore);
    draft.note.update((n) => ({ ...n, buyer: { ...n.buyer, name: 'Routed Buyer' } }));

    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/note', Note);

    expect(component).toBeInstanceOf(Note);
    expect(harness.routeNativeElement?.textContent).toContain('Routed Buyer');
  });
});
