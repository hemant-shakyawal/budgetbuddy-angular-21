import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Categoryservice } from '../../shared/services/categoryservice';
import { CategoryModel } from '../../shared/models/category.model';

@Component({
  selector: 'app-category',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './category.html',
  styleUrl: './category.scss',
})
export class Category implements OnInit {
  private categoryService = inject(Categoryservice);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  form: FormGroup;
  editForm: FormGroup;
  categories = this.categoryService.categories;
  addCategoryStatus = this.categoryService.addCategoryStatus;
  isSubmitting = false;
  editingCategoryId = signal<string | null>(null);
  deletingCategory = signal<CategoryModel | null>(null);
  isEditSubmitting = false;
  pageSize = 5;
  currentPage = 1;

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.categories().length / this.pageSize));
  }

  get paginatedCategories(): CategoryModel[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.categories().slice(start, end);
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  constructor() {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]]
    });
    this.editForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const categoriesArray = Array.isArray(response.data)
            ? response.data
            : [response.data];
          this.categoryService.categories.set(categoriesArray);
          this.currentPage = 1;
        }
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }
    this.currentPage = page;
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  addCategory(): void {
    if (this.form.invalid) {
      return;
    }

    this.isSubmitting = true;
    const formValue = this.form.value;
    const newCategory = {
      name: formValue.name.trim(),
      status: 'Active'
    };

    this.categoryService.createCategory(newCategory).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const newCat = response.data as CategoryModel;
          const currentCategories = this.categoryService.categories();
          this.categoryService.categories.set([newCat, ...currentCategories]);
          this.currentPage = 1;

          this.form.reset();
          this.categoryService.addCategoryStatus.set('success');
          this.isSubmitting = false;

          setTimeout(() => {
            this.categoryService.addCategoryStatus.set('idle');
          }, 3000);
        }
      },
      error: (error) => {
        console.error('Error adding category:', error);
        this.categoryService.addCategoryStatus.set('error');
        this.isSubmitting = false;

        setTimeout(() => {
          this.categoryService.addCategoryStatus.set('idle');
        }, 3000);
      }
    });
  }

  startEdit(category: CategoryModel): void {
    this.editingCategoryId.set(category._id);
    this.editForm.patchValue({
      name: category.name
    });
  }

  cancelEdit(): void {
    this.editingCategoryId.set(null);
    this.editForm.reset();
  }

  saveEdit(category: CategoryModel): void {
    if (this.editForm.invalid) {
      return;
    }

    this.isEditSubmitting = true;
    const updatedName = this.editForm.value.name.trim();

    // Update via service (you'll need to add updateCategory method to service)
    this.categoryService.updateCategory(category._id, { name: updatedName }).subscribe({
      next: (response) => {
        if (response.success) {
          // Update the category in the list
          const categories = this.categoryService.categories();
          const index = categories.findIndex(c => c._id === category._id);
          if (index !== -1) {
            categories[index].name = updatedName;
            this.categoryService.categories.set([...categories]);
          }
          this.editingCategoryId.set(null);
          this.editForm.reset();
          this.isEditSubmitting = false;
        }
      },
      error: (error) => {
        console.error('Error updating category:', error);
        this.isEditSubmitting = false;
      }
    });
  }

  openDeleteModal(category: CategoryModel): void {
    this.deletingCategory.set(category);
  }

  closeDeleteModal(): void {
    this.deletingCategory.set(null);
  }

  confirmDelete(): void {
    const category = this.deletingCategory();
    if (!category) return;

    this.categoryService.deleteCategory(category._id).subscribe({
      next: (response) => {
        if (response.success) {
          const categories = this.categoryService.categories();
          this.categoryService.categories.set(
            categories.filter(c => c._id !== category._id)
          );
        }
        this.deletingCategory.set(null);
      },
      error: (error) => {
        console.error('Error deleting category:', error);
        this.deletingCategory.set(null);
      }
    });
  }

  get nameControl() {
    return this.form.get('name');
  }

  get editNameControl() {
    return this.editForm.get('name');
  }

}
