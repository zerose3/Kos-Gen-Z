'use server';
import {db, back} from '@/lib/auth';

export async function saveExpense(formData) {
  const s = db();
  const id = formData.get('id');
  const data = {
    expense_date: formData.get('expense_date'),
    category: formData.get('category'),
    description: formData.get('description'),
    amount: Number(formData.get('amount'))
  };

  if (id) {
    await s.from('expenses').update(data).eq('id', id);
  } else {
    await s.from('expenses').insert(data);
  }

  back('/owner/expenses', 'Pengeluaran berhasil disimpan');
}

export async function deleteExpense(formData) {
  const s = db();
  const id = formData.get('id');
  await s.from('expenses').delete().eq('id', id);
  back('/owner/expenses', 'Pengeluaran berhasil dihapus');
}
