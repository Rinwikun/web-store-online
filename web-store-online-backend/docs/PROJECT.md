# Business Requirement Document (BRD)

---

# 1. Project Information

## Project Name

Web Store Online

## Project Type

Enterprise Website

## Version

1.0

## Document Status

Draft

---

# 2. Background

Banyak UMKM, toko retail, distributor, dan bisnis online membutuhkan website toko online yang dapat dikembangkan sesuai kebutuhan bisnis mereka. Sebagian besar solusi yang tersedia sulit dimodifikasi, bergantung pada platform tertentu, atau memiliki struktur kode yang tidak konsisten sehingga menyulitkan pengembangan jangka panjang.

Web Store Online dikembangkan sebagai fondasi website e-commerce enterprise yang modular, reusable, dan mudah dikembangkan. Sistem ini tidak ditujukan untuk satu toko tertentu, tetapi menjadi template yang dapat digunakan kembali untuk berbagai jenis bisnis dengan perubahan seminimal mungkin.

---

# 3. Business Problem

Permasalahan yang ingin diselesaikan oleh proyek ini meliputi:

- Tidak adanya fondasi website toko online yang benar-benar modular.
- Sulitnya melakukan pengembangan fitur baru tanpa memengaruhi fitur lain.
- Ketergantungan terhadap platform pihak ketiga.
- Struktur kode yang sulit dipelihara.
- Tidak adanya standar arsitektur yang konsisten.
- Sulit melakukan scale-up ketika jumlah produk, transaksi, dan pengguna meningkat.
- Sulit melakukan maintenance dalam jangka panjang.

---

# 4. Project Goals

Project ini bertujuan untuk:

- Membangun website toko online berbasis arsitektur enterprise.
- Menjadi template reusable untuk berbagai jenis toko online.
- Mempermudah pengembangan fitur baru.
- Mempermudah maintenance.
- Mempermudah integrasi frontend dan backend.
- Menjaga keamanan data.
- Menjaga performa aplikasi.
- Mendukung pengembangan jangka panjang.

---

# 5. Success Criteria

Project dianggap berhasil apabila:

- Seluruh modul berjalan stabil.
- Struktur kode tetap konsisten.
- Seluruh fitur dapat dikembangkan secara modular.
- Frontend dan Backend terpisah sepenuhnya.
- Seluruh komunikasi menggunakan REST API.
- Sistem mudah dikembangkan oleh developer lain.
- Tidak terdapat ketergantungan antar modul yang tidak diperlukan.

---

# 6. Stakeholders

## Product Owner

Pemilik proyek yang menentukan arah pengembangan.

## Administrator

Mengelola seluruh data website.

## Staff

Mengelola operasional sesuai hak akses.

## Customer

Mengakses katalog dan melakukan transaksi.

---

# 7. Target Users

- Toko Retail
- Distributor
- UMKM
- Toko Elektronik
- Toko Fashion
- Toko Bangunan
- Toko Komputer
- Toko Sparepart
- Bisnis Online
- Marketplace Mandiri

---

# 8. Project Scope

Project mencakup pengembangan:

- Website Frontend
- Website Admin
- REST API Backend
- Database
- Authentication
- Authorization
- Product Management
- Category Management
- Customer Management
- Order Management
- Inventory Management
- Dashboard
- Reporting
- Settings
- Media Management

---

# 9. Out of Scope

Versi pertama tidak mencakup:

- Mobile Application
- Desktop Application
- Marketplace Integration
- Multi Tenant
- Multi Currency
- AI Recommendation
- Machine Learning
- Offline Mode

Seluruh fitur tersebut dapat ditambahkan pada versi berikutnya tanpa mengubah arsitektur inti.

---

# 10. Business Rules

- Website menggunakan konsep Master Data.
- Master Product merupakan sumber data utama produk.
- Product Management hanya menggunakan data dari Master Product.
- Seluruh domain menggunakan Business ID.
- MongoDB ObjectId bukan identitas bisnis.
- Frontend hanya berkomunikasi melalui REST API.
- Backend menjadi satu-satunya pihak yang mengakses database.
- Seluruh proses bisnis dilakukan pada Service Layer.
- Validasi dilakukan sebelum data disimpan.
- Seluruh perubahan data harus dapat ditelusuri.

---

# 11. Constraints

