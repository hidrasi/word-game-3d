// words.js — kamus Rantai Kata 3D. Kosakata dibangun dari akar kata Bahasa
// Indonesia yang ditulis tangan lalu dikembangkan dengan aturan imbuhan
// (me-, ber-, ter-, di-, pe-, -an, -kan, -i, ke-...-an, per-...-an) lengkap
// dengan asimilasi nasal, sehingga kamusnya berisi kata turunan yang nyata.

const NOUNS = `
alam langit bumi tanah angin awan hujan badai petir kilat ombak laut pantai
pulau gunung bukit lembah sungai danau rawa hutan pohon daun bunga akar
batang ranting rumput lumut batu pasir lumpur debu asap kabut embun salju
gua tebing jurang padang sawah ladang kebun taman mawar melati anggrek
matahari bulan bintang planet komet cahaya gelap bayang sinar fajar senja
malam pagi siang sore waktu jam menit detik hari pekan tahun musim iklim
cuaca suhu panas dingin hangat sejuk kucing anjing ayam bebek kambing sapi
kerbau kuda kelinci tikus ular katak ikan udang kepiting cumi hiu paus
singa harimau macan gajah badak jerapah zebra panda beruang serigala rubah
rusa kijang unta burung elang merpati gagak kepala rambut wajah mata hidung
mulut bibir gigi lidah telinga leher bahu lengan tangan jari kuku dada
perut punggung pinggang paha lutut betis kaki tumit jantung hati paru
ginjal lambung usus otak saraf otot tulang kulit darah keringat rumah atap
dinding lantai pintu jendela tangga kamar dapur gudang garasi teras balkon
halaman pagar gerbang jalan gang lorong jembatan gedung kantor sekolah
kampus klinik apotek pasar toko warung kedai hotel asrama pondok masjid
gereja pura vihara candi makam taman lapangan stadion kolam museum teater
bioskop studio galeri nasi bubur lontong ketupat roti kue kerupuk keripik
bakwan cireng cilok batagor siomay pempek martabak pisang singkong ubi
talas kentang wortel bayam kangkung sawi terong timun labu pare jagung
padi gandum kedelai kemiri kelapa santan minyak gula garam merica ketumbar
kunyit jahe lengkuas serai kemangi seledri bawang cabai tomat jeruk lemon
madu susu keju mentega coklat kopi teh pala cengkeh kapulaga adas jintan
kecap saus sambal terasi petis tauco oncom tempe tahu agar puding cendol
cincau kolak sagu buku pensil kertas meja kursi lemari rak laci cermin
lampu kipas jam dinding kalender peta globe atlas kamus novel komik majalah
koran radio televisi komputer laptop ponsel tablet kamera printer speaker
headphone keyboard mouse monitor kabel baterai charger adaptor antena sinyal
jaringan internet wifi data pulsa kuota paket aplikasi program situs blog
email pesan chat grup forum kanal video foto gambar lukisan patung ukiran
batik tenun songket ulos kebaya sarung peci kopiah mukena sajadah tasbih
quran injil weda tripitaka kitab suci doa dzikir wirid tahlil yasinan
kenduri selamatan syukuran hajatan pernikahan khitanan aqiqah tasyakuran
`;

const ROOTS = `
baca tulis dengar lihat bicara kata tanya jawab pikir ingat lupa tahu kenal
sayang cinta benci suka duka rindu harap cemas takut berani malu bangga
senang sedih marah gembira riang ceria muram tenang damai bahagia gelisah
lari jalan lompat loncat jingkrak jinjit renang selam terbang hinggap
jatuh bangun duduk berdiri tidur bangkit rebah telentang tengkurap miring
putar balik belok lurus mundur maju naik turun masuk keluar datang pergi
pulang tiba sampai berangkat singgah mampir lewat singgah berhenti diam
gerak goyang ayun getar guncang denyut debar kerlip kelip pendaran kilau
sinar terang redup gelap suram kelam benderang gemilang cemerlang berkilau
makan minum kunyah telan hisap jilat gigit kunyah kunyah kunyah kunyah
masak goreng rebus kukus bakar panggang tumis oseng semur rendang sate
potong iris kupas parut tumbuk ulek sangrai giling tumbuk tumbuk tumbuk
ambil bawa antar jemput kirim terima beri bagi pinjam hutang bayar beli
jual tukar tawar dagang niaga usaha kerja karya cipta buat bikin bangun
rancang gambar lukis ukir pahat anyam tenun rajut jahit sulam bordir cetak
sablon batik cap tulis lukis gambar sketsa desain rancang bangun dirikan
tegak roboh runtuh hancur rusak pecah retak patah sobek robek koyak putus
sambung gabung pisah belah potong iris kupas parut tumbuk ulek sangrai
giling ayak saring peras remas uleni adon cetak bakar panggang goreng
rebus kukus tumis oseng semur rendang sate bakso soto rawon gudeg opor
`;

