/**
 * ----------------------------------------------------------------------
 * Web Store Online Backend
 * ----------------------------------------------------------------------
 * File        : seeds/dummyCatalog.js
 * Description : Katalog dummy kurasi untuk toko Prabotan (perabotan /
 *               rumah tangga). Nama, harga, dan brand bersifat fiktif dan
 *               hanya dipakai untuk mengisi data demo.
 * ----------------------------------------------------------------------
 */

/** Definisi 6 kategori toko, selaras dengan halaman di frontend. */
export const STORE_CATEGORIES = [
    { name: "Storage", icon: "inventory_2", description: "Kotak kontainer, rak susun, dan perlengkapan pengorganisasian rumah." },
    { name: "Purifier", icon: "air", description: "Peralatan kebersihan rumah tangga untuk hunian bersih dan sehat." },
    { name: "Comfort", icon: "chair", description: "Furnitur dan pelengkap ruangan untuk kenyamanan minimalis." },
    { name: "Home Electronics", icon: "devices", description: "Peralatan elektronik rumah tangga modern dan hemat energi." },
    { name: "Kitchen", icon: "kitchen", description: "Utilitas dapur berkualitas dengan daya tahan maksimum." },
    { name: "Bathroom", icon: "bathtub", description: "Aksesori kamar mandi tanpa bor dan material tahan karat." },
];

/**
 * Daftar produk per kategori.
 * price : harga jual (IDR)
 * stock : stok tersedia
 * tags  : kata kunci pencarian gambar produk
 */
