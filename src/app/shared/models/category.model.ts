export interface CategoryModel {
    _id: string;
    name: string;
    status: 'Active' | 'Inactive';
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateCategoryRequest {
    name: string;
    status?: string;
}

export interface CategoryApiResponse {
    success: boolean;
    data?: CategoryModel | CategoryModel[];
    message?: string;
}