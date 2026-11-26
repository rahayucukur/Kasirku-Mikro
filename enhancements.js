/* Enhancement module injected by the service worker after the original app loads. */
(() => {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
    .edit-btn{border:0;background:#e8f4ee;color:#176b52;padding:6px 9px;border-radius:8px;font-weight:700;margin-right:5px}
    .edit-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px}.edit-fields .wide{grid-column:1/-1}
    @media(max-width:560px){.edit-fields{grid-template-columns:1fr}.edit-fields .wide{grid-column:auto}}
  `;
  document.head.append(style);

  const modalMarkup = `
    <div class="modal-back" id="edit-product-modal" role="dialog" aria-modal="true" aria-labelledby="edit-product-title">
      <div class="modal"><h2 id="edit-product-title">Edit produk</h2>
        <form id="edit-product-form"><input id="edit-product-id" type="hidden">
          <div class="edit-fields">
            <div class="field wide"><label for="edit-product-name">Nama produk</label><input id="edit-product-name" required maxlength="60"></div>
            <div class="field"><label for="edit-product-price">Harga jual (Rp)</label><input id="edit-product-price" type="number" min="0" step="1" required></div>
            <div class="field"><label for="edit-product-cost">Modal / HPP (Rp)</label><input id="edit-product-cost" type="number" min="0" step="1" required></div>
            <div class="field wide"><label for="edit-product-stock">Stok</label><input id="edit-product-stock" type="number" min="0" step="1" required></div>
          </div>
          <div class="form-actions"><button class="btn secondary" type="button" data-close="edit-product-modal">Batal</button><button class="btn" type="submit">Simpan perubahan</button></div>
        </form>
      </div>
    </div>
    <div class="modal-back" id="edit-transaction-modal" role="dialog" aria-modal="true" aria-labelledby="edit-transaction-title">
      <div class="modal"><h2 id="edit-transaction-title">Edit transaksi</h2>
        <form id="edit-transaction-form"><input id="edit-transaction-id" type="hidden">
          <div class="edit-fields">
            <div class="field"><label for="edit-tx-date">Tanggal</label><input id="edit-tx-date" type="date" required></div>
            <div class="field" id="edit-tx-product-wrap"><label for="edit-tx-product">Produk</label><select id="edit-tx-product" required></select></div>
            <div class="field" id="edit-tx-quantity-wrap"><label for="edit-tx-quantity">Jumlah terjual</label><input id="edit-tx-quantity" type="number" min="1" step="1" required></div>
            <div class="field wide" id="edit-tx-name-wrap"><label for="edit-tx-name">Keterangan</label><input id="edit-tx-name" maxlength="100"></div>
            <div class="field" id="edit-tx-category-wrap"><label for="edit-tx-category">Kategori</label><select id="edit-tx-category"><option>Bahan baku</option><option>Operasional</option><option>Transportasi</option><option>Listrik & air</option><option>Sewa</option><option>Lainnya</option></select></div>
            <div class="field" id="edit-tx-amount-wrap"><label for="edit-tx-amount">Jumlah (Rp)</label><input id="edit-tx-amount" type="number" min="1" step="1"></div>
            <div class="field wide" id="edit-tx-total-wrap"><div class="report-box"><small>Total penjualan</small><strong id="edit-tx-total">Rp0</strong></div></div>
          </div>
          <div class="form-actions"><button class="btn secondary" type="button" data-close="edit-transaction-modal">Batal</button><button class="btn" type="submit">Simpan perubahan</button></div>
        </form>
      </div>
    </div>`;
  document.body.insertAdjacentHTML('beforeend', modalMarkup);

  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => closeModal(button.dataset.close)));
  document.querySelectorAll('#edit-product-modal,#edit-transaction-modal').forEach(backdrop => backdrop.addEventListener('click', event => {
    if (event.target === backdrop) closeModal(backdrop.id);
  }));

  function openProductEditor(id) {
    const product = data.products.find(item => item.id === id);
    if (!product) return notify('Produk tidak ditemukan.');
    document.getElementById('edit-product-id').value = product.id;
    document.getElementById('edit-product-name').value = product.name;
    document.getElementById('edit-product-price').value = product.price;
    document.getElementById('edit-product-cost').value = product.cost;
    document.getElementById('edit-product-stock').value = product.stock;
    showModal('edit-product-modal');
  }

  document.getElementById('edit-product-form').addEventListener('submit', event => {
    event.preventDefault();
    const product = data.products.find(item => item.id === document.getElementById('edit-product-id').value);
    if (!product) return notify('Produk tidak ditemukan.');
    product.name = document.getElementById('edit-product-name').value.trim();
    product.price = Number(document.getElementById('edit-product-price').value);
    product.cost = Number(document.getElementById('edit-product-cost').value);
    product.stock = Number(document.getElementById('edit-product-stock').value);
    closeModal('edit-product-modal');
    save();
    notify('Perubahan produk berhasil disimpan.');
  });

  const originalRenderProducts = renderProducts;
  renderProducts = function () {
    originalRenderProducts();
    document.querySelectorAll('#product-list .product').forEach((card, index) => {
      const product = data.products[index];
      if (!product || card.querySelector('.edit-product-btn')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'edit-btn edit-product-btn';
      button.textContent = 'Edit';
      button.addEventListener('click', () => openProductEditor(product.id));
      card.querySelector('.product-bottom').prepend(button);
    });
  };

  function updateEditSaleTotal() {
    const product = data.products.find(item => item.id === document.getElementById('edit-tx-product').value);
    const quantity = Number(document.getElementById('edit-tx-quantity').value || 0);
    document.getElementById('edit-tx-total').textContent = rupiah((product?.price || 0) * quantity);
  }
  document.getElementById('edit-tx-product').addEventListener('change', updateEditSaleTotal);
  document.getElementById('edit-tx-quantity').addEventListener('input', updateEditSaleTotal);

  function openTransactionEditor(id) {
    const tx = data.transactions.find(item => item.id === id);
    if (!tx) return notify('Transaksi tidak ditemukan.');
    document.getElementById('edit-transaction-id').value = id;
    document.getElementById('edit-tx-date').value = tx.date;
    const isSale = tx.type === 'sale';
    ['edit-tx-product-wrap','edit-tx-quantity-wrap','edit-tx-total-wrap'].forEach(key => document.getElementById(key).hidden = !isSale);
    ['edit-tx-name-wrap','edit-tx-category-wrap','edit-tx-amount-wrap'].forEach(key => document.getElementById(key).hidden = isSale);
    if (isSale) {
      const select = document.getElementById('edit-tx-product');
      select.innerHTML = data.products.map(product => `<option value="${esc(product.id)}">${esc(product.name)} — ${rupiah(product.price)}</option>`).join('');
      if (!data.products.some(product => product.id === tx.productId) && tx.productId) {
        select.insertAdjacentHTML('beforeend', `<option value="${esc(tx.productId)}">${esc(tx.name)} (produk telah dihapus)</option>`);
      }
      select.value = tx.productId || '';
      document.getElementById('edit-tx-quantity').value = tx.quantity || 1;
      updateEditSaleTotal();
    } else {
      document.getElementById('edit-tx-name').value = tx.name;
      document.getElementById('edit-tx-category').value = tx.category;
      document.getElementById('edit-tx-amount').value = tx.amount;
    }
    showModal('edit-transaction-modal');
  }

  document.getElementById('edit-transaction-form').addEventListener('submit', event => {
    event.preventDefault();
    const tx = data.transactions.find(item => item.id === document.getElementById('edit-transaction-id').value);
    if (!tx) return notify('Transaksi tidak ditemukan.');
    tx.date = document.getElementById('edit-tx-date').value;
    if (tx.type === 'sale') {
      const previousProduct = data.products.find(product => product.id === tx.productId);
      const nextProduct = data.products.find(product => product.id === document.getElementById('edit-tx-product').value);
      const nextQuantity = Number(document.getElementById('edit-tx-quantity').value);
      if (!nextProduct) return notify('Produk tujuan tidak tersedia.');
      if (!Number.isInteger(nextQuantity) || nextQuantity < 1) return notify('Jumlah terjual harus minimal 1.');
      if (previousProduct) previousProduct.stock += Number(tx.quantity || 0);
      if (nextProduct.stock < nextQuantity) {
        if (previousProduct) previousProduct.stock -= Number(tx.quantity || 0);
        return notify('Stok tidak mencukupi untuk perubahan ini.');
      }
      nextProduct.stock -= nextQuantity;
      tx.productId = nextProduct.id;
      tx.name = nextProduct.name;
      tx.quantity = nextQuantity;
      tx.amount = nextProduct.price * nextQuantity;
      tx.cost = nextProduct.cost * nextQuantity;
      tx.category = 'Penjualan';
    } else {
      const name = document.getElementById('edit-tx-name').value.trim();
      const amount = Number(document.getElementById('edit-tx-amount').value);
      if (!name || !Number.isFinite(amount) || amount <= 0) return notify('Lengkapi keterangan dan jumlah dengan benar.');
      tx.name = name;
      tx.category = document.getElementById('edit-tx-category').value;
      tx.amount = amount;
    }
    closeModal('edit-transaction-modal');
    save();
    notify('Perubahan transaksi berhasil disimpan.');
  });

  const originalRenderTransactions = renderTransactions;
  renderTransactions = function () {
    originalRenderTransactions();
    document.querySelectorAll('#transaction-rows tr').forEach((row, index) => {
      const tx = data.transactions.filter(item => {
        const filter = document.getElementById('filter-type')?.value || 'all';
        return filter === 'all' || item.type === filter;
      })[index];
      if (!tx || row.querySelector('.edit-transaction-btn')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'edit-btn edit-transaction-btn';
      button.textContent = 'Edit';
      button.addEventListener('click', () => openTransactionEditor(tx.id));
      row.lastElementChild.prepend(button);
    });
  };

  render();
})();
