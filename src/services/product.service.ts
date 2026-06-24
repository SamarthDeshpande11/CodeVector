import { ProductRepository } from '../repositories/product.repository';
import { decodeCursor, encodeCursor } from '../utils/cursor';
import { Product } from '@prisma/client';

export class ProductService {
  private productRepository: ProductRepository;

  constructor() {
    this.productRepository = new ProductRepository();
  }

  /**
   * Fetches paginated products and handles cursor encoding/decoding and snapshot management.
   */
  async getProducts(params: {
    limit?: number;
    cursor?: string;
    category?: string;
    snapshot?: string;
  }) {
    // 1. Establish page limit (default: 20, clamp between 1 and 100)
    const limit = params.limit ? Math.min(Math.max(params.limit, 1), 100) : 20;

    // 2. Manage snapshot (default to current time if session is starting)
    const snapshotStr = params.snapshot || new Date().toISOString();
    const snapshotDate = new Date(snapshotStr);

    // 3. Parse cursor if provided
    let cursorData = undefined;
    if (params.cursor) {
      const decoded = decodeCursor(params.cursor);
      if (decoded) {
        cursorData = decoded;
      }
    }

    // 4. Fetch products from database (request limit + 1)
    const rawItems = await this.productRepository.findProducts({
      limit,
      snapshot: snapshotDate,
      category: params.category,
      cursor: cursorData,
    });

    // 5. Check if next page exists and slice the items accordingly
    const hasMore = rawItems.length > limit;
    const items = hasMore ? rawItems.slice(0, limit) : rawItems;

    // 6. Generate cursor for the next page
    let nextCursor: string | null = null;
    if (hasMore && items.length > 0) {
      const lastItem = items[items.length - 1];
      nextCursor = encodeCursor({
        updated_at: lastItem.updated_at.toISOString(),
        id: lastItem.id,
      });
    }

    return {
      items,
      nextCursor,
      snapshot: snapshotStr,
    };
  }

  /**
   * Retrieves unique product categories.
   */
  async getCategories() {
    return this.productRepository.getCategories();
  }

  async createProduct(data: { name: string; category: string; price: number }) {
    return this.productRepository.createProduct(data);
  }
}
