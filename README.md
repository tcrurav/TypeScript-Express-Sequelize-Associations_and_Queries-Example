# Bicycle Shop

Web Application Example for educational purposes. 

It contains:
* Frontend:
    - built with React + tailwind CSS + headless UI. 
    - Connects to the backend via REST API, using basic and token bearer authentication.
    - It has a simple UI for login, registration, and CRUD operations for bicycles and their brands.
    - An image upload feature for bicycles using multipart/form-data.
* Backend:
    - Built with Node.js + Express + Sequelize + PostgreSQL. 
    - It provides REST API endpoints for the frontend.
    - Basic Authentication for login and registration
    - Token Bearer Authentication for protected endpoints.
    - Middleware for Role-Based Access Control (RBAC) to manage user permissions.
    - Multer middleware for handling image uploads. Publicly accessible images are stored in the backend's public/images folder.
    - End-points with BRUNO
    - 7 tables: users, bicycles, brands, bicycle_details, customers, orders and order_items.
    - Sequelize migrations and seeders for database initialization.
    - Sequelize models for each table with relationships.
    - Sequelize queries for CRUD operations, and eager loading for related data.

## Running with Docker Compose

### 1. Configure the environment

From the project root, copy `.env.example` to `.env`. If `.env` already exists, edit it in place.
Generate a different strong, random value for each of `JWT_SECRET`, `SESSION_SECRET`, and `DB_PASSWORD`. Keep `.env` out of version control.

### 2. Build and start the application

For the first run, execute these commands in order from the project root. They build the images, wait for PostgreSQL to be ready, apply the migrations, load the initial data, and start all services.

```sh
docker compose build
docker compose up -d --wait db
docker compose run --rm backend npm run db:migrate
docker compose run --rm backend npm run db:seed
docker compose up -d
```

### 3. Open the application

