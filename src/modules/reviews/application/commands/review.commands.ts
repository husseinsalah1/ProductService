export interface CreateReviewCommand {
    productId: string;
    userId: string;
    rate: number;
    comment?: string;
}

export interface UpdateReviewCommand {
    rate?: number;
    comment?: string;
}
