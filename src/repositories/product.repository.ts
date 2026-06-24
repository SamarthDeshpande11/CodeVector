import { prisma } from '../utils/prisma';
import { Product } from '@prisma/client';

export interface FindProductsParams {
  limit: number;
  snapshot: Date;
  category?: string;
  cursor?: { updated_at: string; id: number };
}

export class ProductRepository {
  /**
   * Finds products matching the snapshot, optional category, and cursor criteria.
   * Fetches (limit + 1) rows to determine if a next page exists.
   */
  async findProducts(params: FindProductsParams): Promise<Product[]> {
    const { limit, snapshot, category, cursor } = params;

    // Base conditions: must be older than or equal to snapshot time
    const where: any = {
      updated_at: {
        lte: snapshot,
      },
    };

    // Category filter
    if (category) {
      where.category = category;
    }

    // Cursor pagination logic (Seek method)
    // We order by (updated_at DESC, id DESC)
    // To fetch the next page, we find records where:
    // (updated_at < cursor.updated_at) OR (updated_at = cursor.updated_at AND id < cursor.id)
    if (cursor) {
      const cursorDate = new Date(cursor.updated_at);
      where.AND = [
        {
          OR: [
            {
              updated_at: { lt: cursorDate },
            },
            {
              updated_at: cursorDate,
              id: { lt: cursor.id },
            },
          ],
        },
      ];
    }

    return prisma.product.findMany({
      where,
      take: limit + 1, // Fetch limit + 1 to detect next page presence
      orderBy: [
        { updated_at: 'desc' },
        { id: 'desc' },
      ],
    });
  }

  /**
   * Helper to retrieve all unique categories (useful for the frontend filters)
   */
  async getCategories(): Promise<string[]> {
    const categories = await prisma.product.groupBy({
      by: ['category'],
      _count: {
        id: true,
      },
      orderBy: {
        category: 'asc',
      },
    });
    return categories.map((c) => c.category);
  }

  async createProduct(data: { name: string; category: string; price: number }) {
    return prisma.product.create({ data });
  }
}
