/** Hal yang jarang berubah dan tidak diatur lewat halaman admin. */
export const site = {
	url: 'https://ramadhan.masjidogp.or.id',
	title: 'Ramadhan 1448 H di OGP & Chiba',
	description:
		'Jadwal kegiatan, imsakiyah, dan infak Ramadhan 1448 H untuk warga Orchid Green Park dan Chiba Residence, Sawangan, Depok.',
	mosqueUrl: 'https://www.masjidogp.or.id/',
	mapQuery: 'Masjid Muniroh Abdullah Ar-Rukban 3 Orchid Green Park Sawangan Depok'
};

export const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapQuery)}`;

/** Titik acuan tingkat kecamatan (Sawangan, Depok), bukan titik masjid. */
export const coords = { lat: -6.4, lng: 106.77 };

export const rupiah = (n: number) => 'Rp' + n.toString().replace(/\B(?=(\d{3})+$)/g, '.');

/** '088297793000' -> '6288297793000' */
export const waLink = (phone: string, text: string) =>
	`https://wa.me/${phone.replace(/^0/, '62')}?text=${encodeURIComponent(text)}`;

export const formatPhone = (phone: string) => phone.replace(/^(\d{4})(\d{4})(\d+)$/, '$1 $2 $3');
