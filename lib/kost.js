// GANTI data di bawah ini dengan data kos Anda yang sebenarnya.
export const KOST={
 name:'KOS GEN Z',
 tagline:'Temukan tempat tinggal yang nyaman untukmu.',
 address:'Jl. Tambak Pring Timur V No.18, Asem Rowo, Kec. Asem Rowo, Surabaya, Jawa Timur 60182',
 whatsapp:'085928840438',
 instagram:'',
 hours:'',
 mapsQuery:'-7.248417,112.705972',   // opsional: nama tempat atau koordinat, contoh: 'Kos Gen Z Surabaya' atau '-7.2575,112.7521'
 mapsLink:'https://maps.app.goo.gl/LmM2UMXccuCiT3r69'     // opsional: tempel link Google Maps kos Anda
};
export const waNumber=n=>String(n).replace(/\D/g,'').replace(/^0/,'62');
export const waLink=(t='Halo KOS GEN Z, saya ingin bertanya tentang kamar.')=>`https://wa.me/${waNumber(KOST.whatsapp)}?text=${encodeURIComponent(t)}`;
export const mapEmbed=()=>`https://maps.google.com/maps?q=${encodeURIComponent(KOST.mapsQuery||KOST.address)}&output=embed`;
export const mapLink=()=>KOST.mapsLink||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(KOST.mapsQuery||KOST.address)}`;