- Frontend menggunakan HTML, CSS, dan JavaScript ES Modules.
- Backend menggunakan Node.js dan Express.js.
- Database menggunakan MongoDB.
- Backend dan Frontend dikembangkan sebagai proyek terpisah.
- Seluruh kode harus mengikuti arsitektur yang telah ditetapkan.

---

# 12. Assumptions

- Pengguna memiliki koneksi internet.
- Server mendukung Node.js.
- MongoDB tersedia.
- Browser modern mendukung ES Modules.
- REST API menjadi media komunikasi utama.

---

# 13. Risks

- Perubahan kebutuhan bisnis.
- Kompleksitas modul yang terus bertambah.
- Ketidakkonsistenan implementasi.
- Penurunan performa akibat query yang tidak optimal.
- Ketidaksesuaian antar modul jika standar tidak dipatuhi.

---

# 14. Future Vision

Web Store Online dirancang menjadi fondasi website e-commerce enterprise yang dapat terus dikembangkan tanpa perlu melakukan perubahan besar pada arsitektur utama.

Pengembangan versi berikutnya dapat mencakup:

- Multi Store
- Multi Warehouse
- Multi Language
- Multi Currency
- Payment Gateway
- Shipping Integration
- Marketplace Integration
- POS Integration
- Mobile Application
- Business Intelligence Dashboard
- AI Analytics
- Plugin System
- Theme System

---

# 15. Document Maintenance

Dokumen ini hanya diperbarui apabila terjadi perubahan pada tujuan bisnis, ruang lingkup proyek, atau kebutuhan utama sistem. Perubahan implementasi teknis, sprint, maupun status pengembangan tidak dicatat pada dokumen ini.


# Product Requirement Document (PRD)

---

# 1. Product Overview

## Product Name

Web Store Online

## Product Type

Enterprise Web-Based E-Commerce Platform

## Description

Web Store Online adalah platform website e-commerce enterprise yang dikembangkan sebagai fondasi reusable untuk berbagai jenis toko online. Sistem dirancang menggunakan arsitektur modular, scalable, dan maintainable sehingga dapat dikembangkan dalam jangka panjang tanpa mengubah fondasi utama.

Frontend dan Backend dikembangkan sebagai dua proyek terpisah yang berkomunikasi menggunakan REST API.

---

# 2. Product Vision

Menyediakan fondasi website toko online enterprise yang modern, aman, mudah dikembangkan, dan dapat digunakan kembali untuk berbagai kebutuhan bisnis.

---

# 3. Product Objectives

- Menyediakan sistem manajemen toko online yang lengkap.
- Memisahkan Frontend dan Backend.
- Mempermudah penambahan fitur baru.
- Menjaga konsistensi arsitektur.
- Mendukung pengembangan jangka panjang.
- Memudahkan integrasi dengan layanan eksternal.

---

# 4. User Roles

## Super Administrator

Memiliki akses penuh terhadap seluruh sistem.

---

## Administrator

Mengelola data operasional toko.

---

## Staff

Mengelola data sesuai hak akses yang diberikan.

---

## Customer

Melihat katalog, melakukan pemesanan, dan mengelola akun pelanggan.

---

# 5. Functional Requirements

Sistem harus menyediakan fitur berikut:

- Authentication
- Authorization
- Dashboard
- Master Category
- Master Product
- Product Management
- Customer Management
- Order Management
- Inventory Management
- Voucher Management
- Reporting
- Settings
- Profile Management
- Media Management
- Search
- Notification

---

# 6. Non Functional Requirements

## Performance

- Response API cepat dan konsisten.
- Struktur query efisien.
- Mendukung ribuan produk.

---

## Scalability

- Mudah menambah modul baru.
- Tidak bergantung pada satu fitur tertentu.
- Siap dikembangkan menjadi sistem yang lebih besar.

---

## Security

- Validasi seluruh input.
- Authentication.
- Authorization.
- Password hashing.
- JWT.
- Centralized Error Handling.
- Mengikuti prinsip OWASP Top 10.

---

## Maintainability

- Modular.
- Mudah diuji.
- Mudah diperluas.
- Mudah dipelihara.

---

# 7. Architecture Overview

Frontend

↓

REST API

↓

Backend

↓

MongoDB

Backend menggunakan Layer Architecture:

Routes

↓

Controller

↓

Service

↓

Repository

↓

Database

Layer pendukung:

- Validators
- Generators
- Mappers
- Middlewares
- Errors
- Constants
- Utilities

---

# 8. Technology Stack

## Frontend

- HTML5
- CSS3
- JavaScript ES Modules

## Backend

- Node.js
- Express.js

## Database

- MongoDB

---

# 9. Folder Structure

Backend

- config
- constants
- controllers
- database
- errors
- generators
- mappers
- middlewares
- models
- repositories
- routes
- services
- uploads
- utils
- validators

Frontend

- admin
- assets
- components
- constants
- controllers
- models
- pages
- renderers
- services
- styles
- utils

---

# 10. Database Standards

- MongoDB digunakan sebagai database utama.
- Seluruh collection memiliki createdAt dan updatedAt.
- Business ID menjadi identitas utama domain.
- ObjectId hanya digunakan sebagai identitas internal MongoDB bila diperlukan.
- Seluruh relasi bisnis menggunakan Business ID.

---

# 11. API Standards

Semua komunikasi menggunakan REST API.

Method:

- GET
- POST
- PUT
- PATCH
- DELETE

Success Response

```json
{
  "success": true,
  "message": "",
  "data": {}
}
```

Error Response

```json
{
  "success": false,
  "code": "",
  "message": "",
  "errors": [],
  "timestamp": ""
}
```

---

# 12. Coding Standards

Seluruh implementasi wajib mengikuti:

- Clean Architecture
- SOLID
- DRY
- High Cohesion
- Low Coupling
- Repository Pattern
- Service Layer
- Validator Layer
- Generator Layer
- Mapper Layer
- Centralized Error Handling

Tidak diperbolehkan menggunakan pseudo-code.

Seluruh implementasi harus production-ready.

---

# 13. Business Rules

- Master Product adalah sumber utama data produk.
- Product Management hanya menggunakan data dari Master Product.
- Category harus dibuat sebelum Product.
- Business ID dibuat otomatis oleh Generator.
- SKU dibuat otomatis.
- Slug dibuat otomatis.
- Secret Key dibuat otomatis.
- Frontend tidak boleh mengakses database secara langsung.
- Seluruh komunikasi menggunakan REST API.
- Repository tidak boleh berisi business logic.
- Service menjadi pusat seluruh business logic.
- Controller hanya menangani HTTP Request dan HTTP Response.

---

# 14. Acceptance Criteria

Produk dianggap selesai apabila:

- Seluruh fitur utama telah diimplementasikan.
- Seluruh endpoint REST API berjalan.
- Validasi berjalan dengan benar.
- Error Handling berjalan.
- Struktur arsitektur tetap konsisten.
- Tidak terdapat runtime error.
- Seluruh modul dapat dikembangkan tanpa memengaruhi modul lain.
- Dokumentasi selalu diperbarui mengikuti perkembangan proyek.

---

# 15. Document Maintenance

Dokumen ini diperbarui apabila terdapat perubahan terhadap kebutuhan produk, fitur utama, arsitektur, atau standar pengembangan. Perubahan status sprint, implementasi harian, dan progres coding tidak dicatat pada dokumen ini.

# Technical Design Document (TDD)

---

# 1. Architecture Overview

## Architecture Style

Enterprise Layered Architecture

Client

↓

Frontend

↓

REST API

↓

Backend

↓

MongoDB

---

# 2. Backend Architecture

Seluruh backend menggunakan Layer Architecture.

```
Routes
   ↓
Controller
   ↓
Service
   ↓
Repository
   ↓
Database
```

Layer Pendukung

```
Validators
Generators
Mappers
Middlewares
Errors
Constants
Utilities
```

Setiap layer hanya memiliki satu tanggung jawab.

---

# 3. Layer Responsibilities

## Routes

Tugas

- Mendefinisikan endpoint.
- Menghubungkan endpoint ke Controller.
- Tidak berisi business logic.

---

## Controller

Tugas

- Menerima HTTP Request.
- Memanggil Service.
- Mengembalikan HTTP Response.

Tidak boleh:

- Query database.
- Validasi bisnis.
- Membuat Business ID.

---

## Service

Merupakan pusat seluruh Business Logic.

Tugas

- Menjalankan proses bisnis.
- Mengatur workflow.
- Memanggil Repository.
- Memanggil Validator.
- Memanggil Generator.
- Memanggil Mapper.

Tidak boleh:

- Query database secara langsung.

---

## Repository

Tugas

