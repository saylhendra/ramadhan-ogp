// Terapkan ukuran teks pilihan pengunjung sebelum halaman digambar.
try {
	var u = localStorage.getItem('ukuran-teks');
	if (u === '1' || u === '2') document.documentElement.dataset.teks = u;
} catch (e) {}