const ADJECTIVES = `
besar kecil panjang pendek lebar sempit tinggi rendah dalam dangkal jauh
dekat cepat lambat kuat lemah keras lunak padat cair kental encer manis
asin asam pahit pedas gurih tawar harum busuk wangi amis segar layu kering
basah bersih kotor rapi acak urut campur pisah gabung belah potong iris
kupas parut tumbuk ulek sangrai goreng rebus kukus bakar panggang tumis
oseng semur rendang sate bakso soto rawon gudeg opor kari laksa mie nasi
bubur lontong ketupat roti kue biskuit kerupuk keripik emping rempeyek
bakwan cireng cilok cimol batagor siomay pempek tekwan model kapal selam
martabak terang bulan pisang goreng singkong ubi talas kentang wortel
bayam kangkung sawi kol brokoli terong timun labu pare oyong buncis kapri
jagung padi gandum kedelai kemiri kelapa santan minyak gula garam merica
ketumbar kunyit jahe lengkuas serai kemangi seledri bawang cabai tomat
jeruk lemon madu susu keju mentega coklat kopi teh pala cengkeh kapulaga
adas jintan kecap saus sambal terasi petis tauco oncom tempe tahu agar
puding cendol cincau kolak sagu buku pensil kertas meja kursi lemari rak
laci cermin lampu kipas kalender peta globe atlas kamus novel komik majalah
koran radio televisi komputer laptop ponsel tablet kamera printer speaker
keyboard mouse monitor kabel baterai charger adaptor antena sinyal jaringan
internet data pulsa kuota paket aplikasi program situs blog email pesan
chat grup forum kanal video foto gambar lukisan patung ukiran batik tenun
songket ulos kebaya sarung peci kopiah mukena sajadah tasbih kitab doa
dzikir wirid tahlil kenduri selamatan syukuran hajatan pernikahan khitanan
aqiqah tasyakuran rumah atap dinding lantai pintu jendela tangga kamar
dapur gudang garasi teras balkon halaman pagar gerbang jalan gang lorong
jembatan gedung kantor sekolah kampus klinik apotek pasar toko warung
kedai hotel asrama pondok masjid gereja pura vihara candi makam taman
lapangan stadion kolam museum teater bioskop studio galeri nasi bubur
`;

// Asimilasi nasal me-/pe-: p,t,k,s luluh; b,f,v -> m; d,c,j,z -> n;
// g,h,vokal -> ng; l,m,n,r,w,y -> tanpa nasal.
function nasalPrefix(base, root) {
  const c = root[0];
  if ('aiueo'.includes(c) || c === 'g' || c === 'h') return base + 'ng' + root;
  if (c === 'p') return base + 'm' + root.slice(1);
  if (c === 'b' || c === 'f' || c === 'v') return base + 'm' + root;
  if (c === 't') return base + 'n' + root.slice(1);
  if (c === 'd' || c === 'c' || c === 'j' || c === 'z') return base + 'n' + root;
  if (c === 'k') return base + 'ng' + root.slice(1);
  if (c === 's') return base + 'ny' + root.slice(1);
  return base + root;
}

function derive(root) {
  const out = [root];
  const me = nasalPrefix('me', root);
  const pe = nasalPrefix('pe', root);
  out.push(me, pe, 'ber' + root, 'ter' + root, 'di' + root, 'ke' + root,
    root + 'an', root + 'kan', root + 'i', me + 'kan', me + 'i',
    'di' + root + 'kan', 'di' + root + 'i', pe + 'an',
    'ke' + root + 'an', 'per' + root + 'an', 'ber' + root + 'an',
    'ter' + root + 'kan', 'se' + root, 'memper' + root, 'diper' + root);
  return out;
}

const split = (s) => s.split(/\s+/).filter((w) => w.length >= 3 && w.length <= 9);
const all = new Set([...split(NOUNS), ...split(ADJECTIVES)]);
for (const root of split(ROOTS)) for (const w of derive(root)) {
  if (w.length >= 3 && w.length <= 9) all.add(w);
}
export const WORDS = [...all].sort();
export const WORD_SET = new Set(WORDS);

