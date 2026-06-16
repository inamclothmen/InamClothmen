# INAM Collection

A premium Shopify Headless eCommerce platform built with React, Vite, and Shopify Storefront API.

## Overview

INAM Collection is a modern fashion and fabric eCommerce website designed for premium menswear collections. The project uses a Shopify Headless architecture, allowing complete control over the frontend experience while leveraging Shopify for product management, customer accounts, collections, checkout, and order processing.

## Features

### Customer Features

* Customer Registration & Login
* Forgot Password
* Customer Dashboard
* Profile Management
* Address Management
* Wishlist
* Persistent Shopping Cart
* Shopify Checkout Integration
* Product Search
* Collection Browsing
* Product Detail Pages
* Responsive Mobile Experience

### Product & Collection Features

* White Collection
* Boutique Work
* New Arrivals
* Sale / Discount
* Plain Cotton
* Embroidered Cotton
* Plain Boski
* Embroidered Boski
* Plain Wash & Wear
* Embroidered Wash & Wear
* All Season Fabrics
* Premium Suiting
* Ihrams

### Shopify Headless Integration

* Shopify Storefront API
* Customer Authentication
* Product Fetching
* Collection Fetching
* Cart Management
* Customer Profile Updates
* Customer Address Management
* Checkout Integration

## Tech Stack

### Frontend

* React
* Vite
* TypeScript
* JavaScript
* Tailwind CSS
* Framer Motion

### Backend Services

* Shopify Storefront API
* Shopify Customer API
* GraphQL

## Installation

Clone the repository:

```bash
git clone https://github.com/your-username/Inam_Collection.git
```

Install dependencies:

```bash
npm install
```

Create a `.env` file:

```env
VITE_SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
VITE_SHOPIFY_STOREFRONT_TOKEN=your_storefront_access_token
```

Run development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

## Project Structure

```text
src/
├── components/
├── hooks/
├── services/
├── context/
├── lib/
├── assets/
├── config/
├── utils/
└── App.tsx
```

## Performance Optimizations

* Route Based Code Splitting
* React Lazy Loading
* Suspense Boundaries
* Image Lazy Loading
* Shopify Image Optimization
* Bundle Splitting
* Request Deduplication
* Search Debouncing
* Progressive Rendering

## Customer Data Isolation

Each authenticated customer maintains:

* Independent Profile
* Independent Address Book
* Independent Wishlist
* Independent Cart Session

## Deployment

The project can be deployed on:

* Vercel
* Netlify
* Cloudflare Pages
* AWS Amplify

## License

This project is intended for INAM Collection and its authorized developers.

## Author

Developed by Aamir Choudhary

GitHub:
https://github.com/aamirchoudhary493-sudo
