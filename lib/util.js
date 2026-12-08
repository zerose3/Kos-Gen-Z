export const rp = (n) => new Intl.NumberFormat('id-ID', {style: 'currency', currency: 'IDR', minimumFractionDigits: 0}).format(n);
export const tgl = (d) => new Date(d).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', year: 'numeric'});
export const today = () => new Date().toISOString().slice(0, 10);
export const bulan = () => new Date().toISOString().slice(0, 7);
export const sum = (arr) => arr.reduce((a, b) => a + (b.amount || 0), 0);
