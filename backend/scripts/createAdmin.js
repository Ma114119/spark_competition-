require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('../config/database');

const createAdmin = async () => {
    try {
        console.log('\n🔄 Creating admin user...\n');

        const adminData = {
            first_name: 'Muhammad',
            last_name: 'Anas',
            email: 'anas@gmail.com',
            password: 'anas1234',
            role: 'admin'
        };

        // Check if admin already exists
        const existingAdmin = await db.query(
            'SELECT id FROM users WHERE email = $1',
            [adminData.email]
        );

        if (existingAdmin.rows.length > 0) {
            console.log('⚠️  Admin user already exists!');
            console.log(`   Email: ${adminData.email}`);
            console.log('   Updating password...\n');

            // Update password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(adminData.password, salt);

            await db.query(
                'UPDATE users SET password = $1, role = $2 WHERE email = $3',
                [hashedPassword, adminData.role, adminData.email]
            );

            console.log('✅ Admin password updated successfully!\n');
            process.exit(0);
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(adminData.password, salt);

        // Create admin user
        const result = await db.query(
            `INSERT INTO users (first_name, last_name, email, password, role) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, email, first_name, last_name, role`,
            [adminData.first_name, adminData.last_name, adminData.email, hashedPassword, adminData.role]
        );

        const admin = result.rows[0];

        console.log('✅ Admin user created successfully!\n');
        console.log('Admin Details:');
        console.log(`   ID: ${admin.id}`);
        console.log(`   Name: ${admin.first_name} ${admin.last_name}`);
        console.log(`   Email: ${admin.email}`);
        console.log(`   Role: ${admin.role}`);
        console.log(`   Password: ${adminData.password}\n`);
        console.log('🔐 You can now login with these credentials\n');

        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error creating admin user:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
};

createAdmin();