With the default settings, open [http://localhost](http://localhost).

For HTTPS in production, point your domain to the server and make sure ports 80 and 443 are publicly accessible. In `.env`, replace `SITE_ADDRESS=:80` with your domain, for example `SITE_ADDRESS=shop.example.com`. Run `docker compose up -d` to apply the change. Caddy manages HTTPS automatically. In this example, the application is available at `https://shop.example.com`.

## Getting Started

These instructions will get you a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

You need a working environment with:
* [Git](https://git-scm.com) - You can install it from https://git-scm.com/downloads.
* [Node](https://nodejs.org) - Install node.js from https://nodejs.org/es/download/. It's advisable to install the LTS version.
* [VS Code](https://code.visualstudio.com/download) - Install Visual Studio Code from https://code.visualstudio.com/download/. It's advisable to install the LTS version.
* [PostgreSQL](https://www.postgresql.org/download/) - Install PostgreSQL from https://www.postgresql.org/download/. It's advisable to install the LTS version.
* [BRUNO](https://www.usebruno.com/download) - Install BRUNO from https://www.usebruno.com/download/. It's advisable to install the LTS version.

### Installing

Clone this project:

```
git clone https://github.com/tcrurav/TypeScript-Express-Sequelize-Associations_and_Queries-Example.git
```

Now install all dependencies.

```
cd TypeScript-Express-Sequelize-Associations_and_Queries-Example/frontend
npm ci
cd ../backend
npm ci
```

Edit backend/.env.development to set the database connection parameters.

Copy the frontend/.env.example file to frontend/.env and edit it to set the backend url. (the default is http://localhost:3000/api)

```
cp .env.example .env
```

Create a new database in PostgreSQL called ```bicycle_shop``` and run the migrations and seeders to initialize the database.

```
cd ../backend
npm run db:migrate
npm run db:seed
```

Run the project to see the resulting page:

```
cd backend
npm run dev
cd ../frontend
npm run dev
```

You can now access the frontend at http://localhost:5173 and the backend at http://localhost:3000/api.

Enjoy! 

## ER Diagram

```mermaid
erDiagram
    Brand ||--o{ Bicycle : has
    Bicycle ||--o| BicycleDetail : has
    Customer ||--o{ Order : has
    Order ||--o{ OrderItem : has
    Bicycle ||--o{ OrderItem : has
    User ||--o{ UserRole : has
    Role ||--o{ UserRole : has
    Role ||--o{ RolePermission : has
    Permission ||--o{ RolePermission : has

    Brand {
        number id PK
        string name
    }

    Bicycle {
        number id PK
        number brandId FK
        string model
        string description
        number price
        number stock
        string fileName
    }

    BicycleDetail {
        number id PK
        number bicycleId FK
        string frameMaterial
        string wheelSize
        string weight
        string suspension
    }

    Customer {
        number id PK
        string name
        string email
    }

    Order {
        number id PK
        number customerId FK
        datetime orderDate
        string status
    }

    OrderItem {
        number id PK
        number orderId FK
        number bicycleId FK
        number quantity
        number unitPrice
    }

    User {
        number id PK
        string username
        string passwordHash
    }

    Role {
        number id PK
        string name
    }
    
    UserRole {
        number userId FK
        number roleId FK
    }

    Permission {
        number id PK
        string name
    }

    RolePermission {
        number roleId FK
        number permissionId FK
    }
```

## RBAC (Role-Based Access Control)

The application implements Role-Based Access Control (RBAC) to manage user permissions.

Three roles are defined:

- **ADMIN**: Full access to the application.
- **MANAGER**: Can manage bicycles, inventory, and orders.
- **CUSTOMER**: Can browse bicycles and create and view their own orders.

### RBAC Permissions Matrix

| Permission | ADMIN | MANAGER | CUSTOMER |
|---|:---:|:---:|:---:|
| `bicycles:read` | ✅ | ✅ | ✅ |
| `bicycles:create` | ✅ | ✅ | ❌ |
| `bicycles:update` | ✅ | ✅ | ❌ |
| `bicycles:delete` | ✅ | ❌ | ❌ |
| `orders:read` | ✅ | ✅ | ✅* |
| `orders:create` | ✅ | ✅ | ✅ |
| `orders:update` | ✅ | ✅ | ❌ |
| `users:manage` | ✅ | ❌ | ❌ |
| `roles:manage` | ✅ | ❌ | ❌ |

**Notes:**

- `ADMIN` has all permissions.
- `MANAGER` can manage bicycles and orders but cannot delete bicycles or manage users and roles.
- `CUSTOMER` has limited permissions.
- (*) Customers will only view their own orders. This restriction requires an additional ownership check. Not implemented yet.
- Permissions are assigned to roles, and roles are assigned to users through many-to-many relationships.
- Authentication uses JWT Bearer Tokens, while authorization is enforced through RBAC middleware.
- The backend is responsible for enforcing permissions, regardless of frontend restrictions.

## Built With

* [Git](https://git-scm.com) - You can install it from https://git-scm.com/downloads.
* [Node](https://nodejs.org) - Install node.js from https://nodejs.org/es/download/. It's advisable to install the LTS version.
* [VS Code](https://code.visualstudio.com/download) - Install Visual Studio Code from https://code.visualstudio.com/download/. It's advisable to install the LTS version.
* [PostgreSQL](https://www.postgresql.org/download/) - Install PostgreSQL from https://www.postgresql.org/download/. It's advisable to install the LTS version.
* [pgAdmin](https://www.pgadmin.org/download/) - Install pgAdmin from https://www.pgadmin.org/download/. It's advisable to install the LTS version.
* [BRUNO](https://www.usebruno.com/download) - Install BRUNO from https://www.usebruno.com/download/. It's advisable to install the LTS version.
* [Vite](https://vite.dev/) - The Build Tool for the Web
* [React](https://reactjs.org/) - A JavaScript library for building user interfaces
* [Tailwind CSS](https://tailwindcss.com/) - A utility-first CSS framework for rapid UI development
* [Headless UI](https://headlessui.dev/) - Unstyled, fully accessible UI components, designed to integrate beautifully with Tailwind CSS
* [Express](https://expressjs.com/) - Fast, unopinionated, minimalist web framework for Node.js
* [Sequelize](https://sequelize.org/) - Sequelize is a promise-based Node.js ORM for Postgres, MySQL, MariaDB, SQLite and Microsoft SQL Server. It features solid transaction support, relations, eager and lazy loading, read replication and more.
* [Multer](https://www.npmjs.com/package/multer) - Multer is a node.js middleware for handling multipart/form-data, which is primarily used for uploading files.

## Acknowledgments

* https://gist.github.com/sc1f/12ad9c209a87678b49f4507abf458138. Pushing the contents of your dist folder to gh-pages.
* https://gist.github.com/PurpleBooth/109311bb0361f32d87a2. A very complete template for README.md files.
