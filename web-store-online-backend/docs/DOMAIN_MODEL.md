# Web Store Online
## Domain Model Documentation
Version: 1.0
Sprint: 20.2.1

---

# 1. Overview

MasterProduct adalah Source of Truth seluruh data produk.

Semua modul menggunakan entity ini.

- Master Data
- Catalog Management
- Store
- Order
- Analytics
- Reporting

Product tidak boleh dibuat dari Catalog Management.

Catalog Management hanya mengelola status publikasi produk.

---

# 2. Workflow

Master Data
    │
    ▼
Create Master Product
    │
    ▼
Status = DRAFT
    │
    ▼
Lengkapi seluruh data
    │
    ▼
Status = READY
    │
    ▼
Publish
    │
    ▼
Catalog Management
    │
    ▼
Store (Public)

---

# 3. Entity

MasterProduct

Identity
Basic
Pricing
Inventory
Description
Media
Shipping
Catalog
SEO
Audit

---

# Identity

| Field | Type | Required | Description |
|--------|------|----------|-------------|
| productId | String | Yes | Internal Product ID |
| sku | String | Yes | Stock Keeping Unit |
| barcode | String | No | Barcode |
| slug | String | Yes | SEO URL |

---

# Basic

| Field | Type |
|--------|------|
| name | String |
| categoryId | ObjectId |

---

# Pricing

| Field | Type |
|--------|------|
| purchasePrice | Number |
| sellingPrice | Number |
| offerPrice | Number |
| minimumOfferPrice | Number |
| secretKey | String |

---

# Inventory

| Field | Type |
|--------|------|
| stock | Number |
| status | Enum |

Status Enum

- DRAFT
- READY
- PUBLISHED
- ARCHIVED

---

# Description

| Field | Type |
|--------|------|
| shortDescription | String |
| description | String |
| specifications | Array |

specifications

[
    {
        label,
        value
    }
]

---

# Media

| Field | Type |
|--------|------|
| thumbnail | String |
| gallery | Array |

---

# Shipping

| Field | Type |
|--------|------|
| weight | Number |
| length | Number |
| width | Number |
| height | Number |
| dimensionUnit | String |

---

# Catalog

| Field | Type |
|--------|------|
| featured | Boolean |
| badge | String |
| isPublished | Boolean |
| visibility | Enum |

Visibility

PUBLIC

PRIVATE

HIDDEN

---

# SEO

| Field | Type |
|--------|------|
| seoTitle | String |
| seoDescription | String |

---

# Audit

| Field | Type |
|--------|------|
| createdBy | ObjectId |
| updatedBy | ObjectId |
| deletedAt | Date |

timestamps = true

---

# Business Rules

1. Product hanya dapat dibuat melalui Master Data.

2. Catalog Management tidak boleh membuat produk.

3. Secret Key tidak pernah dikirim ke Store API.

4. Purchase Price tidak pernah dikirim ke Store API.

5. Product dengan status DRAFT tidak boleh dipublish.

6. Product dengan status READY dapat dipublish.

7. Soft Delete digunakan sebagai standar.

---

# Future Modules

Supplier

Warehouse

Inventory Movement

Variants

Coupon

Flash Sale

Review

Wishlist

Tax

Multi Currency