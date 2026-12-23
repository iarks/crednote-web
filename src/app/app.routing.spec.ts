import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { Note } from './features/note/note';
import { NoteState } from './data/note-state';

describe('routing', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  it('renders the Note view at /note with the shared note', async () => {
    const noteState = TestBed.inject(NoteState);
    noteState.note.update((n) => ({ ...n, buyer: { ...n.buyer, name: 'Routed Buyer' } }));

    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/note', Note);

    expect(component).toBeInstanceOf(Note);
    expect(harness.routeNativeElement?.textContent).toContain('Routed Buyer');
  });
});