- CRUD MongoDB.
- Query database.

Tidak boleh:

- Business Logic.
- Validasi.

---

## Validators

Tugas

- Memvalidasi data.
- Melempar Validation Error.

---

## Generators

Tugas

- Business ID.
- SKU.
- Slug.
- Secret Key.
- Nomor Invoice.
- Voucher Code.
- Tracking Number.

Generator tidak boleh mengakses database.

---

## Mappers

Tugas

Transformasi data antar layer.

Contoh

Request DTO

↓

Domain Object

↓

Database Model

↓

Response DTO

---

## Middleware

Tugas

- Authentication.
- Authorization.
- Logging.
- Error Handling.
- Request Validation.

---

## Errors

Semua Error menggunakan Custom Error.

Contoh

ValidationError

AuthenticationError

AuthorizationError

BusinessRuleError

ConflictError

DatabaseError

NotFoundError

---

# 4. Folder Structure

Backend

```
config/

constants/

controllers/

database/

errors/

generators/

mappers/

middlewares/

models/

repositories/

routes/

services/

uploads/

utils/

validators/
```

Frontend

```
admin/

assets/

components/

constants/

controllers/

models/

pages/

renderers/

services/

styles/

utils/
```

---

# 5. Coding Standards

Seluruh implementasi wajib mengikuti

- Clean Architecture
- SOLID
- DRY
- High Cohesion
- Low Coupling

Tidak boleh

- Duplicate Code
- Circular Dependency
- Hardcoded Business Rules

---

# 6. Naming Convention

Folder

camelCase

Class

PascalCase

Function

camelCase

Constant

UPPER_SNAKE_CASE

Business ID

PREFIX-XXXXXXXX

---

# 7. API Convention

Endpoint

```
GET

POST

PUT

PATCH

DELETE
```

Response Success

```json
{
  "success": true,
  "message": "",
  "data": {}
}
```

Response Error

```json
{
  "success": false,
  "code": "",
  "message": "",
  "errors": [],
  "timestamp": ""
}
```

---

# 8. Database Convention

MongoDB digunakan sebagai database utama.

Setiap collection memiliki

- createdAt
- updatedAt

Business ID digunakan sebagai identitas domain.

ObjectId hanya digunakan internal MongoDB.

---

# 9. Validation Convention

Seluruh request harus divalidasi sebelum masuk Repository.

Urutan

Request

↓

Mapper

↓

Validator

↓

Service

↓

Repository

↓

Database

---

# 10. Error Handling Convention

Seluruh Error menggunakan Centralized Error Handler.

Flow

```
Throw Error

↓

Middleware

↓

Response
```

Tidak boleh menggunakan try-catch berulang jika tidak diperlukan.

---

# 11. Logging Convention

Semua Error dicatat.

Semua Request penting dicatat.

Data sensitif tidak boleh dicatat pada log.

---

# 12. Security Convention

- JWT Authentication
- Password Hashing
- Role Based Authorization
- Input Validation
- Rate Limiting
- CORS
- Helmet
- OWASP Top 10

---

# 13. Performance Convention

- Hindari duplicate query.
- Gunakan MongoDB Index bila diperlukan.
- Hindari N+1 Query.
- Hindari proses sinkron yang berat.
- Gunakan pagination.
- Gunakan projection.

---

# 14. Testing Convention

Setiap modul minimal memiliki

- Unit Test
- Integration Test

Semua endpoint harus dapat diuji menggunakan REST Client.

---

# 15. Definition of Ready

Sebelum mulai coding

- Requirement jelas.
- Business Rule jelas.
- API jelas.
- Database jelas.
- Dependency jelas.

---

# 16. Definition of Done

Task dianggap selesai apabila

✓ Implementasi selesai.

✓ Validasi selesai.

✓ Error Handling selesai.

✓ Testing berhasil.

✓ Tidak ada runtime error.

✓ Dokumentasi diperbarui.

✓ Siap digunakan pada production.

# Business Rules

## Master Product

- Product ID otomatis
- SKU otomatis
- Slug otomatis
- Secret Key otomatis

## Pricing

Selling Price >= Purchase Price

Offer Price <= Selling Price

Minimum Offer Price <= Offer Price

## Category

Produk wajib memiliki Category aktif.

## Inventory

Stock tidak boleh negatif.

## Order

Order tidak boleh dibuat apabila stok habis.