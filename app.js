(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const money = (amount) => '$ ' + Math.round(Number(amount) || 0).toLocaleString('es-CL');
  const get = (id) => $(id).value.trim();
  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  let nextProductId = 0;
  let toastTimer;

  function showToast(message) {
    const toast = $('toast');
    toast.textContent = message;
    toast.classList.add('visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 1800);
  }

  function addProduct() {
    nextProductId += 1;
    const row = document.createElement('div');
    row.className = 'product-row';
    row.dataset.productId = String(nextProductId);
    row.innerHTML = `
      <div class="product-field product-description"><label>Nombre del producto</label><input class="product-name" type="text" placeholder="Ej. Pan de hamburguesa" autocomplete="off"></div>
      <div class="product-field"><label>Cantidad</label><input class="product-quantity" type="number" min="0" step="1" value="1" inputmode="decimal"></div>
      <div class="product-field"><label>Precio unitario ($)</label><input class="product-price" type="number" min="0" step="1" value="0" inputmode="numeric"></div>
      <div class="product-subtotal"><span>Subtotal</span><strong class="product-subtotal-value">$ 0</strong></div>
      <button class="remove-product" type="button" aria-label="Eliminar este producto" title="Eliminar producto">×</button>`;
    $('productList').appendChild(row);
    row.addEventListener('input', updateAll);
    row.querySelector('.remove-product').addEventListener('click', () => {
      row.remove();
      updateAll();
      showToast('Producto eliminado');
    });
    updateAll();
    row.querySelector('.product-name').focus({preventScroll: true});
    showToast('Nueva línea agregada');
  }

  function updateAll() {
    let total = 0;
    const items = [];
    const rows = [...$('productList').querySelectorAll('.product-row')];
    rows.forEach((row) => {
      const name = row.querySelector('.product-name').value.trim();
      const quantity = Math.max(0, Number(row.querySelector('.product-quantity').value) || 0);
      const price = Math.max(0, Number(row.querySelector('.product-price').value) || 0);
      const subtotal = Math.round(quantity * price);
      total += subtotal;
      row.querySelector('.product-subtotal-value').textContent = money(subtotal);
      if (name || quantity !== 0 || price !== 0) items.push({name: name || 'Producto', quantity, price, subtotal});
    });

    $('itemCounter').textContent = rows.length + (rows.length === 1 ? ' producto' : ' productos');
    $('editorTotal').textContent = money(total);
    $('previewTotal').textContent = money(total);
    $('previewItems').innerHTML = items.length ? items.map((item) => `
      <div class="receipt-item">
        <div>${escapeHTML(item.name)}</div>
        <div class="receipt-item-detail"><span>${item.quantity} x ${money(item.price)}</span><span>${money(item.subtotal)}</span></div>
      </div>`).join('') : '<div class="empty-receipt">Agrega productos para verlos aquí.</div>';

    const mappings = {
      receiptNumber: 'previewNumber', region: 'previewRegion', storeRut: 'previewRut',
      storeRole: 'previewRole', cashier: 'previewCashier', cashRegister: 'previewRegister',
      branch: 'previewBranch', observation: 'previewObservation'
    };
    Object.entries(mappings).forEach(([source, target]) => { $(target).textContent = get(source) || '—'; });
    $('previewStore').textContent = get('storeName') || 'NOMBRE DEL COMERCIO';
    $('previewAddress').textContent = 'Dirección: ' + (get('storeAddress') || '—');
    $('previewPhone').textContent = 'Teléfono: ' + (get('storePhone') || '—');
    $('previewCommune').textContent = 'Comuna: ' + (get('storeCommune') || '—');

    let dateText = 'Fecha no ingresada';
    if (get('receiptDate')) {
      const date = new Date(get('receiptDate') + 'T12:00:00');
      dateText = new Intl.DateTimeFormat('es-CL', {weekday:'long', day:'2-digit', month:'long', year:'numeric'}).format(date);
      dateText = dateText.charAt(0).toUpperCase() + dateText.slice(1);
    }
    $('previewDate').textContent = dateText + (get('receiptTime') ? ' · ' + get('receiptTime') : '');

    const adjustment = Number(get('roundingAdjustment')) || 0;
    $('previewPaymentMethod').textContent = get('paymentMethod') || '—';
    $('previewReceived').textContent = money(get('amountReceived'));
    $('previewPaid').textContent = money(get('amountPaid') || total + adjustment);
    $('previewAdjustment').textContent = money(adjustment);
    $('previewVat').textContent = money(total * 19 / 119);
  }

  function clearForm() {
    if (!window.confirm('¿Quieres borrar todos los datos del formulario?')) return;
    ['receiptNumber','region','storeName','storeRut','storeRole','storeAddress','storePhone','storeCommune','amountReceived','amountPaid','roundingAdjustment','cashier','cashRegister','branch','observation'].forEach((id) => { $(id).value = ''; });
    $('receiptNumber').value = '0002';
    $('region').value = 'S.I.I. – Regional Chillán';
    $('amountReceived').value = '0';
    $('roundingAdjustment').value = '0';
    $('paymentMethod').value = 'Efectivo';
    $('productList').innerHTML = '';
    nextProductId = 0;
    addProduct();
    updateAll();
    showToast('Formulario limpio');
  }

  $('addProductButton').addEventListener('click', addProduct);
  $('printButton').addEventListener('click', () => { updateAll(); window.print(); });
  $('clearButton').addEventListener('click', clearForm);
  document.querySelectorAll('.editor input, .editor select, .editor textarea').forEach((field) => field.addEventListener('input', updateAll));

  const today = new Date();
  $('receiptDate').value = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');
  addProduct();
  updateAll();
})();
