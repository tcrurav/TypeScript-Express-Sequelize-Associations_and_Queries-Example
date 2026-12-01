'use strict';

const bcrypt = require("bcryptjs");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const password = process.env.SEED_ADMIN_PASSWORD || "mysecret";
    const passwordBytes = Buffer.byteLength(password, "utf8");
    if (process.env.NODE_ENV === "production" && (passwordBytes < 16 || passwordBytes > 72)) {
      throw new Error("Set SEED_ADMIN_PASSWORD to a password of 16-72 bytes in production");
    }
    const now = new Date();
    await queryInterface.bulkInsert('users', [{
      id: 1,
      username: "tiburcio",
      password_hash: await bcrypt.hash(password, 12),
      created_at: now,
      updated_at: now
    }], {});

    // Synchronize PostgreSQL autoincrement
    if (queryInterface.sequelize.getDialect() === "postgres") {
      await queryInterface.sequelize.query(`
        SELECT setval(
          pg_get_serial_sequence('public.users', 'id'),
          COALESCE((SELECT MAX(id) FROM public.users), 0) + 1,
          false
        );
      `);
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', { id: [1] });
  }
};
