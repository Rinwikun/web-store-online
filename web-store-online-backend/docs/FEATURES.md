# Feature Specification

---

# FEATURE-001

## Master Category

### Status

Planned

### Priority

Critical

### Description

Master Category merupakan pusat pengelolaan seluruh kategori produk. Setiap produk harus memiliki kategori yang valid sebelum dapat dipublikasikan.

Master Category menjadi referensi utama seluruh modul yang membutuhkan informasi kategori.

---

## Objectives

- Mengelola kategori produk.
- Menjadi referensi Master Product.
- Mendukung struktur kategori bertingkat.
- Mempermudah pencarian produk.
- Menjaga konsistensi klasifikasi produk.

---

## User Roles

- Super Administrator
- Administrator

---

## Business Rules

- Category ID dibuat otomatis.
- Nama kategori wajib unik.
- Slug dibuat otomatis.
- Parent Category bersifat opsional.
- Kategori dapat diaktifkan atau dinonaktifkan.
- Produk hanya boleh menggunakan kategori yang aktif.
- Kategori yang masih digunakan produk tidak boleh dihapus.
- Soft Delete digunakan untuk menjaga integritas data.

---

## Data Structure

Identity

- Category ID
- Category Name
- Slug

Hierarchy

- Parent Category
- Level
- Path

Information

- Description
- Icon
- Image

Status

- Active
- Inactive

Metadata

- Created At
- Updated At

---

## Backend Components

- Model
- Repository
- Service
- Controller
- Routes
- Validators
- Generators
- Mappers
- Middleware
- Constants
- Errors

---

## REST API

POST /api/admin/master-categories

GET /api/admin/master-categories

GET /api/admin/master-categories/:id

PUT /api/admin/master-categories/:id

PATCH /api/admin/master-categories/:id

DELETE /api/admin/master-categories/:id

---

## Validation Rules

Category Name

- Required
- Minimum 3 karakter
- Maksimum 100 karakter
- Harus unik

Description

- Optional

Status

- Active
- Inactive

Parent Category

- Optional
- Harus kategori yang valid

---

## Dependencies

Tidak memiliki dependency.

Merupakan dependency untuk:

- Master Product
- Product Management
- Search
- Dashboard
- Report

---

## Acceptance Criteria

✓ CRUD berjalan.

✓ Validasi berjalan.

✓ Soft Delete berjalan.

✓ REST API berjalan.

✓ Error Handling berjalan.

✓ Unit Test berhasil.

✓ Integration Test berhasil.

---

# FEATURE-002

## Master Product

### Status

Completed

### Priority

Critical

### Description

Master Product merupakan sumber utama seluruh data produk dalam sistem. Seluruh modul lain menggunakan data dari Master Product.

---

## Objectives

- Menjadi Source of Truth seluruh produk.
- Mengelola data internal produk.
- Menyediakan data katalog publik.
- Menjadi referensi Inventory, Order, Dashboard, Search, dan Report.

---

## User Roles

- Super Administrator
- Administrator

---

## Business Rules

- Product ID otomatis.
- SKU otomatis.
- Slug otomatis.
- Secret Key otomatis.
- Produk wajib memiliki kategori.
- Produk dapat dinonaktifkan.
- Harga beli tidak boleh tampil ke publik.
- Secret Key tidak boleh tampil ke publik.

---

## Data Structure

Identity

- Product ID
- SKU
- Slug
- Secret Key

General

- Product Name
- Brand
- Category
- Description
- Specification

Pricing

- Purchase Price
- Selling Price
- Offer Price
- Minimum Offer Price

Inventory

- Stock
- Minimum Stock
- Maximum Stock

Shipping

- Weight
- Width
- Height
- Length

Metadata

- Created At
- Updated At

---

## Backend Components

- Model
- Repository
- Service
- Controller
- Routes
- Validators
- Generators
- Mappers
- Middleware
- Constants
- Errors

---

## REST API

POST /api/admin/master-products

GET /api/admin/master-products

GET /api/admin/master-products/:id

PUT /api/admin/master-products/:id

PATCH /api/admin/master-products/:id

DELETE /api/admin/master-products/:id

---

## Validation Rules

Product Name

- Required
- Unique

Purchase Price

- ≥ 0

Selling Price

- ≥ Purchase Price

Stock

- ≥ 0

Category

- Required

---

## Dependencies

Master Category

Secret Key Generator

Slug Generator

SKU Generator

Business ID Generator

---

## Acceptance Criteria

✓ CRUD berjalan.

✓ Generator berjalan.

✓ Validator berjalan.

✓ Repository berjalan.

✓ API berjalan.

✓ Error Handling berjalan.

✓ Testing berhasil.

---

# FEATURE-003

Authentication

Status : Planned

---

# FEATURE-004

Dashboard

Status : Planned

---

# FEATURE-005

Customer Management

Status : Planned

---

# FEATURE-006

Order Management

Status : Planned

---

# FEATURE-007

Inventory Management

Status : Planned

---

# FEATURE-008

Voucher Management

Status : Planned

---

# FEATURE-009

Media Management

Status : Planned

---

# FEATURE-010

Search

Status : Planned

---

# FEATURE-011

Reporting

Status : Planned

---

# FEATURE-012

Settings

Status : Planned

---

# FEATURE-013

Notification

Status : Planned

---

# FEATURE-014

Profile Management

Status : Planned