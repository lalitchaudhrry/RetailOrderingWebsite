# SpringBites

A full stack food ordering site: a React shop with 3D food models, and a Spring Boot API with login, cart, stock and orders.

![The SpringBites home page: a paper bag torn open, with a pizza of eight different slices inside](docs/home.jpg)

## Built with

| Layer      | Technology                                             |
| ---------- | ------------------------------------------------------ |
| Frontend   | React 19, React Router, Vite, Three.js                 |
| Backend    | Java 17, Spring Boot 3.5, Spring Security, JWT         |
| Database   | MySQL 8 with Spring Data JPA (Hibernate)               |
| Tests      | JUnit 5, MockMvc, H2                                   |
| Deployment | Docker, AWS EC2 and API Gateway (CloudFormation)       |

## What it does

- Anyone can browse, search and filter the menu, and turn the food models in 3D
- Customers register, log in, keep a cart, place orders and follow their status
- Admins manage products and stock, and update order status

## Run it on your computer

You need Java 17 or newer, Node 22 or newer, and MySQL running on port 3306.

**Backend.** Open the project folder in IntelliJ. In *Run > Edit Configurations*, add these environment variables to `SpringbitesBackendApplication`:

```
DB_PASSWORD=<your MySQL root password>;ADMIN_EMAIL=admin@springbites.test;ADMIN_PASSWORD=<choose one>
```

Run it. It starts on http://localhost:8089, creates the `springbites` database and fills in the menu.

If you ran an older version of this project, first drop the old `springbites` database, because its tables don't match the new code. This deletes the data in it.

**Frontend.** Open the `frontend` folder in VS Code and run this in its terminal:

```bash
npm install
npm run dev
```

Open http://localhost:5173. Vite passes every `/api` call on to Spring Boot.

**Tests.** `mvnw.cmd test` on Windows, `./mvnw test` elsewhere. They use an in-memory database, so MySQL isn't needed.

**Everything in Docker.** Copy `.env.example` to `.env`, fill it in, run `docker compose up -d --build` and open http://localhost.

## API

Interactive docs are at `/swagger-ui.html` while the backend runs. Send the token from login as `Authorization: Bearer <token>`.

| Who       | Method and path                                  | What it does                     |
| --------- | ------------------------------------------------ | -------------------------------- |
| Anyone    | `POST /api/auth/register`, `POST /api/auth/login` | Returns a JWT                   |
| Anyone    | `GET /api/products`, `/api/products/{id}`        | The menu                         |
| Anyone    | `GET /api/categories`, `/api/brands`             | Menu sections and brands         |
| Customer  | `GET /api/cart`, `POST /api/cart/add`            | Read the cart, add to it         |
| Customer  | `PUT` or `DELETE /api/cart/items/{productId}`    | Change quantity, remove          |
| Customer  | `DELETE /api/cart/clear`                         | Empty the cart                   |
| Customer  | `POST /api/orders`, `GET /api/orders`            | Place an order, see own orders   |
| Admin     | `POST /api/admin/products`                       | Add a product                    |
| Admin     | `PUT` or `DELETE /api/admin/products/{id}`       | Change or remove a product       |
| Admin     | `POST /api/admin/categories`, `/api/admin/brands` | Add a category or brand         |
| Admin     | `GET /api/admin/orders`, `PUT /api/admin/orders/{id}/status` | Manage orders        |

Errors always look like `{"error": "message"}`.

## How the code is organised

```
src/main/java/com/springbites
  controller/   URLs and request checks
  service/      business rules and transactions
  repository/   database queries
  entity/       database tables
  dto/          what the API receives and returns
  security/     reads and checks the JWT
  config/       access rules, first-run menu
  exception/    turns exceptions into error responses
frontend/src
  api.js        the only file that calls the backend
  store.jsx     login, cart and messages shared by all pages
  pages/        one file per page
  three/        the 3D models
deploy/         AWS template and steps
```

## Known limits

- It is a demo: there is no payment and nothing is delivered
- A JWT stays valid for 24 hours, so logging out or removing an admin's role doesn't cancel a token already issued
- There is no limit on repeated login attempts yet

## Contributors

* Lalit — Security & Platform (Login and Register)
* Aditi — Cart & Orders
* Ayushi- Catalog Module
