const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const db = require('../config/database');

// @route   POST /api/reviews
// @desc    Create review (customer only)
// @access  Private
router.post('/', [
    protect,
    body('product_id').isInt().withMessage('Product ID is required'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { product_id, rating, comment } = req.body;
        const user_id = req.user.id;

        // Check if user already reviewed this product
        const existingReview = await db.query(
            'SELECT id FROM reviews WHERE user_id = $1 AND product_id = $2',
            [user_id, product_id]
        );

        if (existingReview.rows.length > 0) {
            return res.status(400).json({
                success: false,
                error: 'You have already reviewed this product'
            });
        }

        // Check if product exists
        const product = await db.query('SELECT id FROM products WHERE id = $1', [product_id]);
        if (product.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Product not found'
            });
        }

        // Create review (admin approval required - status = 'pending')
        const result = await db.query(
            `INSERT INTO reviews (user_id, product_id, rating, comment, status) 
       VALUES ($1, $2, $3, $4, 'pending') 
       RETURNING *`,
            [user_id, product_id, rating, comment || null]
        );

        res.status(201).json({
            success: true,
            data: result.rows[0],
            message: 'Review submitted successfully. It will be visible after admin approval.'
        });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   GET /api/reviews/product/:productId
// @desc    Get reviews for a product (public, only approved)
// @access  Public
router.get('/product/:productId', async (req, res) => {
    try {
        const { productId } = req.params;

        const result = await db.query(
            `SELECT r.*, u.first_name, u.last_name, u.email 
       FROM reviews r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.product_id = $1 AND r.status = 'approved' 
       ORDER BY r.created_at DESC`,
            [productId]
        );

        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Get reviews error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   GET /api/reviews/pending
// @desc    Get pending reviews (admin only)
// @access  Private/Admin
router.get('/pending', [protect, authorize('admin')], async (req, res) => {
    try {
        const result = await db.query(
            `SELECT r.*, u.first_name, u.last_name, u.email, p.name as product_name 
       FROM reviews r 
       JOIN users u ON r.user_id = u.id 
       JOIN products p ON r.product_id = p.id 
       WHERE r.status = 'pending' 
       ORDER BY r.created_at DESC`
        );

        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error('Get pending reviews error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   GET /api/reviews/admin
// @desc    Get all reviews grouped by product (admin only)
// @access  Private/Admin
router.get('/admin', [protect, authorize('admin')], async (req, res) => {
    try {
        const result = await db.query(
            `SELECT 
                r.*, 
                u.first_name, 
                u.last_name, 
                u.email,
                p.id as product_id,
                p.name as product_name,
                p.slug as product_slug
            FROM reviews r 
            JOIN users u ON r.user_id = u.id 
            JOIN products p ON r.product_id = p.id 
            ORDER BY p.name ASC, r.created_at DESC`
        );

        // Group reviews by product
        const reviewsByProduct = {};
        result.rows.forEach(review => {
            const productId = review.product_id;
            if (!reviewsByProduct[productId]) {
                reviewsByProduct[productId] = {
                    product_id: productId,
                    product_name: review.product_name,
                    product_slug: review.product_slug,
                    reviews: []
                };
            }
            reviewsByProduct[productId].reviews.push(review);
        });

        res.json({
            success: true,
            data: Object.values(reviewsByProduct)
        });
    } catch (error) {
        console.error('Get all reviews error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   PUT /api/reviews/:id/approve
// @desc    Approve review (admin only)
// @access  Private/Admin
router.put('/:id/approve', [protect, authorize('admin')], async (req, res) => {
    try {
        const { id } = req.params;

        const reviewResult = await db.query(
            'UPDATE reviews SET status = $1 WHERE id = $2 RETURNING *',
            ['approved', id]
        );

        if (reviewResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Review not found'
            });
        }

        res.json({
            success: true,
            data: reviewResult.rows[0]
        });
    } catch (error) {
        console.error('Approve review error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   PUT /api/reviews/:id/reject
// @desc    Reject review (admin only)
// @access  Private/Admin
router.put('/:id/reject', [protect, authorize('admin')], async (req, res) => {
    try {
        const { id } = req.params;

        const reviewResult = await db.query(
            'UPDATE reviews SET status = $1 WHERE id = $2 RETURNING *',
            ['rejected', id]
        );

        if (reviewResult.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Review not found'
            });
        }

        res.json({
            success: true,
            data: reviewResult.rows[0]
        });
    } catch (error) {
        console.error('Reject review error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

module.exports = router;
