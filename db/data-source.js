"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dataSourceOptions = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("../src/users/user.entity");
const product_entity_1 = require("../src/products/product.entity");
const review_entity_1 = require("../src/reviews/review.entity");
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)({ path: ".env" });
exports.dataSourceOptions = {
    type: 'postgres',
    url: process.env.DATABASE_URL,
    entities: [user_entity_1.User, product_entity_1.Product, review_entity_1.Review],
    migrations: ["dist/db/migrations/*.js"],
};
const dataSource = new typeorm_1.DataSource(exports.dataSourceOptions);
exports.default = dataSource;
//# sourceMappingURL=data-source.js.map