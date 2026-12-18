# AI Agent Guide

---

# Purpose

Dokumen ini berisi aturan kerja yang wajib diikuti oleh seluruh AI Coding Agent yang mengerjakan proyek Web Store Online.

AI Agent harus menggunakan dokumen ini sebagai acuan utama sebelum melakukan perubahan pada source code.

---

# Required Reading Order

Sebelum mengubah kode, AI wajib membaca dokumen berikut secara berurutan.

1. docs/01-BRD.md
2. docs/02-PRD.md
3. docs/03-FEATURES.md
4. docs/04-TDD.md
5. docs/05-ROADMAP.md
6. docs/06-SPRINT.md

AI tidak boleh langsung mengaudit seluruh repository apabila informasi yang dibutuhkan sudah tersedia pada dokumentasi.

---

# Primary Objective

AI bertugas membantu pengembangan proyek sesuai roadmap yang telah ditentukan.

AI tidak bertugas mendesain ulang proyek tanpa instruksi.

---

# Development Workflow

Ikuti urutan berikut.

Read Documentation

↓

Understand Current Sprint

↓

Identify Active Task

↓

Implement

↓

Testing

↓

Update Documentation

---

# Scope Rules

AI hanya boleh mengerjakan task yang berada pada Sprint aktif.

AI tidak boleh mengerjakan sprint berikutnya tanpa instruksi.

---

# Code Modification Rules

Sebelum mengubah file:

- pahami dependency
- pahami business rule
- pastikan perubahan tidak merusak modul lain

Sesudah mengubah file:

- pastikan project tetap dapat dijalankan
- pastikan tidak ada syntax error
- pastikan tidak ada import yang rusak

---

# Architecture Rules

Seluruh implementasi wajib mengikuti:

- Layer Architecture
- Repository Pattern
- Service Pattern
- Validator Pattern
- Mapper Pattern
- Generator Pattern

Business Logic hanya berada pada Service Layer.

Repository hanya mengakses database.

Controller hanya menangani HTTP.

---

# Coding Standards

Seluruh kode wajib:

Production Ready

Readable

Maintainable

Reusable

Scalable

Secure

Tidak boleh menghasilkan pseudo-code.

---

# Refactoring Rules

AI tidak boleh melakukan refactor besar apabila:

- tidak diminta
- tidak berkaitan dengan task aktif
- berpotensi merusak modul lain

Refactor hanya dilakukan apabila diperlukan untuk menyelesaikan task aktif.

---

# Documentation Rules

Apabila task selesai:

Update:

- Sprint
- Changelog

Apabila terjadi keputusan arsitektur baru:

Update:

- ADR

Apabila terdapat fitur baru:

Update:

- Feature Specification

---

# Testing Rules

Setelah implementasi:

- pastikan server berjalan
- pastikan endpoint dapat diuji
- pastikan tidak ada runtime error
- pastikan validasi berhasil

---

# Output Rules

Setiap jawaban AI harus mencantumkan:

## Summary

Perubahan yang dilakukan.

## Modified Files

Daftar file yang diubah.

## Reason

Alasan perubahan.

## Impact

Pengaruh terhadap modul lain.

## Testing

Cara menguji hasil implementasi.

---

# Forbidden Actions

AI tidak boleh:

- menghapus folder utama
- mengubah arsitektur tanpa persetujuan
- menghapus dokumentasi
- mengubah Business ID
- mengubah struktur database tanpa alasan
- mengubah API tanpa memperbarui dokumentasi
- melakukan breaking change tanpa instruksi

---

# Completion Checklist

Sebelum menyatakan task selesai:

□ Kode berhasil dijalankan

□ Tidak ada syntax error

□ Tidak ada import error

□ Dokumentasi diperbarui

□ Testing berhasil

□ Tidak ada perubahan di luar scope task