// Daftar kandidat contoh per kategori.
// Penyelenggara dapat mengisi foto dan profil singkat dari data nominasi resmi.

type CategoryLike = { title: string };

export type CandidateProfile = {
	name: string;
	team: string | null;
	photo: string | null;
	description: string | null;
};

/** Fallback bila judul kategori tidak ditemukan di peta. */
const FALLBACK = Array.from({ length: 15 }, (_, i) => ({
	name: `Kandidat ${String(i + 1).padStart(2, '0')}`,
	team: null,
	photo: null,
	description: null,
}));

type CandidateEntry = string | CandidateProfile;

const candidateEntriesByCategoryTitle: Record<string, CandidateEntry[]> = {
	'Actor of the Year': [
		'Faisal - Terminal 12', 'Arby - Maskot', 'Zaky - Keudu', 'Ardi - Besas',
		'Yudeva - Bengsas X', 'Afghan - Instrument', 'Apenk - Nuansa', 'Rafi - Nuansa', 'Malik - Powerhouse',
		'Ibay - Epigonen X Tetris', 'Ajim - Epigonen X E-Campione', 'Ebho Ayey - Epigonen',
		'Gajah Mada - Sentra Rancage',
	],
	'Actress of the Year': [
		'Desty - Evo Ent. X Saturnus', 'Nabilla - Kapastwo', 'Ruby - Bakatuwla', 'Kirana - Orion',
		'Ayu - Bengsas X', 'Gita - Tenou', 'Fetta - Paslibels', 'Shagea - Nuansa',
		'Dita - Potret 19', 'Almira - Teater Ah', 'Bella - Maskot', 'Devita - Pasta',
		'Keyjong - Epigonen',
	],
	'Director of the Year': [
		'Asep Andrian - Terase 06', 'Fajar Nugraha - Evo Ent. X Saturnus', 'Trismandiat - Tsawae Prod.', 'Malik Hamadi - Teater Ah',
		'Nicko Suroso - Baters', 'M. Ramadhan Maulana - Pasta', 'Novan Harvian - Terminal 12', 'M. Bayu Rizqi - Kapastwo',
		'Ebho Ayey - Epigonen', 'Wonderkid - Epigonen', 'Firman Triadi - Lampion', 'Riyadh Januar - Instrument',
		'Satriya G. M - Nuansa',
	],
	'Story of the Year': [
		'Siraman Pitu Sengkala - Kapersonext', 'Cahaya Yang Menutupi Mata - Saturasi', 'Guardian of the Galatra - Epigonen X Tetris', 'Mary Jane - Epigonen X E-Campione',
		'Istana Yang Megah Buat Mama - Epigonen', '1 / 3 - Evo Ent. X Saturnus', 'Raksa - Terminal 12', 'Situ Bagendit - Pasta',
		'Tua Mendua - Stellar', 'Waktu - Teater 420', 'Resonasi - Orion', 'Titik Terakhir - Besas',
		'Zarrah - Baters', 'Ruwat Rawat Borobudur - Baters',
	],
	'Judge of the Year': [
		'Tatan Oscar', 'Yogi Gumilar', 'Rizki P. Pamungkas', 'Dike Wicaksono W.',
		'Trismandiat', 'Argan Hasta N.', 'Dio Joans', 'R. I. Kamase',
		'Yusa B. P.', 'Fajar Rohman R.', 'R. Wibyatama', 'Akhmad A. Rozaq',
		'Didit Miladi', 'Saiful Allaam', 'Windi Ruswandi',
	],
	'Choreography of the Year': [
		'Aria Gerak', 'Bima Tari', 'Candra Nrima', 'Duta Langkah',
		'Eka Wiraga', 'Fajar Angguk', 'Gita Lengo', 'Hana Tandak',
		'Iwan Nyegor', 'Joko Golek', 'Kresna Suling', 'Lila Gandrung',
		'Maya Gambyong', 'Nanda Remo', 'Oka Saman',
	],
	'Production of the Year': [
		'Bubat 1357 - Instrument', 'Guardian of the Galatra - Epigonen X Tetris', 'Rumah Yang Megah Buat Mama - Epigonen', 'The Infinity Loan - Fourtastic', 'Notifikasi - Powerhouse',
		'Mana Sawah Abah - Potret 19', 'Situ Bagendit - Pasta', 'Ingsun - Pasim Star', 'Lukisan Akhir Sekolah - Nuansa',
		'Mana Rumah Kita - Skater 44', 'Siapa Yang Gila - Eternal', 'Zarrah - Baters', 'Ruwat Rawat Borobudur - Baters',
	],
	'Scenography of the Year': [
		'Arka Panggung', 'Bima Set', 'Cendana Sketsa', 'Damar Rancang',
		'Eka Tata', 'Fajar Skena', 'Genta Panggung', 'Hadi Rancang',
		'Iwan Sketsa', 'Jati Tata', 'Karna Panggung', 'Luki Skena',
		'Marsel Rancang', 'Nabil Tata', 'Oka Sketsa',
	],
};

function toCandidateProfile(entry: CandidateEntry): CandidateProfile {
	if (typeof entry !== 'string') {
		return entry;
	}

	const label = entry;
	const [name, ...teamParts] = label.split(' - ');

	return {
		name,
		team: teamParts.length ? teamParts.join(' - ') : null,
		photo: null,
		description: null,
	};
}

export const candidatesByCategoryTitle = Object.entries(candidateEntriesByCategoryTitle).reduce<
	Record<string, CandidateProfile[]>
>((profiles, [title, names]) => {
	profiles[title] = names.map(toCandidateProfile);
	return profiles;
}, {});

/** Daftar kandidat untuk sebuah produk kategori. */
export function candidatesFor(product: CategoryLike): CandidateProfile[] {
	return candidatesByCategoryTitle[product.title] ?? FALLBACK;
}
