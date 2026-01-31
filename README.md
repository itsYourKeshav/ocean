# Ocean API

A robust NestJS application designed for managing educational content including Courses, Categories, and SubCategories. This project utilizes MongoDB for data persistence and provides a comprehensive Swagger API documentation.

## Table of Contents
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Running the Application](#running-the-application)
- [Seeding Data](#seeding-data)
- [API Documentation](#api-documentation)
- [Architecture & DFD](#architecture--dfd)

---

## Installation

1.  **Clone the repository** (if you haven't already).
2.  **Install dependencies**:
    ```bash
    npm install
    ```

## Environment Setup

1.  Create a `.env` file in the root directory.
2.  You can use `.env.example` as a reference.
    ```bash
    cp .env.example .env
    ```
3.  Ensure your `.env` contains the following variables:
    ```env
    MONGO_URI=mongodb://localhost:27017/ocean
    PORT=3000
    ```
    *Note: Make sure your MongoDB instance is running locally on port 27017 or update the URI accordingly.*

## Running the Application

### Development Mode
To start the application in development mode with hot-reloading:
```bash
npm run start:dev
```

### Production Mode
To build and start for production:
```bash
npm run build
npm run start:prod
```

## Seeding Data

To populate the database with initial verification data (Categories, SubCategories, and Courses), run the verification script. This script acts as a seeder and checks for relationship integrity.

```bash
npx ts-node scripts/verify.ts
```

*This will create sample categories, sub-categories, and courses, and verify validation rules.*

## API Documentation

The application is integrated with **Swagger UI** for interactive API exploration.

1.  Start the application (`npm run start:dev`).
2.  Open your browser and navigate to:
    **[http://localhost:3000/api](http://localhost:3000/api)**

---

## Architecture & DFD

### Technical Stack
*   **Framework**: NestJS (Node.js)
*   **Database**: MongoDB (via Mongoose)
*   **Documentation**: Swagger (OpenAPI)
*   **Language**: TypeScript

### Modules
The application uses a Modular Monolith architecture pattern:
*   **AppModule**: The root module that orchestrates everything.
*   **CategoryModule**: Manages course categories.
*   **SubCategoryModule**: Manages sub-categories linked to parent categories.
*   **CourseModule**: Manages courses, linked to specific categories and sub-categories.
*   **CommonModule**: Contains shared utilities, filters (Exception Handling), and interceptors (Response Transformation).

### Data Flow Diagram (DFD)

The following diagram illustrates the flow of data from the User through the API components to the Database.

```mermaid
graph TD
    User([User / Client])
    
    subgraph "Presentation Layer (Controllers)"
        CC[Category Controller]
        SCC[SubCategory Controller]
        CRC[Course Controller]
    end
    
    subgraph "Business Logic Layer (Services)"
        CS[Category Service]
        SCS[SubCategory Service]
        CRS[Course Service]
    end
    
    subgraph "Data Access Layer (Mongoose Models)"
        CM[Category Model]
        SCM[SubCategory Model]
        CRM[Course Model]
    end
    
    subgraph "Database"
        DB[(MongoDB)]
    end

    %% Flow
    User -->|HTTP Request / JSON| CC
    User -->|HTTP Request / JSON| SCC
    User -->|HTTP Request / JSON| CRC

    CC -->|DTO| CS
    SCC -->|DTO| SCS
    CRC -->|DTO| CRS

    CS -->|Schema Validation| CM
    SCS -->|Schema Validation| SCM
    CRS -->|Schema Validation| CRM

    CM <-->|Read/Write| DB
    SCM <-->|Read/Write| DB
    CRM <-->|Read/Write| DB
```

#### Flow Description
1.  **Request**: The User sends an HTTP request (GET, POST, etc.) to a specific **Controller** endpoint (e.g., `/categories`).
2.  **Validation**: NestJS Pipes validate the incoming data (DTOs).
3.  **Processing**: The Controller delegates the task to the corresponding **Service**.
4.  **Data Access**: The Service uses the **Mongoose Model** to interact with **MongoDB**.
5.  **Response**: The data is returned back up the chain, transformed by Interceptors, and sent to the User as a standard JSON response.
