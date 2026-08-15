import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CategoryModel, CategoryApiResponse, CreateCategoryRequest } from '../models/category.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Categoryservice {
  http = inject(HttpClient);
  categories = signal<CategoryModel[]>([]);
  addCategoryStatus = signal<'idle' | 'loading' | 'success' | 'error'>('idle');
  updateCategoryStatus = signal<'idle' | 'loading' | 'success' | 'error'>('idle');
  deleteCategoryStatus = signal<'idle' | 'loading' | 'success' | 'error'>('idle');

  createCategory(category: CreateCategoryRequest): Observable<CategoryApiResponse> {
    this.addCategoryStatus.set('loading');
    return this.http.post<CategoryApiResponse>(
      `${environment.apiUrl}/categories`,
      category,
      { withCredentials: true }
    );
  }

  getCategories(): Observable<CategoryApiResponse> {
    return this.http.get<CategoryApiResponse>(
      `${environment.apiUrl}/categories`,
      { withCredentials: true }
    );
  }

  updateCategory(categoryId: string, updateData: Partial<CreateCategoryRequest>): Observable<CategoryApiResponse> {
    this.updateCategoryStatus.set('loading');
    return this.http.put<CategoryApiResponse>(
      `${environment.apiUrl}/categories/${categoryId}`,
      updateData,
      { withCredentials: true }
    );
  }

  deleteCategory(categoryId: string): Observable<CategoryApiResponse> {
    this.deleteCategoryStatus.set('loading');
    return this.http.delete<CategoryApiResponse>(
      `${environment.apiUrl}/categories/${categoryId}`,
      { withCredentials: true }
    );
  }

}
