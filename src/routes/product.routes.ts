import { Router } from 'express';
import { ProductController } from '../controllers/product.controller';
import { validateProductQuery, validateCreateProduct } from '../middleware/validation.middleware';

const router = Router();
const controller = new ProductController();

// GET paginated products
router.get('/', validateProductQuery, controller.getProducts);

// GET all distinct categories
router.get('/categories', controller.getCategories);

// POST create a new product
router.post('/', validateCreateProduct, controller.createProduct);

export default router;
