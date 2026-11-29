# PochitaBakery

PochitaBakery is a web application for customizing cakes, placing orders, and managing existing orders. The project uses a static JavaScript frontend and a Java backend that stores information in SQLite.

## Technologies

- HTML, CSS, and JavaScript frontend without frameworks.
- Java backend using the HTTP server included in the JDK.
- SQLite for storing clients and orders.
- JDBC and SQLite JDBC for data access.
- Gson for converting Java objects and JSON requests.

## Overview

The application offers three sections:

1. **Home:** introduces the bakery and provides shortcuts to the order form or order management.
2. **New Order:** allows users to configure a cake and register a new or existing client.
3. **Manage Order:** allows users to find, review, and delete orders or clients.

The application does not use browser sessions or persistent browser storage. The displayed data comes from the backend and is stored in `Backend/data/pochita.db`.

```text
Browser
  -> frontend/index.html
  -> Frontend JavaScript
  -> HTTP at http://localhost:8080
  -> PochitaController
  -> PochitaBakery
  -> PochitaRepository
  -> SQLite
```

## Running the Project

### Requirements

- JDK 17 or later.
- The dependencies in `lib/`: Gson and SQLite JDBC.

### 1. Compile and run the backend

From PowerShell, run the following commands at the project root:

```powershell
$files = Get-ChildItem Backend -Filter *.java -Recurse | ForEach-Object FullName
javac -cp "lib/*" -d out $files
java -cp "out;lib/*" controller.PochitaController
```

The server will be available at `http://localhost:8080`.

### 2. Run the frontend

Open `frontend/index.html` in a browser or serve the `frontend` folder with a local server. The frontend is configured to communicate with `http://localhost:8080`.

## Project Structure

```text
PochitaBakery/
├── Backend/
│   ├── controller/
│   ├── data/
│   ├── model/
│   ├── repository/
│   └── service/
├── frontend/
│   ├── assets/
│   ├── api.js
│   ├── app.js
│   ├── catalog.js
│   ├── index.html
│   ├── preview.js
│   └── styles.css
└── lib/
```

## Frontend

### `frontend/index.html`

The main page. It contains the basic document structure and loads the scripts in the required order: API, catalog, cake preview, and application.

### `frontend/api.js`

Centralizes communication with the backend using `fetch()`. It defines the API base URL and operations for creating, finding, and deleting orders or clients. It also converts failed responses into readable error messages.

### `frontend/catalog.js`

Contains the available cake options and their reference prices. It defines flavors, covers, toppings, shapes, sizes, and floors. It also includes helpers for finding visible option labels and calculating an estimate.

### `frontend/preview.js`

Generates a visual cake preview using SVG. The illustration changes according to the selected flavor, cover, toppings, shape, size, and number of floors.

### `frontend/app.js`

Controls navigation and every application view. It builds the home page, order form, confirmation screen, and management page. It also validates basic fields, updates the estimate and preview, and displays results or errors.

### `frontend/styles.css`

Defines the complete visual design: colors, typography, navigation, buttons, forms, panels, cake preview, messages, and responsive behavior for small screens.

### `frontend/assets/pastel.jpg`

The main image displayed on the home page.

## Frontend Flow

```text
index.html
  -> app.js creates the views
  -> catalog.js provides the options
  -> preview.js draws the cake
  -> api.js sends the request
  -> the backend responds
  -> app.js displays the confirmation or requested data
```

### Creating an Order

The user selects the cake options, a delivery date, and a client type:

- **New client:** the form requests a name and phone number.
- **Existing client:** the form requests the client ID returned by a previous order.

Before submission, the frontend calculates an estimate and shows a live cake preview. The official final price is calculated by the backend.

### Finding an Order

The user enters an order ID and the frontend sends `GET /orders/{id}`. If the order exists, the interface shows the client, cake, delivery date, and total price.

### Deleting Orders or Clients

Management operations require confirmation. Deleting an order uses `DELETE /orders/{id}`. Deleting a client uses `DELETE /clients/{id}` and also removes that client's orders.

## Backend

### `PochitaController`

The server entry point. It starts the API on port `8080`, handles routes, enables CORS, and converts errors into JSON responses.

### DTOs

- `CreateOrderRequest` represents the request body used to create an order.
- `OrderResponse` represents the complete JSON response returned for an order.

### `PochitaBakery`

Contains the main application logic. It validates client data, finds or registers clients, and manages order searches and deletions.

### `PochitaRepository`

Handles SQLite persistence through JDBC and prepared statements.

### Models

- `Client` represents a client.
- `Cake` represents the cake configuration and calculates its price.
- `Order` connects a client with a cake and a delivery date.
- `NotFoundException` represents resources that do not exist.
- `prueba` is an auxiliary query class.

## HTTP API

| Method | Route | Description |
|---|---|---|
| `POST` | `/orders` | Creates an order and returns the created order. |
| `GET` | `/orders/{id}` | Gets an order by ID. |
| `DELETE` | `/orders/{id}` | Deletes an order. |
| `DELETE` | `/clients/{id}` | Deletes a client and their orders. |
| `OPTIONS` | Any route | Responds to CORS preflight requests. |

Successful responses use status codes `200`, `201`, or `204`. Invalid requests may return `400`, missing resources return `404`, and internal errors return `500`.

## Persistence

`Backend/data/schema.sql` defines two tables:

- `clients`: stores the ID, name, and phone number. The name-phone combination is unique.
- `orders`: stores the cake options, delivery date, and relationship to the client.

`Backend/data/pochita.db` contains the current application data. Every connection enables SQLite foreign keys.

## General Order Flow

1. The user completes the frontend form.
2. `app.js` builds the request body.
3. `api.js` sends `POST /orders`.
4. `PochitaController` converts the received JSON.
5. `PochitaBakery` finds or creates the client and builds the cake.
6. `PochitaRepository` saves the order in SQLite.
7. The backend returns the complete order with IDs and the calculated price.
8. `app.js` displays a confirmation with the order and client IDs.
