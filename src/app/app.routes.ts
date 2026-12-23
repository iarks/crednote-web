import { Routes } from '@angular/router';
import { Editor } from './features/editor/editor';
import { Note } from './features/note/note';
import { Settings } from './features/settings/settings';

export const routes: Routes = [
  { path: '', component: Editor },
  { path: 'note', component: Note },
  { path: 'settings', component: Settings },
];
