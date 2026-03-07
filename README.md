# Aman Group Inventory Management System

A modern, high-performance web application for comprehensive inventory management, built for **Aman Group Ltd.** This system streamlines procurement, stock management, and user access control with a premium UI/UX.

## 🚀 Technology Stack

- **Frontend**: Vue.js 3 (Composition API)
- **Build Tool**: Vite
- **State Management**: Pinia
- **UI Framework**: Element Plus
- **Styling**: Tailwind CSS & Vanilla CSS
- **HTTP Client**: Axios
- **Icons**: Element Plus Icons & SVG
- **Documentation**: Markdown

## 📦 Core Modules

### 1. User Access & Setup

- **Access Control**: Full Role-Based Access Control (RBAC) with granular permissions.
- **User Management**: Creation and mapping of users to companies and departments.
- **Organization Setup**:
  - Company Group & Company Lists
  - Department Lists
  - Approval Matrix configuration

### 2. Inventory Setup

- **Warehouse Management**:
  - Warehouse Type & Main Warehouse Lists
  - Location & Rack mapping within warehouses
- **Item Master**:
  - Item Category, Group, and Unit of Measurement (UoM)
  - Item Brand, Model, Color, Grade, Origin, Size, and Style
  - **Dynamic Item Creation**: A multi-tab, rapid-entry form with built-in modals for adding missing dependencies (Category, Group, etc.) on the fly.
- **Support Entities**:
  - Supplier Management
  - Financial Year Configuration
  - Currency Setup

### 3. Inventory Transactions (Flow)

1. **Purchase Requisition (PR)**: Internal requests for materials.
2. **Purchase Order (PO)**: Procurement orders with Terms & Conditions management.
3. **Material Received (MMR)**: Tracking received goods.
4. **Quality Certificate (QC)**: Quality inspection of received materials.
5. **Store Received (SR)**: Finalizing stock entry into the warehouse.
6. **Issue Requisition (IR)**: Internal stock issuance.

## ✨ Key Features

- **3-Level Nested Navigation**: Optimized sidebar/menubar with deep nesting (e.g., Inventory Setup -> Item -> Color List).
- **Rapid Entry Design**: Minimizes clicks by allowing sub-entity creation within main forms using Element Plus Dialogs.
- **Global Search & Filter**: Server-side pagination and real-time filtering for all list pages.
- **Responsive Layout**: Designed for both desktop and mobile efficiency.
- **Secure Navigation**: Route-level permission guards and component-level `v-can` directive.

## 🛠️ Development & Installation

### Prerequisites

- Node.js (v18+)
- npm or yarn

### Setup

1. Clone the repository:
   ```bash
   git clone [repository-url]
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Development Server:
   ```bash
   npm run dev
   ```
4. Build for Production:
   ```bash
   npm run build
   ```

## 📂 Project Structure

- `src/views`: Module-based UI components (inventory, user).
- `src/stores`: Pinia stores for state management (setup, auth).
- `src/router`: Route definitions and permission guards.
- `src/components`: Reusable UI elements (Menubar, Navbar).
- `src/assets`: Global styles and images.

---

© 2026 Aman Group Ltd. All rights reserved.
