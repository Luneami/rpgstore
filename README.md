
# Magical Items Store

A store for magical items and enchanting.

Each item belongs to a category and can have enchantments assigned to it.

Enchantments can be either **bonus** or **non-bonus** enchantments:

- Bonus enchantments provide numerical bonuses.
- Non-bonus enchantments provide special properties.

Each enchantment has a price, which contributes to the item's total value.

## Database Collections

The application uses three main collections: Items, Enchantments and Categories.

### Items

- `_id`: Unique item identifier.
- `name`: Item name.
- `category`: Reference to a Category document.
- `enchantments`: Array of references to Enchantment documents.
- `imageFile`: Optional image filename.

### Enchantments

- `_id`: Unique enchantment identifier.
- `name`: Enchantment name.
- `category`: Array of references to Category documents.
- `bonus`: Boolean indicating whether the enchantment is a bonus.
- `price`: Cost of the enchantment.
- `imageFile`: Optional image filename.

### Categories

- `_id`: Unique category identifier.
- `name`: Category name.

## Input Validation

Free-text name fields, including item names and enchantment names, are validated using `express-validator`.

The validation rules use `.not().matches(/[<>]/)` to reject input containing HTML angle brackets (`<` and `>`).

This approach prevents HTML tags from being accepted in these name fields. Invalid input returns a `400 Bad Request` response with a descriptive validation error.

Other input fields are validated according to their expected types and formats, including prices and MongoDB ObjectIds.

## How to Run the Application

### 1. Configure Environment Variables

Create a `.env` file inside the `server/` directory.

Add the following variables:

```env
MONGO_URI=your_mongodb_connection_string
VITE_API_URL=http://localhost:3000
SESSION_SECRET=your_session_secret
CLIENT_ORIGIN=http://localhost:5173
```

### 2. Seed the Database

From the server directory, run:

```bash
npm run seed
```

### 3. Start the Server

From the server directory, run:

```bash
npm start
```

### 4. Start the Client

From the client directory, run:

```bash
npm run dev
```

## Application URLs

- **Client:** http://localhost:5173
- **API Server:** http://localhost:3000

## API Endpoints

### Items

| Method | Path | Description |
|---|---|---|
| GET | `/api/items` | Retrieves all items. |
| GET | `/api/items/:id` | Retrieves an individual item. |
| POST | `/api/items` | Creates a new item. |
| PUT | `/api/items/:id` | Updates an existing item. |
| DELETE | `/api/items/:id` | Deletes an item. |

### Enchantments

| Method | Path | Description |
|---|---|---|
| GET | `/api/enchantments` | Retrieves all enchantments. |
| GET | `/api/enchantments/:id` | Retrieves an individual enchantment. |
| POST | `/api/enchantments` | Creates an enchantment. |
| PUT | `/api/enchantments/:id` | Updates an existing enchantment. |
| DELETE | `/api/enchantments/:id` | Deletes an enchantment. |

### Categories

| Method | Path | Description |
|---|---|---|
| GET | `/api/categories` | Retrieves all categories. |
| GET | `/api/categories/:id` | Retrieves an individual category. |
| POST | `/api/categories` | Creates a category. |
| DELETE | `/api/categories/:id` | Deletes a category. |
