import { Routes } from '@angular/router';

export default [
  {
    path: 'professor',
    children: [
      {
        path: 'ver-grupos',
        loadComponent: () =>
          import('./pages/view-gropus/view-gropus.component'),
      },
    ],
  },
] as Routes;
