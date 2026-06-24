import { Request, Response, NextFunction } from 'express';
import { ProductService } from '../services/product.service';

export class ProductController {
  private productService: ProductService;

  constructor() {
    this.productService = new ProductService();
  }

  /**
   * GET /products
   * Fetches paginated list of products matching category and snapshot filters.
   */
  getProducts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { limit, cursor, category, snapshot } = req.query as any;

      const result = await this.productService.getProducts({
        limit,
        cursor,
        category,
        snapshot,
      });

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  /**
   * GET /products/categories
   * Retrieves all unique categories from products database.
   */
  getCategories = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const categories = await this.productService.getCategories();
      res.status(200).json({ success: true, categories });
    } catch (error) {
      next(error);
    }
  };

  createProduct = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { name, category, price } = req.body;
      const product = await this.productService.createProduct({ name, category, price });
      res.status(201).json({ success: true, product });
    } catch (error) {
      next(error);
    }
  };
}