export const DUMMY_CATALOG = [
    // ── Storage ────────────────────────────────────────────────────────────
    { category: "Storage", name: "Kotak Kontainer Lipat 30L", brand: "Prabotan Home", price: 85000, stock: 42,
      desc: "Kotak penyimpanan lipat berkapasitas 30 liter dengan tutup rapat, dapat ditumpuk dan dilipat saat tidak dipakai.",
      tags: "plastic storage box" },
    { category: "Storage", name: "Rak Susun Serbaguna 4 Tingkat", brand: "Ruma Living", price: 189000, stock: 27,
      desc: "Rak susun plastik 4 tingkat yang kokoh untuk kamar, dapur, atau gudang. Mudah dirakit tanpa alat.",
      tags: "storage shelf rack" },
    { category: "Storage", name: "Set Keranjang Rotan Penyimpanan 3 pcs", brand: "Kayu Jati Nusantara", price: 145000, stock: 18,
      desc: "Tiga keranjang rotan anyaman dengan pegangan untuk menyimpan pakaian, mainan, atau perlengkapan harian.",
      tags: "rattan basket" },
    { category: "Storage", name: "Organizer Laci Multifungsi 8 Kompartemen", brand: "HomeLiving", price: 65000, stock: 55,
      desc: "Pembagi laci kain dengan 8 kompartemen untuk merapikan pakaian dalam, kaos kaki, dan aksesori kecil.",
      tags: "drawer organizer" },
    { category: "Storage", name: "Box Arsip Dokumen A4", brand: "Prabotan Home", price: 45000, stock: 63,
      desc: "Kotak arsip kokoh untuk menyimpan dokumen ukuran A4, dapat ditumpuk dan dilengkapi label identifikasi.",
      tags: "document box archive" },
    { category: "Storage", name: "Rak Sepatu 5 Tingkat Minimalis", brand: "Ruma Living", price: 235000, stock: 21,
      desc: "Rak sepatu 5 tingkat dengan desain minimalis yang hemat ruang dan mudah dipindahkan.",
      tags: "shoe rack" },

    // ── Purifier ───────────────────────────────────────────────────────────
    { category: "Purifier", name: "Vacuum Cleaner Tanpa Kabel 2 in 1", brand: "Bersih Prima", price: 749000, stock: 14,
      desc: "Penyedot debu tanpa kabel 2 in 1 (tongkat & genggam) dengan daya hisap kuat untuk lantai, sofa, dan jok mobil.",
      tags: "vacuum cleaner" },
    { category: "Purifier", name: "Air Purifier HEPA Mini", brand: "Bersih Prima", price: 899000, stock: 11,
      desc: "Penjernih udara mini dengan filter HEPA untuk menyaring debu, serbuk, dan alergen di ruangan kecil.",
      tags: "air purifier" },
    { category: "Purifier", name: "Pel Lantai Putar (Spin Mop)", brand: "Bersih Prima", price: 159000, stock: 33,
      desc: "Set pel lantai dengan ember pemutar, kepala pel microfiber yang menyerap air dan mudah dibersihkan.",
      tags: "mop bucket" },
    { category: "Purifier", name: "Botol Sprayer Serbaguna 500 ml", brand: "Prabotan Home", price: 35000, stock: 88,
      desc: "Botol semprot 500 ml dengan kepala sprayer yang halus, cocok untuk cairan pembersih dan penyiram tanaman.",
      tags: "spray bottle" },
    { category: "Purifier", name: "Sikat Pembersih Multifungsi 3 in 1", brand: "HomeLiving", price: 55000, stock: 47,
      desc: "Set sikat pembersih 3 in 1 untuk sudut ruangan, sela ubin, dan keran yang sulit dijangkau.",
      tags: "cleaning brush" },
    { category: "Purifier", name: "Tempat Sampah Sensor Otomatis 12L", brand: "Bersih Prima", price: 320000, stock: 19,
      desc: "Tempat sampah 12 liter dengan sensor gerak otomatis, tutup rapat sehingga bau tidak menyebar.",
      tags: "trash can" },

    // ── Comfort ────────────────────────────────────────────────────────────
    { category: "Comfort", name: "Sofa Bed 2 Seater Minimalis", brand: "Kayu Jati Nusantara", price: 2450000, stock: 6,
      desc: "Sofa bed 2 seater dengan rangka kayu solid dan busa tebal, dapat direbahkan menjadi tempat tidur.",
      tags: "sofa" },
    { category: "Comfort", name: "Kursi Kayu Jati Minimalis", brand: "Kayu Jati Nusantara", price: 675000, stock: 15,
      desc: "Kursi makan berbahan kayu jati solid dengan finishing natural dan desain minimalis.",
      tags: "wooden chair" },
    { category: "Comfort", name: "Meja Samping Nordic Kayu", brand: "Kayu Jati Nusantara", price: 480000, stock: 12,
      desc: "Meja samping bergaya Nordic dengan satu laci, pas untuk ruang tamu atau samping tempat tidur.",
      tags: "side table" },
    { category: "Comfort", name: "Karpet Bulu Halus 120x160 cm", brand: "Ruma Living", price: 289000, stock: 24,
      desc: "Karpet bulu halus ukuran 120x160 cm dengan alas anti slip, lembut dan mudah dibersihkan.",
      tags: "area rug carpet" },
    { category: "Comfort", name: "Set Bantal Sofa Dekoratif 2 pcs", brand: "Ruma Living", price: 125000, stock: 30,
      desc: "Dua bantal dekoratif dengan sarung yang dapat dilepas dan dicuci, mempercantik sofa atau kasur.",
      tags: "throw pillow cushion" },
    { category: "Comfort", name: "Lampu Tidur Hangat LED", brand: "HomeLiving", price: 165000, stock: 26,
      desc: "Lampu tidur LED dengan cahaya hangat dan tiga tingkat kecerahan, hemat daya dan aman untuk mata.",
      tags: "table lamp" },

    // ── Home Electronics ───────────────────────────────────────────────────
    { category: "Home Electronics", name: "Rice Cooker Digital 1.8L", brand: "Elektra Home", price: 425000, stock: 22,
      desc: "Penanak nasi digital 1.8 liter dengan pengatur waktu dan mode memasak, hasil nasi merata.",
      tags: "rice cooker" },
    { category: "Home Electronics", name: "Kipas Angin Berdiri 16 inci", brand: "Elektra Home", price: 285000, stock: 25,
      desc: "Kipas angin berdiri 16 inci dengan tiga kecepatan, tinggi dapat diatur, dan hemat energi.",
      tags: "electric fan" },
    { category: "Home Electronics", name: "Blender 3 in 1 Multifungsi", brand: "Elektra Home", price: 349000, stock: 20,
      desc: "Blender 3 in 1 lengkap dengan jar kaca, penggiling, dan chopper untuk bumbu dan bahan dapur.",
      tags: "blender kitchen" },
    { category: "Home Electronics", name: "Setrika Listrik Uap 1200W", brand: "Elektra Home", price: 215000, stock: 29,
      desc: "Setrika listrik 1200W dengan semprotan uap, alas anti lengket, dan pengatur suhu otomatis.",
      tags: "steam iron" },
    { category: "Home Electronics", name: "Dispenser Air Panas & Dingin", brand: "Elektra Home", price: 985000, stock: 9,
      desc: "Dispenser air panas dan dingin dengan galon bawah, cocok untuk dapur dan ruang keluarga.",
      tags: "water dispenser" },
    { category: "Home Electronics", name: "Kettle Listrik Stainless 1.7L", brand: "Elektra Home", price: 189000, stock: 34,
      desc: "Ketel listrik 1.7 liter berbahan stainless steel dengan pemanas cepat dan mati otomatis.",
      tags: "electric kettle" },

    // ── Kitchen ────────────────────────────────────────────────────────────
    { category: "Kitchen", name: "Set Pisau Dapur Stainless 6 pcs", brand: "Dapur Kita", price: 175000, stock: 28,
      desc: "Set pisau dapur stainless 6 pcs dengan tempat penyimpanan, tajam dan anti karat.",
      tags: "kitchen knife set" },
    { category: "Kitchen", name: "Talenan Kayu Anti Bakteri", brand: "Dapur Kita", price: 65000, stock: 51,
      desc: "Talenan kayu tebal dengan lapisan anti bakteri, ringan dan tidak merusak mata pisau.",
      tags: "cutting board" },
    { category: "Kitchen", name: "Panci Set Anti Lengket 5 pcs", brand: "Dapur Kita", price: 389000, stock: 17,
      desc: "Set panci anti lengket 5 pcs dengan tutup kaca, hemat minyak dan mudah dibersihkan.",
      tags: "cookware pot set" },
    { category: "Kitchen", name: "Rak Bumbu Dapur 3 Tingkat", brand: "Dapur Kita", price: 135000, stock: 30,
      desc: "Rak bumbu 3 tingkat dari stainless steel untuk menata botol dan toples agar mudah dijangkau.",
      tags: "spice rack" },
    { category: "Kitchen", name: "Wajan Anti Lengket 28 cm", brand: "Dapur Kita", price: 145000, stock: 38,
      desc: "Wajan anti lengket diameter 28 cm dengan pegangan tahan panas, cocok untuk menumis harian.",
      tags: "frying pan" },
    { category: "Kitchen", name: "Set Sendok Garpu Stainless 24 pcs", brand: "HomeLiving", price: 99000, stock: 44,
      desc: "Set alat makan stainless 24 pcs isi sendok, garpu, dan sendok teh untuk kebutuhan keluarga.",
      tags: "cutlery set" },

    // ── Bathroom ───────────────────────────────────────────────────────────
    { category: "Bathroom", name: "Rak Kamar Mandi Tanpa Bor 3 Tingkat", brand: "Bersih Prima", price: 165000, stock: 23,
      desc: "Rak kamar mandi 3 tingkat pemasangan tanpa bor, tahan karat dan kuat menahan botol perawatan.",
      tags: "bathroom shelf storage" },
    { category: "Bathroom", name: "Shower Head Filter Tahan Karat", brand: "Bersih Prima", price: 189000, stock: 26,
      desc: "Kepala shower dengan filter penyaring air, menghasilkan pancuran lembut dan menjaga kulit.",
      tags: "shower head" },
    { category: "Bathroom", name: "Dispenser Sabun Cair Otomatis", brand: "Bersih Prima", price: 145000, stock: 31,
      desc: "Dispenser sabun cair otomatis tanpa sentuh, higienis dan hemat isi sabun.",
      tags: "soap dispenser" },
    { category: "Bathroom", name: "Gantungan Handuk Tahan Karat", brand: "Bersih Prima", price: 75000, stock: 40,
      desc: "Gantungan handuk stainless steel tahan karat dengan desain kokoh dan pemasangan tanpa bor.",
      tags: "towel hook" },
    { category: "Bathroom", name: "Cermin Kamar Mandi Anti Kabut", brand: "Prabotan Home", price: 215000, stock: 16,
      desc: "Cermin bulat kamar mandi dengan lapisan anti kabut, tetap jernih setelah mandi air panas.",
      tags: "bathroom mirror" },
    { category: "Bathroom", name: "Keset Kaki Anti Slip", brand: "Ruma Living", price: 55000, stock: 57,
      desc: "Keset kaki kamar mandi dengan alas anti slip, cepat menyerap air dan mudah dicuci.",
      tags: "bath mat" },
];
