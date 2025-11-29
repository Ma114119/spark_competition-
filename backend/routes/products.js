const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const db = require('../config/database');

// @route   GET /api/products
// @desc    Get all products (public)
// @access  Public
router.get('/', async (req, res) => {
    try {
        const { category, search, page = 1, limit = 12 } = req.query;
        const offset = (page - 1) * limit;

        // Check if admin is requesting (for admin panel, show all products)
        let isAdmin = false;
        if (req.headers.authorization) {
            try {
                const jwt = require('jsonwebtoken');
                const token = req.headers.authorization.split(' ')[1];
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                const userResult = await db.query('SELECT role FROM users WHERE id = $1', [decoded.id]);
                if (userResult.rows.length > 0) {
                    isAdmin = userResult.rows[0].role === 'admin';
                }
            } catch (err) {
                // Not authenticated or invalid token, continue as public
            }
        }

        let query = `
      SELECT 
        p.id, p.name, p.slug, p.description, p.price, 
        p.stock_quantity, p.status, p.rating, p.rating_count,
        p.created_at,
        c.name as category_name, c.id as category_id,
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as main_image
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;

        // Only filter by status for non-admin users
        if (!isAdmin) {
            query += ` AND p.status = 'active'`;
        }
        const params = [];
        let paramCount = 0;

        if (category && !isNaN(parseInt(category))) {
            paramCount++;
            query += ` AND c.id = $${paramCount}`;
            params.push(parseInt(category));
        }

        if (search && search.trim() !== '') {
            paramCount++;
            query += ` AND (p.name ILIKE $${paramCount} OR p.description ILIKE $${paramCount} OR p.sku ILIKE $${paramCount})`;
            params.push(`%${search.trim()}%`);
        }

        query += ` ORDER BY p.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
        params.push(limit, offset);

        const result = await db.query(query, params);

        // Get total count
        let countQuery = 'SELECT COUNT(*) FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1';
        if (!isAdmin) {
            countQuery += ` AND p.status = 'active'`;
        }
        const countParams = [];
        let countParamCount = 0;

        if (category && !isNaN(parseInt(category))) {
            countParamCount++;
            countQuery += ` AND c.id = $${countParamCount}`;
            countParams.push(parseInt(category));
        }

        if (search && search.trim() !== '') {
            countParamCount++;
            countQuery += ` AND (p.name ILIKE $${countParamCount} OR p.description ILIKE $${countParamCount} OR p.sku ILIKE $${countParamCount})`;
            countParams.push(`%${search.trim()}%`);
        }

        const countResult = await db.query(countQuery, countParams);
        const total = parseInt(countResult.rows[0].count);

        res.json({
            success: true,
            data: result.rows || [],
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit) || 1
            }
        });
    } catch (error) {
        console.error('Get products error:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Server error',
            details: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// @route   GET /api/products/:id
// @desc    Get single product with images and reviews
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Get product
        const productResult = await db.query(
            `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = $1`,
            [id]
        );

        if (productResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        const product = productResult.rows[0];

        // Get product images
        const imagesResult = await db.query(
            'SELECT id, image_url, alt_text, is_primary FROM product_images WHERE product_id = $1 ORDER BY is_primary DESC, id ASC',
            [id]
        );

        // Get reviews
        const reviewsResult = await db.query(
            `SELECT r.*, u.first_name, u.last_name, u.email 
       FROM reviews r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.product_id = $1 AND r.status = 'approved' 
       ORDER BY r.created_at DESC`,
            [id]
        );

        product.images = imagesResult.rows;
        product.reviews = reviewsResult.rows;

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Get product error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   POST /api/products
// @desc    Create product (admin only)
// @access  Private/Admin
router.post('/', [
    protect,
    authorize('admin'),
    body('name').notEmpty().withMessage('Product name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('stock_quantity').isInt({ min: 0 }).withMessage('Stock quantity must be a non-negative integer'),
    body('description').optional()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { name, description, price, stock_quantity, category_id, slug, sku, image_url } = req.body;

        // Generate slug if not provided
        const productSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

        // Generate SKU if not provided
        const productSku = sku || `SKU-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Check if status is provided, default to 'active'
        const productStatus = req.body.status || 'active';

        const result = await db.query(
            `INSERT INTO products (name, slug, description, price, stock_quantity, category_id, sku, status) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
            [name, productSlug, description || null, price, stock_quantity, category_id || null, productSku, productStatus]
        );

        const product = result.rows[0];

        // If image_url is provided, add it as primary image
        if (image_url) {
            try {
                await db.query(
                    'INSERT INTO product_images (product_id, image_url, is_primary) VALUES ($1, $2, true)',
                    [product.id, image_url]
                );
            } catch (imgError) {
                console.error('Error adding product image:', imgError);
                // Continue even if image fails
            }
        }

        res.status(201).json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Create product error:', error);
        if (error.code === '23505') { // Unique violation
            return res.status(400).json({
                success: false,
                error: 'Product with this slug already exists'
            });
        }
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   PUT /api/products/:id
// @desc    Update product (admin only)
// @access  Private/Admin
router.put('/:id', [
    protect,
    authorize('admin'),
    body('price').optional().isFloat({ min: 0 }),
    body('stock_quantity').optional().isInt({ min: 0 })
], async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, price, stock_quantity, category_id, status, image_url } = req.body;

        // Check if product exists
        const existingProduct = await db.query('SELECT id FROM products WHERE id = $1', [id]);
        if (existingProduct.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        // Build update query dynamically
        const updates = [];
        const values = [];
        let paramCount = 0;

        if (name !== undefined) {
            paramCount++;
            updates.push(`name = $${paramCount}`);
            values.push(name);
        }
        if (description !== undefined) {
            paramCount++;
            updates.push(`description = $${paramCount}`);
            values.push(description);
        }
        if (price !== undefined) {
            paramCount++;
            updates.push(`price = $${paramCount}`);
            values.push(price);
        }
        if (stock_quantity !== undefined) {
            paramCount++;
            updates.push(`stock_quantity = $${paramCount}`);
            values.push(stock_quantity);
        }
        if (category_id !== undefined) {
            paramCount++;
            updates.push(`category_id = $${paramCount}`);
            values.push(category_id);
        }
        if (status !== undefined) {
            paramCount++;
            updates.push(`status = $${paramCount}`);
            values.push(status);
        }

        if (updates.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'No fields to update'
            });
        }

        paramCount++;
        values.push(id);

        const result = await db.query(
            `UPDATE products SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
            values
        );

        const product = result.rows[0];

        // If image_url is provided, update primary image
        if (image_url !== undefined) {
            try {
                // Remove existing primary images
                await db.query(
                    'UPDATE product_images SET is_primary = false WHERE product_id = $1',
                    [id]
                );
                if (image_url && image_url.trim() !== '') {
                    // Check if image already exists
                    const existingImage = await db.query(
                        'SELECT id FROM product_images WHERE product_id = $1 AND image_url = $2',
                        [id, image_url]
                    );
                    if (existingImage.rows.length > 0) {
                        // Update existing image to primary
                        await db.query(
                            'UPDATE product_images SET is_primary = true WHERE id = $1',
                            [existingImage.rows[0].id]
                        );
                    } else {
                        // Insert new primary image
                        await db.query(
                            'INSERT INTO product_images (product_id, image_url, is_primary) VALUES ($1, $2, true)',
                            [id, image_url]
                        );
                    }
                }
            } catch (imgError) {
                console.error('Error updating product image:', imgError);
                // Continue even if image fails
            }
        }

        res.json({
            success: true,
            data: product
        });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   DELETE /api/products/:id
// @desc    Delete product (admin only)
// @access  Private/Admin
router.delete('/:id', [protect, authorize('admin')], async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   POST /api/products/:id/images
// @desc    Add product image (admin only)
// @access  Private/Admin
router.post('/:id/images', [
    protect,
    authorize('admin'),
    body('image_url').notEmpty().withMessage('Image URL is required'),
    body('is_primary').optional().isBoolean()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { id } = req.params;
        const { image_url, is_primary = false } = req.body;

        // Check if product exists
        const product = await db.query('SELECT id FROM products WHERE id = $1', [id]);
        if (product.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        // If setting as primary, unset other primary images
        if (is_primary) {
            await db.query(
                'UPDATE product_images SET is_primary = false WHERE product_id = $1',
                [id]
            );
        }

        // Insert image
        const result = await db.query(
            `INSERT INTO product_images (product_id, image_url, is_primary) 
             VALUES ($1, $2, $3) 
             RETURNING *`,
            [id, image_url, is_primary]
        );

        res.status(201).json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Add product image error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

module.exports = router;

