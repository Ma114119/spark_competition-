const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const db = require('../config/database');

// Generate unique order number
const generateOrderNumber = () => {
    return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
};

// @route   POST /api/orders
// @desc    Create order from cart (customer)
// @access  Private
router.post('/', [
    protect,
    body('shipping_address').notEmpty().withMessage('Shipping address is required'),
    body('payment_method').notEmpty().withMessage('Payment method is required')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { shipping_address, payment_method, notes } = req.body;
        const user_id = req.user.id;

        // Get cart items
        const cartResult = await db.query(
            `SELECT c.id, c.quantity, c.product_id,
              p.name, p.price, p.sku, p.stock_quantity,
              (SELECT image_url FROM product_images WHERE product_id = p.id AND is_primary = true LIMIT 1) as image_url
       FROM cart c
       JOIN products p ON c.product_id = p.id
       WHERE c.user_id = $1 AND p.status = 'active'`,
            [user_id]
        );

        if (cartResult.rows.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Cart is empty'
            });
        }

        // Check stock availability and calculate totals
        let subtotal = 0;
        const orderItems = [];

        for (const item of cartResult.rows) {
            if (item.stock_quantity < item.quantity) {
                return res.status(400).json({
                    success: false,
                    error: `Insufficient stock for ${item.name}. Available: ${item.stock_quantity}`
                });
            }

            const itemSubtotal = parseFloat(item.price) * item.quantity;
            subtotal += itemSubtotal;

            orderItems.push({
                product_id: item.product_id,
                product_name: item.name,
                product_sku: item.sku,
                product_image_url: item.image_url,
                price: parseFloat(item.price),
                quantity: item.quantity,
                subtotal: itemSubtotal
            });
        }

        const tax_amount = subtotal * 0.1; // 10% tax
        const shipping_amount = 0; // Free shipping
        const discount_amount = 0;
        const total_amount = subtotal + tax_amount + shipping_amount - discount_amount;

        // Create order using transaction
        const orderResult = await db.transaction(async (client) => {
            // Create order
            const orderNumber = generateOrderNumber();
            const orderInsert = await client.query(
                `INSERT INTO orders (order_number, user_id, status, payment_status, payment_method, 
         subtotal, tax_amount, shipping_amount, discount_amount, total_amount, notes)
         VALUES ($1, $2, 'pending', 'paid', $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
                [orderNumber, user_id, payment_method, subtotal, tax_amount, shipping_amount, discount_amount, total_amount, notes || null]
            );

            const order = orderInsert.rows[0];

            // Store shipping address in notes
            if (shipping_address) {
                await client.query(
                    'UPDATE orders SET notes = COALESCE(notes || E\'\\n\\nShipping Address: \', \'Shipping Address: \') || $1 WHERE id = $2',
                    [shipping_address, order.id]
                );
            }

            // Create order items and update stock
            for (const item of orderItems) {
                // Insert order item
                await client.query(
                    `INSERT INTO order_items (order_id, product_id, product_name, product_sku, product_image_url, price, quantity, subtotal)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
                    [order.id, item.product_id, item.product_name, item.product_sku, item.product_image_url, item.price, item.quantity, item.subtotal]
                );

                // Update product stock
                await client.query(
                    'UPDATE products SET stock_quantity = stock_quantity - $1, sales_count = sales_count + $1 WHERE id = $2',
                    [item.quantity, item.product_id]
                );
            }

            // Clear cart
            await client.query('DELETE FROM cart WHERE user_id = $1', [user_id]);

            return order;
        });

        res.status(201).json({
            success: true,
            data: orderResult,
            message: 'Order placed successfully'
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   GET /api/orders
// @desc    Get user's orders (customer) or all orders (admin)
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const { status } = req.query;
        const offset = (page - 1) * limit;
        const isAdmin = req.user.role === 'admin';

        let query = `
      SELECT o.*, 
             u.first_name, u.last_name, u.email,
             COUNT(oi.id) as item_count
      FROM orders o
      JOIN users u ON o.user_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE 1=1
    `;
        const params = [];
        let paramCount = 0;

        if (!isAdmin) {
            paramCount++;
            query += ` AND o.user_id = $${paramCount}`;
            params.push(req.user.id);
        }

        if (status && status !== 'all') {
            paramCount++;
            query += ` AND o.status = $${paramCount}`;
            params.push(status);
        }

        paramCount++;
        query += ` GROUP BY o.id, u.first_name, u.last_name, u.email ORDER BY o.created_at DESC LIMIT $${paramCount}`;
        params.push(limit);

        paramCount++;
        query += ` OFFSET $${paramCount}`;
        params.push(offset);

        const result = await db.query(query, params);

        // Get order items for each order
        for (const order of result.rows) {
            const itemsResult = await db.query(
                'SELECT * FROM order_items WHERE order_id = $1',
                [order.id]
            );
            order.items = itemsResult.rows;

            // Extract shipping address from notes if present
            if (order.notes && order.notes.includes('Shipping Address:')) {
                const addressMatch = order.notes.match(/Shipping Address:\s*(.+)/);
                if (addressMatch) {
                    order.shipping_address = addressMatch[1].trim();
                }
            }
        }

        // Get total count
        let countQuery = 'SELECT COUNT(DISTINCT o.id) FROM orders o WHERE 1=1';
        const countParams = [];
        let countParamCount = 0;

        if (!isAdmin) {
            countParamCount++;
            countQuery += ` AND o.user_id = $${countParamCount}`;
            countParams.push(req.user.id);
        }

        if (status) {
            countParamCount++;
            countQuery += ` AND o.status = $${countParamCount}`;
            countParams.push(status);
        }

        const countResult = await db.query(countQuery, countParams);
        const total = parseInt(countResult.rows[0].count);

        res.json({
            success: true,
            data: result.rows,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const { id } = req.params;
        const isAdmin = req.user.role === 'admin';

        let query = `
      SELECT o.*, u.first_name, u.last_name, u.email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = $1
    `;
        const params = [id];

        if (!isAdmin) {
            query += ` AND o.user_id = $2`;
            params.push(req.user.id);
        }

        const result = await db.query(query, params);

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        const order = result.rows[0];

        // Get order items
        const itemsResult = await db.query(
            'SELECT * FROM order_items WHERE order_id = $1',
            [id]
        );
        order.items = itemsResult.rows;

        // Extract shipping address from notes if present
        if (order.notes && order.notes.includes('Shipping Address:')) {
            const addressMatch = order.notes.match(/Shipping Address:\s*(.+)/);
            if (addressMatch) {
                order.shipping_address = addressMatch[1].trim();
            }
        }

        res.json({
            success: true,
            data: order
        });
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status (admin only)
// @access  Private/Admin
router.put('/:id/status', [
    protect,
    authorize('admin'),
    body('status').isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'])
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
        const { status } = req.body;

        const updateFields = ['status = $1'];
        const updateValues = [status];
        let paramCount = 1;

        if (status === 'shipped') {
            paramCount++;
            updateFields.push(`shipped_at = NOW()`);
        }

        if (status === 'delivered') {
            paramCount++;
            updateFields.push(`delivered_at = NOW()`);
        }

        const result = await db.query(
            `UPDATE orders SET ${updateFields.join(', ')}, updated_at = NOW() WHERE id = $${paramCount + 1} RETURNING *`,
            [...updateValues, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Order not found'
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({
            success: false,
            error: 'Server error'
        });
    }
});

module.exports = router;