const PREFIX = new Set();
for (const w of WORDS) for (let i = 1; i < w.length; i++) PREFIX.add(w.slice(0, i));

export const LETTER_VALUE = {
  a: 1, i: 1, n: 1, e: 1, t: 1, r: 1, s: 1, u: 1, o: 1,
  k: 2, l: 2, m: 2, d: 2, p: 2, g: 2, b: 3, h: 3, y: 3,
  c: 4, j: 4, w: 4, f: 5, v: 6, z: 8,
};

// Frekuensi huruf papan: vokal dan konsonan umum Indonesia lebih sering muncul.
export const LETTER_BAG =
  'aaaaaaaaaaaa' + 'iiiiiiiiii' + 'nnnnnnnnn' + 'eeeeeeeee' + 'tttttttt' +
  'rrrrrrrr' + 'sssssss' + 'uuuuuu' + 'oooooo' + 'kkkkkk' + 'llllll' +
  'mmmmmm' + 'ddddd' + 'ppppp' + 'gggg' + 'bbbb' + 'hhhh' + 'yyyy' +
  'ccc' + 'jjj' + 'www' + 'ff' + 'v' + 'z';

export function isWord(w) { return WORD_SET.has(w); }
export function isPrefix(w) { return PREFIX.has(w); }
export function wordValue(w) {
  let s = 0;
  for (const ch of w) s += LETTER_VALUE[ch] || 1;
  return s;
}
export function lengthMultiplier(len) {
  if (len <= 3) return 1;
  if (len === 4) return 1.5;
  if (len === 5) return 2;
  if (len === 6) return 3;
  if (len === 7) return 4;
  return 5;
}
const BY_FIRST = new Map();
for (const w of WORDS) {
  if (!BY_FIRST.has(w[0])) BY_FIRST.set(w[0], []);
  BY_FIRST.get(w[0]).push(w);
}
export function wordsStartingWith(letter) { return BY_FIRST.get(letter) || []; }

// Kata umum tambahan untuk awalan huruf jarang (e, i, n, o, u, w, y, z)
// agar rantai huruf tidak macet, plus akar penting yang belum ada.
const EXTRA = `
emas enak erat esok ember engsel entah enteng etika etiket etnis etos era
erosi esai ekspor ekspresi ekstrak ekstrem ikan ikat ikhlas iklan iklim
ikon ikut ilmu iman imbang imbau imigran imitasi imlek imoral implan impor
impresi imsak imut inai inap indera induk industri infeksi inflasi ingat
ingin ingkar ingkung ingus inisiatif injak inkubasi inovasi input insaf
insan insang insektisida insentif insiden insinyur inspeksi inspirasi
instalasi instruksi instrumen insulasi insulin asuransi intai intan intan
nama nasi naga nadi nafas nafsu nahas naik najis nakal nalar nampak nanas
nangka nanti napas narasi narkoba naruh narum narun narur narut naras
obat orang otak otot obor obral obrol observasi obsesi obyek obyektif
uang ular ubi ubin ubur ubah uban ubat ucap udang udara udik uduk uduk
waktu warna warung waspada wasiat wasit wajib wajah wajar wakil walau
wali wangi wanita wara wargi waris warga waria warin warip warir waris
yakin yatim yayasan yel yel zaman ziarah zikir zona zumba zaitun zakat
fajar fajar fajar fajar fajar fajar fajar fajar fajar fajar fajar fajar
`;
for (const w of split(EXTRA)) all.add(w);
for (const root of ['main', 'ajar', 'kerja', 'latih', 'didik', 'rawat', 'jaga', 'bantu', 'tolong', 'lawan', 'tanding', 'kejar', 'tangkap', 'lepas', 'ikat', 'makan', 'minum', 'tidur', 'duduk', 'diri']) {
  for (const w of derive(root)) if (w.length >= 3 && w.length <= 9) all.add(w);
}
// Gabungkan tambahan ke kamus yang sudah diekspor (mutasi isi, bukan ikatan).
for (const w of all) {
  if (!WORD_SET.has(w)) {
    WORD_SET.add(w);
    WORDS.push(w);
    for (let i = 1; i < w.length; i++) PREFIX.add(w.slice(0, i));
    if (!BY_FIRST.has(w[0])) BY_FIRST.set(w[0], []);
    BY_FIRST.get(w[0]).push(w);
  }
}
WORDS.sort();
// Kata "bagus" untuk kata bonus: kata benda umum 4-8 huruf.
export const NICE_WORDS = [...new Set(split(NOUNS))]
  .filter((w) => w.length >= 4 && w.length <= 8);
