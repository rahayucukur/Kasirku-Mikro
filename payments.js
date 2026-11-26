(() => {
  'use strict';
  const PENDING_KEY = 'kasirku-mikro-qris-pending-v1';

  const modal = `
    <div class="modal-back" id="qris-modal" role="dialog" aria-modal="true" aria-labelledby="qris-title">
      <div class="modal"><h2 id="qris-title">Pembayaran QRIS</h2>
        <p class="muted" style="margin-top:-10px">Buat pesanan QRIS melalui Midtrans Sandbox. Transaksi baru dicatat setelah pembayaran terkonfirmasi.</p>
        <form id="qris-form"><div class="form-grid">
          <div class="field full"><label for="qris-description">Keterangan penjualan</label><input id="qris-description" required minlength="2" maxlength="50" placeholder="Contoh: Penjualan di toko"></div>
          <div class="field full"><label for="qris-amount">Jumlah pembayaran (Rp)</label><input id="qris-amount" type="number" min="1000" max="100000000" step="1" required placeholder="Contoh: 25000"></div>
        </div><div class="form-actions"><button class="btn secondary" type="button" id="qris-cancel">Batal</button><button class="btn" id="qris-submit" type="submit">Buat pembayaran QRIS</button></div></form>
        <div class="muted" style="font-size:12px;margin-top:12px">Catatan: transaksi QRIS ini tidak mengurangi stok produk. Masukkan jumlah akhir secara manual.</div>
      </div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', modal);

  function openQris() {
    document.getElementById('qris-form').reset();
    document.getElementById('qris-modal').classList.add('show');
  }
  function closeQris() { document.getElementById('qris-modal').classList.remove('show'); }
  document.getElementById('qris-cancel').addEventListener('click', closeQris);
  document.getElementById('qris-modal').addEventListener('click', event => { if (event.target.id === 'qris-modal') closeQris(); });

  const quickActions = document.querySelector('.quick');
  if (quickActions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '▣ Bayar QRIS<span>Buat pembayaran via Midtrans</span>';
    button.addEventListener('click', openQris);
    quickActions.append(button);
  }
  const transactionToolbar = document.querySelector('#view-transactions > .toolbar');
  if (transactionToolbar) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn secondary';
    button.textContent = '▣ Bayar QRIS';
    button.addEventListener('click', openQris);
    transactionToolbar.append(button);
  }

  document.getElementById('qris-form').addEventListener('submit', async event => {
    event.preventDefault();
    const submit = document.getElementById('qris-submit');
    const amount = Number(document.getElementById('qris-amount').value);
    const description = document.getElementById('qris-description').value.trim();
    submit.disabled = true;
    submit.textContent = 'Menyiapkan pembayaran…';
    try {
      const response = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, description })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Pembayaran tidak dapat dibuat.');
      localStorage.setItem(PENDING_KEY, JSON.stringify({
        order_id: result.order_id,
        amount: result.amount,
        description,
        created_at: Date.now()
      }));
      window.location.assign(result.redirect_url);
    } catch (error) {
      notify(error.message || 'Terjadi kesalahan. Coba lagi.');
      submit.disabled = false;
      submit.textContent = 'Buat pembayaran QRIS';
    }
  });

  async function checkReturnedPayment() {
    const url = new URL(window.location.href);
    if (url.searchParams.get('payment') !== 'finish') return;
    const orderId = url.searchParams.get('order_id');
    const pending = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null');
    if (!orderId || !pending || pending.order_id !== orderId) {
      notify('Pembayaran kembali ke aplikasi. Periksa riwayat Midtrans jika belum ada transaksi.');
      url.searchParams.delete('payment');
      url.searchParams.delete('order_id');
      history.replaceState({}, '', url);
      return;
    }
    notify('Memeriksa status pembayaran…');
    for (let attempt = 0; attempt < 8; attempt++) {
      try {
        const response = await fetch(`/api/payments/status?order_id=${encodeURIComponent(orderId)}`, { cache: 'no-store' });
        const result = await response.json();
        if (response.ok && result.order_id === orderId) {
          const paid = result.transaction_status === 'settlement' || (result.transaction_status === 'capture' && result.fraud_status === 'accept');
          const sameAmount = Math.round(Number(result.gross_amount)) === Number(pending.amount);
          if (paid && sameAmount) {
            const alreadyRecorded = data.transactions.some(tx => tx.midtransOrderId === orderId);
            if (!alreadyRecorded) {
              data.transactions.unshift({
                id: crypto.randomUUID(), type: 'sale', name: pending.description,
                category: 'Penjualan QRIS', amount: Number(pending.amount), cost: 0,
                quantity: 1, date: todayISO(), paymentMethod: 'QRIS', midtransOrderId: orderId
              });
              save();
            }
            localStorage.removeItem(PENDING_KEY);
            notify('Pembayaran QRIS berhasil dikonfirmasi.');
            break;
          }
          if (['deny', 'cancel', 'expire', 'failure'].includes(result.transaction_status)) {
            localStorage.removeItem(PENDING_KEY);
            notify('Pembayaran belum berhasil. Tidak ada transaksi yang dicatat.');
            break;
          }
        }
      } catch { /* Retry: Midtrans status may take a moment to update. */ }
      if (attempt < 7) await new Promise(resolve => setTimeout(resolve, 2000));
    }
    url.searchParams.delete('payment');
    url.searchParams.delete('order_id');
    history.replaceState({}, '', url);
  }

  checkReturnedPayment();
})();
