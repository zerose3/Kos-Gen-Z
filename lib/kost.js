// Data kontak dan lokasi KOS GEN Z. Ubah nilai di bawah jika ada perubahan.
export const KOST={
 name:'KOS GEN Z',
 tagline:'Temukan tempat tinggal yang nyaman untukmu.',
 address:'Jl. Tambak Pring Timur V No.18, Asem Rowo, Kec. Asem Rowo, Surabaya, Jawa Timur 60182',
 whatsapp:'085928840438',
 instagram:'',   // kosongkan = tidak ditampilkan
 hours:'',       // kosongkan = tidak ditampilkan
 mapsQuery:'-7.248417,112.705972',
 mapsLink:'https://maps.app.goo.gl/LmM2UMXccuCiT3r69'
};
export const waNumber=n=>String(n).replace(/\D/g,'').replace(/^0/,'62');
export const waLink=(t='Halo KOS GEN Z, saya ingin bertanya tentang kamar.')=>`https://wa.me/${waNumber(KOST.whatsapp)}?text=${encodeURIComponent(t)}`;
export const mapEmbed=()=>`https://maps.google.com/maps?q=${encodeURIComponent(KOST.mapsQuery||KOST.address)}&output=embed`;
export const mapLink=()=>KOST.mapsLink||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(KOST.mapsQuery||KOST.address)}`;
