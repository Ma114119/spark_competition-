const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const db = require('../config/database');

// @route   GET /api/cart
// @desc    Get user's cart
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const result = await db.query(
            `SELECT 
        c.id, c.quantity, c.created_at,
        p.id as product_id, p.name, p.price, p.slug, p.stock_quantity, p.status,
        (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as image
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = $1
       ORDER BY c.created_at DESC`,
            [req.user.id]
        );

    // Calculate totals
    const cartItems = result.rows.map(item => ({
      ...item,
      subtotal: parseFloat(item.price || 0) * item.quantity
    }));

    const total = cartItems.reduce((sum, item) => sum + item.subtotal, 0);

    res.json({
      success: true,
      data: cartItems || [],
      total: total.toFixed(2)
    });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   POST /api/cart
// @desc    Add item to cart
// @access  Private
router.post('/', [
    protect,
    body('product_id').isInt().withMessage('Product ID is required'),
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { product_id, quantity } = req.body;
        const user_id = req.user.id;

        // Check if product exists and is available
        const product = await db.query(
            'SELECT id, price, stock_quantity, status FROM products WHERE id = $1',
            [product_id]
        );

        if (product.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        if (product.rows[0].status !== 'active') {
            return res.status(400).json({
                success: false,
                error: 'Product is not available'
            });
        }

        if (product.rows[0].stock_quantity < quantity) {
            return res.status(400).json({
                success: false,
                error: 'Insufficient stock'
            });
        }

        // Check if item already in cart
        const existingItem = await db.query(
            'SELECT id, quantity FROM cart WHERE user_id = $1 AND product_id = $2',
            [user_id, product_id]
        );

        if (existingItem.rows.length > 0) {
            // Update quantity
            const newQuantity = existingItem.rows[0].quantity + quantity;
            if (newQuantity > product.rows[0].stock_quantity) {
                return res.status(400).json({
                    success: false,
                    error: 'Insufficient stock'
                });
            }

            const result = await db.query(
                'UPDATE cart SET quantity = $1 WHERE id = $2 RETURNING *',
                [newQuantity, existingItem.rows[0].id]
            );

            return res.json({
                success: true,
                data: result.rows[0],
                message: 'Cart updated'
            });
        }

        // Add new item
        const result = await db.query(
            'INSERT INTO cart (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *',
            [user_id, product_id, quantity]
        );

        res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Item added to cart'
        });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   PUT /api/cart/:id
// @desc    Update cart item quantity
// @access  Private
router.put('/:id', [
    protect,
    body('quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1')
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
        const { quantity } = req.body;

        // Check if cart item belongs to user
        const cartItem = await db.query(
            `SELECT c.*, p.stock_quantity 
       FROM cart c 
       JOIN products p ON c.product_id = p.id 
       WHERE c.id = $1 AND c.user_id = $2`,
            [id, req.user.id]
        );

        if (cartItem.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Cart item not found'
            });
        }

        if (quantity > cartItem.rows[0].stock_quantity) {
            return res.status(400).json({
                success: false,
                error: 'Insufficient stock'
            });
        }

        const result = await db.query(
            'UPDATE cart SET quantity = $1 WHERE id = $2 RETURNING *',
            [quantity, id]
        );

        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   DELETE /api/cart/:id
// @desc    Remove item from cart
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            'DELETE FROM cart WHERE id = $1 AND user_id = $2 RETURNING id',
            [id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Cart item not found'
            });
        }

        res.json({
            success: true,
            message: 'Item removed from cart'
        });
    } catch (error) {
        console.error('Delete cart error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   DELETE /api/cart
// @desc    Clear entire cart
// @access  Private
router.delete('/', protect, async (req, res) => {
    try {
        await db.query('DELETE FROM cart WHERE user_id = $1', [req.user.id]);

        res.json({
            success: true,
            message: 'Cart cleared'
        });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

module.exports = router;

