import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Layout } from './shared/components/layout/layout';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: Login },
    {
        path: 'dashboard', component: Layout,
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./components/dashboard/dashboard').then(c => c.Dashboard),
            },
            {
                path: 'category',
                loadComponent: () =>
                    import('./components/category/category').then(c => c.Category),
            },
        ]
    },
    { path: '**', redirectTo: 'login' },
];
