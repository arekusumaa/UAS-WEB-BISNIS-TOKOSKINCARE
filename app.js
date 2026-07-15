const DB = {
  products: [],
  transactions: [],
  finance: [],
  customers: [],
  user: null,
};

function load() {
  const raw = localStorage.getItem("glowbeauty");
  if (raw) {
    const d = JSON.parse(raw);
    DB.products = d.products || [];
    DB.transactions = d.transactions || [];
    DB.finance = d.finance || [];
    DB.customers = d.customers || [];
    DB.user = d.user || null;
    DB.products.forEach((p) => {
      if (p.brand === undefined) p.brand = "";
      if (p.skinType === undefined) p.skinType = "";
      if (p.expired === undefined) p.expired = "";
      if (p.image === undefined) p.image = "";
    });
    DB.transactions.forEach((t) => {
      if (t.discount === undefined) t.discount = 0;
      if (t.bagFee === undefined) t.bagFee = 0;
      if (t.payment === undefined) t.payment = "Tunai";
      if (t.customerId === undefined) t.customerId = null;
    });
    DB.finance.forEach((f) => { if (f.supplier === undefined) f.supplier = ""; });
  } else {
    seed();
  }
}
function save() {
  localStorage.setItem("glowbeauty", JSON.stringify({
    products: DB.products, transactions: DB.transactions, finance: DB.finance, user: DB.user,
  }));
}
function seed() {
  const exp = (months) => {
    const d = new Date(); d.setMonth(d.getMonth() + months);
    return d.toISOString().slice(0, 10);
  };
  DB.products = [
    { id: id(), name: "Serum Glowing Vit C", category: "Serum", brand: "GlowLab", skinType: "Kombinasi", expired: exp(18), modal: 45000, jual: 89000, stok: 24, satuan: "pcs" },
    { id: id(), name: "Moisturizer Rose", category: "Moisturizer", brand: "Bellarosa", skinType: "Kering", expired: exp(2), modal: 38000, jual: 75000, stok: 18, satuan: "pcs" },
    { id: id(), name: "Gentle Cleanser", category: "Cleanser", brand: "GlowLab", skinType: "Sensitif", expired: exp(24), modal: 28000, jual: 55000, stok: 30, satuan: "pcs" },
    { id: id(), name: "Sunscreen SPF 50", category: "Sun Protection", brand: "Sunée", skinType: "Berminyak", expired: exp(1), modal: 42000, jual: 95000, stok: 12, satuan: "pcs" },
    { id: id(), name: "Face Mist Lavender", category: "Toner", brand: "Bellarosa", skinType: "Normal", expired: exp(12), modal: 22000, jual: 48000, stok: 40, satuan: "pcs" },
  ];
  const t = new Date().toISOString().slice(0, 10);
  DB.transactions = [
    { id: id(), date: t, items: [{ pid: DB.products[0].id, name: DB.products[0].name, qty: 2, subtotal: 178000 }], discount: 0, payment: "Tunai", customerId: null, total: 178000 },
    { id: id(), date: t, items: [{ pid: DB.products[2].id, name: DB.products[2].name, qty: 1, subtotal: 55000 }], discount: 5000, payment: "E-Wallet", customerId: null, total: 50000 },
  ];
  DB.finance = [
    { id: id(), date: t, type: "keluar", category: "Stok Barang", amount: 320000, supplier: "Distributor Skincare ID", note: "Restok Serum" },
    { id: id(), date: t, type: "masuk", category: "Lainnya", amount: 50000, supplier: "", note: "Setoran tunai" },
  ];
  DB.customers = [
    { id: id(), name: "Anindya", phone: "0812-3456-7890", skinType: "Berminyak", concern: "Jerawat & Brighter", notes: "Mahasiswa, suka promo" },
    { id: id(), name: "Ratna", phone: "0821-9988-2233", skinType: "Kering", concern: "Anti-aging", notes: "Wanita karir, rutin belanja bulanan" },
  ];
  save();
}
function id() { return Math.random().toString(36).slice(2, 9); }
function fmt(n) { return "Rp " + Number(n).toLocaleString("id-ID"); }
function today() { return new Date().toISOString().slice(0, 10); }
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 2200);
}

const views = {
  dashboard: document.getElementById("view-dashboard"),
  produk: document.getElementById("view-produk"),
  transaksi: document.getElementById("view-transaksi"),
  keuangan: document.getElementById("view-keuangan"),
  laporan: document.getElementById("view-laporan"),
  pelanggan: document.getElementById("view-pelanggan"),
};
const titles = { dashboard: "Dashboard", produk: "Produk", transaksi: "Transaksi", keuangan: "Keuangan", laporan: "Laporan", pelanggan: "Pelanggan" };

document.querySelectorAll(".nav-item").forEach((a) => {
  a.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
    a.classList.add("active");
    const v = a.dataset.view;
    Object.keys(views).forEach((k) => views[k].classList.add("hidden"));
    views[v].classList.remove("hidden");
    document.getElementById("page-title").textContent = titles[v];
    render(v);
  });
});

function render(v) {
  if (v === "dashboard") renderDashboard();
  if (v === "produk") renderProduk();
  if (v === "transaksi") renderTransaksi();
  if (v === "keuangan") renderKeuangan();
  if (v === "laporan") renderLaporan();
  if (v === "pelanggan") renderPelanggan();
}

function totals() {
  const penjualan = DB.transactions.reduce((s, t) => s + t.total, 0);
  const masuk = DB.finance.filter((f) => f.type === "masuk").reduce((s, f) => s + f.amount, 0);
  const keluar = DB.finance.filter((f) => f.type === "keluar").reduce((s, f) => s + f.amount, 0);
  const totalPemasukan = penjualan + masuk;
  const laba = penjualan - DB.transactions.reduce((s, t) => {
    return s + t.items.reduce((ss, i) => ss + (DB.products.find((p) => p.id === i.pid)?.modal || 0) * i.qty, 0);
  }, 0);
  const saldo = totalPemasukan - keluar;
  return { penjualan, masuk, keluar, laba, saldo };
}

function nearExpiry() {
  const now = new Date();
  const limit = new Date(); limit.setDate(now.getDate() + 90);
  return DB.products.filter((p) => p.expired && new Date(p.expired) <= limit);
}
function renderDashboard() {
  const t = totals();
  const last7 = last7Sales();
  const max = Math.max(1, ...last7.map((d) => d.val));
  const lowStock = DB.products.filter((p) => p.stok <= 10);
  const expSoon = nearExpiry();
  const warn = [...lowStock.map((p) => ({ txt: `Stok menipis: ${p.name} (${p.stok})`, cls: "low" })),
    ...expSoon.map((p) => ({ txt: `Kedaluwarsa ${p.expired}: ${p.name}`, cls: new Date(p.expired) < new Date() ? "low" : "" }))];
  views.dashboard.innerHTML = `
    ${warn.length ? `<div class="panel" style="border:1px solid var(--pink);background:linear-gradient(135deg,#fff,#fdf3f8)">
      <div class="panel-head"><h3>🔔 Peringatan Toko</h3></div>
      ${warn.map((w) => `<div style="display:flex;gap:8px;align-items:center;padding:7px 0"><span class="tag ${w.cls}">⚠</span><span style="font-size:13.5px">${w.txt}</span></div>`).join("")}
    </div>` : ""}
    <div class="cards">
      <div class="card"><div class="c-label">Total Penjualan</div><div class="c-value">${fmt(t.penjualan)}</div><div class="c-icon">💜</div></div>
      <div class="card"><div class="c-label">Pengeluaran</div><div class="c-value">${fmt(t.keluar)}</div><div class="c-icon">🧾</div></div>
      <div class="card"><div class="c-label">Laba Kotor</div><div class="c-value">${fmt(t.laba)}</div><div class="c-icon">✨</div></div>
      <div class="card"><div class="c-label">Saldo Kas</div><div class="c-value">${fmt(t.saldo)}</div><div class="c-icon">💎</div></div>
    </div>
    <div class="grid-2">
      <div class="panel">
        <div class="panel-head"><h3>Penjualan 7 Hari Terakhir</h3></div>
        <div class="bar-chart">
          ${last7.map((d) => `
            <div class="bar-col">
              <div class="bar-val">${d.val ? fmt(d.val).replace("Rp ","").replace(",00","") : ""}</div>
              <div class="bar" style="height:${Math.round((d.val / max) * 150)}px"></div>
              <div class="bar-label">${d.label}</div>
            </div>`).join("")}
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Transaksi Terbaru</h3></div>
        ${DB.transactions.slice().reverse().slice(0, 5).map((tr) =>
          `<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)">
            <div><div style="font-size:13.5px">${tr.items.length} item · ${tr.date}</div>
            <div style="font-size:12px;color:var(--text-soft)">${tr.items.map((i)=>i.name).join(", ")}</div></div>
            <div style="font-weight:600;color:var(--purple-deep)">${fmt(tr.total)}</div>
          </div>`).join("") || '<div class="empty">Belum ada transaksi</div>'}
      </div>
    </div>`;
}

function last7Sales() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const val = DB.transactions.filter((t) => t.date === ds).reduce((s, t) => s + t.total, 0);
    days.push({ label: d.toLocaleDateString("id-ID", { weekday: "short" }), val });
  }
  return days;
}

function renderProduk() {
  views.produk.innerHTML = `
    <div class="toolbar">
      <span class="pill">🧴 ${DB.products.length} Produk</span>
      <div class="spacer"></div>
      <input id="search-p" placeholder="Cari produk..." />
      <select id="filter-cat"><option value="">Semua Kategori</option></select>
      <button class="btn-primary" id="add-p">+ Tambah Produk</button>
    </div>
    <div class="prod-grid" id="p-grid"></div>`;
  const cats = [...new Set(DB.products.map((p) => p.category))];
  cats.forEach((c) => document.getElementById("filter-cat").insertAdjacentHTML("beforeend", `<option>${c}</option>`));
  document.getElementById("add-p").onclick = () => productModal();
  document.getElementById("search-p").oninput = drawProducts;
  document.getElementById("filter-cat").onchange = drawProducts;
  drawProducts();
}

function expBadge(exp) {
  if (!exp) return "-";
  const d = new Date(exp);
  const now = new Date();
  const in90 = new Date(); in90.setDate(now.getDate() + 90);
  if (d < now) return `<span class="tag low">${exp} ⚠</span>`;
  if (d <= in90) return `<span class="tag low">${exp}</span>`;
  return exp;
}
function imgTag(p) {
  if (p && p.image) return `<img class="p-img" src="${p.image}" alt="${p.name}" />`;
  return `<div class="p-img-ph">${(p && p.name ? p.name[0] : "G")}</div>`;
}
function mediaTag(p) {
  if (p && p.image) return `<img src="${p.image}" alt="${p.name}" />`;
  return `<div style="width:100%;height:100%;display:grid;place-items:center;color:var(--purple-deep);font-family:'Playfair Display',serif;font-size:46px">${(p && p.name ? p.name[0] : "G")}</div>`;
}

function drawProducts() {
  const q = document.getElementById("search-p").value.toLowerCase();
  const c = document.getElementById("filter-cat").value;
  const rows = DB.products.filter((p) =>
    (!q || p.name.toLowerCase().includes(q)) && (!c || p.category === c));
  document.getElementById("p-grid").innerHTML = rows.map((p) => `
    <div class="prod-card">
      <div class="prod-media">${mediaTag(p)}
        <div class="prod-overlay"><div class="pn">${p.name}</div><div class="pp">${fmt(p.jual)}</div></div>
      </div>
      <div class="prod-info">
        <div class="prod-meta">
          <span class="tag">${p.category}</span>
          ${p.skinType ? `<span class="tag">${p.skinType}</span>` : ""}
          ${p.brand ? `<span class="tag">${p.brand}</span>` : ""}
        </div>
        <div class="prod-stok">Stok ${p.stok} ${p.satuan} ${p.stok <= 10 ? '<span class="tag low">menipis</span>' : ""} · ${expBadge(p.expired)}</div>
        <div class="prod-actions">
          <button class="btn-ghost" data-edit="${p.id}">Edit</button>
          <button class="btn-pink" data-del="${p.id}">Hapus</button>
        </div>
      </div>
    </div>`).join("") || '<div class="empty" style="grid-column:1/-1">Tidak ada produk</div>';
  document.querySelectorAll("[data-edit]").forEach((b) => b.onclick = () => productModal(b.dataset.edit));
  document.querySelectorAll("[data-del]").forEach((b) => b.onclick = () => {
    if (confirm("Hapus produk ini?")) { DB.products = DB.products.filter((p) => p.id !== b.dataset.del); save(); drawProducts(); toast("Produk dihapus"); }
  });
}

function productModal(pid) {
  const p = pid ? DB.products.find((x) => x.id === pid) : null;
  openModal(`
    <h3>${p ? "Edit Produk" : "Tambah Produk"}</h3>
    <div class="form-row"><label>Nama Produk</label><input id="m-name" value="${p ? p.name : ""}" /></div>
    <div class="form-grid">
      <div class="form-row"><label>Brand</label><input id="m-brand" value="${p ? p.brand : ""}" placeholder="GlowLab" /></div>
      <div class="form-row"><label>Kategori</label><input id="m-cat" value="${p ? p.category : ""}" placeholder="Serum, Moisturizer..." /></div>
    </div>
    <div class="form-grid">
      <div class="form-row">
        <label>Jenis Kulit</label>
        <select id="m-skin"><option value="">Pilih</option>${["Normal","Kering","Berminyak","Kombinasi","Sensitif"].map((s) => `<option ${p && p.skinType === s ? "selected" : ""}>${s}</option>`).join("")}</select>
      </div>
      <div class="form-row"><label>Kedaluwarsa (BBD)</label><input id="m-exp" type="date" value="${p ? p.expired : ""}" /></div>
    </div>
    <div class="form-row">
      <label>Gambar Produk</label>
      <input type="file" id="m-img" accept="image/*" />
      ${p && p.image ? `<div style="margin-top:8px"><img class="p-img" style="width:64px;height:64px" src="${p.image}" alt="preview" /></div>` : ""}
    </div>
    <div class="form-grid">
      <div class="form-row"><label>Harga Modal</label><input id="m-modal" type="number" value="${p ? p.modal : ""}" /></div>
      <div class="form-row"><label>Harga Jual</label><input id="m-jual" type="number" value="${p ? p.jual : ""}" /></div>
    </div>
    <div class="form-grid">
      <div class="form-row"><label>Stok</label><input id="m-stok" type="number" value="${p ? p.stok : 0}" /></div>
      <div class="form-row"><label>Satuan</label><input id="m-sat" value="${p ? p.satuan : "pcs"}" /></div>
    </div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-primary" id="m-save">Simpan</button>
    </div>`);
  document.getElementById("m-save").onclick = () => {
    const name = document.getElementById("m-name").value.trim();
    if (!name) return toast("Nama wajib diisi");
    const finish = (image) => {
      const data = {
        name, brand: document.getElementById("m-brand").value.trim(),
        category: document.getElementById("m-cat").value.trim() || "Lainnya",
        skinType: document.getElementById("m-skin").value,
        expired: document.getElementById("m-exp").value,
        image, satuan: document.getElementById("m-sat").value.trim() || "pcs",
        modal: +document.getElementById("m-modal").value || 0,
        jual: +document.getElementById("m-jual").value || 0,
        stok: +document.getElementById("m-stok").value || 0,
      };
      if (p) Object.assign(p, data); else DB.products.push({ id: id(), ...data });
      save(); closeModal(); drawProducts(); toast("Tersimpan");
    };
    const fileInput = document.getElementById("m-img");
    if (fileInput.files && fileInput.files[0]) {
      const r = new FileReader();
      r.onload = (e) => finish(e.target.result);
      r.readAsDataURL(fileInput.files[0]);
    } else {
      finish(p ? p.image : "");
    }
  };
}

let cart = [];
function renderTransaksi() {
  cart = [];
  views.transaksi.innerHTML = `
    <div class="toolbar">
      <span class="pill">🛒 Buat Transaksi Penjualan</span>
    </div>
    <div class="grid-2">
      <div class="panel">
        <div class="panel-head"><h3>Pilih Produk</h3></div>
        <div id="prod-list"></div>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>🛍 Keranjang</h3></div>
        <div class="form-grid" style="margin-bottom:12px">
          <div class="form-row"><label>Pelanggan</label>
            <select id="tr-cust"><option value="">Umum</option>${DB.customers.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></div>
          <div class="form-row"><label>Metode Bayar</label>
            <select id="tr-pay">
              <option value="Tunai">Tunai</option>
              <option value="Transfer">Transfer</option>
              <option value="QRIS">QRIS</option>
              <option value="E-Wallet">E-Wallet</option>
            </select>
          </div>
        </div>
        <div class="form-grid" style="margin-bottom:12px;display:none" id="tr-bank-wrap">
          <div class="form-row"><label>Bank Tujuan (Transfer)</label>
            <select id="tr-bank">
              <option>BCA</option><option>Mandiri</option><option>BRI</option><option>Bank Jateng</option><option>Bank Lainnya</option>
            </select>
          </div>
          <div></div>
        </div>
        <div class="cart" id="cart-box"><div class="empty">Belum ada item</div></div>
        <button class="btn-pay" id="checkout-tr" style="width:100%">💳 Proses Pembayaran</button>
        <button class="btn-primary" id="save-tr" style="width:100%;margin-top:8px;display:none">💳 Proses Pembayaran</button>
      </div>
    </div>`;
  document.getElementById("prod-list").innerHTML = DB.products.map((p) => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:11px 0;border-bottom:1px solid var(--line)">
      <div style="display:flex;gap:12px;align-items:center">${imgTag(p)}
      <div><div style="font-size:14px"><strong>${p.name}</strong></div>
      <div style="font-size:12px;color:var(--text-soft)">${fmt(p.jual)} · stok ${p.stok}</div></div></div>
      <button class="btn-ghost" data-add="${p.id}">+ Tambah</button>
    </div>`).join("") || '<div class="empty">Tambah produk dulu</div>';
  document.querySelectorAll("[data-add]").forEach((b) => b.onclick = () => addToCart(b.dataset.add));
  document.getElementById("tr-pay").onchange = () => {
    const pay = document.getElementById("tr-pay").value;
    document.getElementById("tr-bank-wrap").style.display = pay === "Transfer" ? "grid" : "none";
    const isTunai = pay === "Tunai";
    document.getElementById("checkout-tr").style.display = isTunai ? "block" : "none";
    document.getElementById("save-tr").style.display = isTunai ? "none" : "block";
  };
  document.getElementById("checkout-tr").onclick = () => checkoutTransaction();
  document.getElementById("save-tr").onclick = () => saveTransaction(false);
  drawCart();
}

function addToCart(pid) {
  const p = DB.products.find((x) => x.id === pid);
  if (!p || p.stok <= 0) return toast("Stok habis");
  const c = cart.find((i) => i.pid === pid);
  if (c) c.qty++; else cart.push({ pid, name: p.name, qty: 1, jual: p.jual });
  drawCart();
}
function drawCart() {
  const box = document.getElementById("cart-box");
  if (!cart.length) { box.innerHTML = '<div class="empty">Belum ada item</div>'; return; }
  const sub = cart.reduce((s, i) => s + i.jual * i.qty, 0);
  box.innerHTML = cart.map((i) => {
    const p = DB.products.find((x) => x.id === i.pid);
    return `<div class="cart-item">
      <div style="display:flex;gap:10px;align-items:center">${imgTag(p)}
      <div><div style="font-size:13.5px"><strong>${i.name}</strong></div>
      <div style="font-size:12px;color:var(--text-soft)">${fmt(i.jual)}/item · stok ${p ? p.stok : 0}</div></div></div>
      <div class="qty-box">
        <button data-min="${i.pid}">−</button>
        <input value="${i.qty}" data-q="${i.pid}" />
        <button data-plus="${i.pid}">+</button>
      </div>
    </div>`;
  }).join("") +
    `<div class="cart-total"><span>Subtotal</span><span>${fmt(sub)}</span></div>
     <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:10px">
       <label style="font-size:13px;color:var(--text-soft)">Diskon (Rp)</label>
       <input id="tr-disc" type="number" value="0" min="0" style="width:130px;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit" />
     </div>
     <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:10px">
       <label style="font-size:13px;color:var(--text-soft)"><input type="checkbox" id="tr-bag" style="margin-right:6px;vertical-align:middle" />Keranjang</label>
       <input id="tr-bag-amt" type="number" value="1000" min="0" disabled style="width:110px;padding:8px;border:1px solid var(--line);border-radius:8px;font-family:inherit" />
     </div>
     <div class="cart-total"><span>Biaya Keranjang</span><span id="bag-disp">Rp 0</span></div>
     <div class="cart-total"><span>Total Bayar</span><span id="tr-net">${fmt(sub)}</span></div>`;
  const recalc = () => {
    let d = Math.min(sub, +disc.value || 0);
    const bag = document.getElementById("tr-bag").checked ? (+document.getElementById("tr-bag-amt").value || 0) : 0;
    document.getElementById("bag-disp").textContent = fmt(bag);
    document.getElementById("tr-net").textContent = fmt(sub - d + bag);
  };
  const disc = document.getElementById("tr-disc");
  disc.oninput = () => { let d = +disc.value || 0; if (d > sub) { d = sub; disc.value = sub; } recalc(); };
  document.getElementById("tr-bag").onchange = () => {
    document.getElementById("tr-bag-amt").disabled = !document.getElementById("tr-bag").checked;
    recalc();
  };
  document.getElementById("tr-bag-amt").oninput = recalc;
  document.querySelectorAll("[data-min]").forEach((b) => b.onclick = () => {
    const c = cart.find((i) => i.pid === b.dataset.min); c.qty--; if (c.qty <= 0) cart = cart.filter((x) => x.pid !== c.pid); drawCart();
  });
  document.querySelectorAll("[data-plus]").forEach((b) => b.onclick = () => {
    const p = DB.products.find((x) => x.id === b.dataset.plus);
    const c = cart.find((i) => i.pid === b.dataset.plus);
    if (c.qty >= p.stok) return toast("Stok tidak cukup"); c.qty++; drawCart();
  });
  document.querySelectorAll("[data-q]").forEach((inp) => inp.oninput = () => {
    const c = cart.find((i) => i.pid === inp.dataset.q);
    const p = DB.products.find((x) => x.id === inp.dataset.q);
    let v = +inp.value || 0; if (v > p.stok) v = p.stok; c.qty = v; drawCart();
  });
}
function checkoutTransaction() {
  if (document.getElementById("tr-pay").value !== "Tunai") {
    return toast("Checkout hanya untuk pembayaran Tunai (beli di tempat)");
  }
  saveTransaction(true);
}
function saveTransaction(isCheckout) {
  if (!cart.length) return toast("Keranjang kosong");
  const items = cart.map((i) => ({ pid: i.pid, name: i.name, qty: i.qty, subtotal: i.jual * i.qty }));
  const sub = items.reduce((s, i) => s + i.subtotal, 0);
  const disc = Math.min(sub, +document.getElementById("tr-disc").value || 0);
  const bagFee = document.getElementById("tr-bag").checked ? (+document.getElementById("tr-bag-amt").value || 0) : 0;
  const net = sub - disc + bagFee;
  cart.forEach((i) => { const p = DB.products.find((x) => x.id === i.pid); p.stok -= i.qty; });
  const paySel = document.getElementById("tr-pay").value;
  const payment = paySel === "Transfer" ? "Transfer · " + document.getElementById("tr-bank").value : paySel;
  const tr = {
    id: id(), date: today(), items, discount: disc, bagFee,
    payment,
    customerId: document.getElementById("tr-cust").value || null, total: net,
  };
  DB.transactions.push(tr);
  save(); renderTransaksi(); render("dashboard");
  toast(isCheckout ? "Pembayaran berhasil (Tunai)" : "Transaksi tersimpan");
  showReceipt(tr);
}

function renderKeuangan() {
  views.keuangan.innerHTML = `
    <div class="toolbar">
      <button class="btn-primary" id="add-fin">+ Catat Keuangan</button>
      <div class="spacer"></div>
      <select id="fin-type"><option value="">Semua</option><option value="masuk">Pemasukan</option><option value="keluar">Pengeluaran</option></select>
    </div>
    <div class="cards" style="grid-template-columns:repeat(2,1fr)">
      <div class="card"><div class="c-label">Total Pemasukan</div><div class="c-value amount-in">${fmt(DB.finance.filter(f=>f.type==="masuk").reduce((s,f)=>s+f.amount,0))}</div></div>
      <div class="card"><div class="c-label">Total Pengeluaran</div><div class="c-value amount-out">${fmt(DB.finance.filter(f=>f.type==="keluar").reduce((s,f)=>s+f.amount,0))}</div></div>
    </div>
    <div class="panel">
      <table>
        <thead><tr><th>Tanggal</th><th>Tipe</th><th>Kategori</th><th>Supplier</th><th>Keterangan</th><th>Jumlah</th><th>Aksi</th></tr></thead>
        <tbody id="fin-body"></tbody>
      </table>
    </div>`;
  document.getElementById("add-fin").onclick = financeModal;
  document.getElementById("fin-type").onchange = drawFinance;
  drawFinance();
}
function drawFinance() {
  const t = document.getElementById("fin-type").value;
  const rows = DB.finance.filter((f) => !t || f.type === t).slice().reverse();
  document.getElementById("fin-body").innerHTML = rows.map((f) => `
    <tr>
      <td>${f.date}</td>
      <td><span class="tag ${f.type === "masuk" ? "" : "low"}">${f.type === "masuk" ? "Pemasukan" : "Pengeluaran"}</span></td>
      <td>${f.category}</td>
      <td>${f.supplier || "-"}</td>
      <td>${f.note || "-"}</td>
      <td class="${f.type === "masuk" ? "amount-in" : "amount-out"}">${f.type === "masuk" ? "+" : "-"}${fmt(f.amount)}</td>
      <td><button class="btn-pink" data-delfin="${f.id}">Hapus</button></td>
    </tr>`).join("") || '<tr><td colspan="7" class="empty">Belum ada data</td></tr>';
  document.querySelectorAll("[data-delfin]").forEach((b) => b.onclick = () => {
    DB.finance = DB.finance.filter((f) => f.id !== b.dataset.delfin); save(); drawFinance(); renderKeuangan(); toast("Dihapus");
  });
}
function financeModal() {
  openModal(`
    <h3>Catat Keuangan</h3>
    <div class="form-grid">
      <div class="form-row"><label>Tipe</label>
        <select id="f-type"><option value="masuk">Pemasukan</option><option value="keluar">Pengeluaran</option></select></div>
      <div class="form-row"><label>Kategori</label><input id="f-cat" placeholder="Stok, Sewa, Promosi..." /></div>
    </div>
    <div class="form-row"><label>Jumlah (Rp)</label><input id="f-amt" type="number" /></div>
    <div class="form-grid">
      <div class="form-row"><label>Supplier (opsional)</label><input id="f-sup" placeholder="Nama distributor" /></div>
      <div class="form-row"><label>Keterangan</label><input id="f-note" /></div>
    </div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-primary" id="f-save">Simpan</button>
    </div>`);
  document.getElementById("f-save").onclick = () => {
    const amount = +document.getElementById("f-amt").value || 0;
    if (!amount) return toast("Jumlah wajib diisi");
    DB.finance.push({
      id: id(), date: today(), type: document.getElementById("f-type").value,
      category: document.getElementById("f-cat").value.trim() || "Lainnya",
      amount, supplier: document.getElementById("f-sup").value.trim(),
      note: document.getElementById("f-note").value.trim(),
    });
    save(); closeModal(); renderKeuangan(); render("dashboard"); toast("Tersimpan");
  };
}

function renderLaporan() {
  const now = new Date();
  const month = now.toISOString().slice(0, 7);
  views.laporan.innerHTML = `
    <div class="toolbar">
      <label style="font-size:13px;color:var(--text-soft)">Periode</label>
      <select id="rep-mode">
        <option value="bulan">Bulanan</option>
        <option value="hari">Harian (30 hari)</option>
      </select>
      <input type="month" id="rep-month" value="${month}" />
      <button class="btn-primary" id="rep-btn">Tampilkan</button>
    </div>
    <div id="rep-out"></div>`;
  document.getElementById("rep-btn").onclick = drawReport;
  drawReport();
}
function drawReport() {
  const mode = document.getElementById("rep-mode").value;
  const month = document.getElementById("rep-month").value;
  let trx, fin;
  if (mode === "bulan") {
    trx = DB.transactions.filter((t) => t.date.slice(0, 7) === month);
    fin = DB.finance.filter((f) => f.date.slice(0, 7) === month);
  } else {
    const start = new Date(month + "-01");
    const days = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    const list = [];
    for (let d = 1; d <= days; d++) { const ds = month + "-" + String(d).padStart(2, "0"); list.push(ds); }
    trx = DB.transactions.filter((t) => list.includes(t.date));
    fin = DB.finance.filter((f) => list.includes(f.date));
  }
  const penjualan = trx.reduce((s, t) => s + t.total, 0);
  const masuk = fin.filter((f) => f.type === "masuk").reduce((s, f) => s + f.amount, 0);
  const keluar = fin.filter((f) => f.type === "keluar").reduce((s, f) => s + f.amount, 0);
  const hpp = trx.reduce((s, t) => s + t.items.reduce((ss, i) => ss + (DB.products.find((p) => p.id === i.pid)?.modal || 0) * i.qty, 0), 0);
  const laba = penjualan - hpp;
  const perProduk = {};
  trx.forEach((t) => t.items.forEach((i) => { perProduk[i.name] = (perProduk[i.name] || 0) + i.qty; }));
  const top = Object.entries(perProduk).sort((a, b) => b[1] - a[1]).slice(0, 5);
  document.getElementById("rep-out").innerHTML = `
    <div class="cards">
      <div class="card"><div class="c-label">Penjualan</div><div class="c-value">${fmt(penjualan)}</div></div>
      <div class="card"><div class="c-label">Pemasukan Lain</div><div class="c-value">${fmt(masuk)}</div></div>
      <div class="card"><div class="c-label">Pengeluaran</div><div class="c-value">${fmt(keluar)}</div></div>
      <div class="card"><div class="c-label">Laba Kotor</div><div class="c-value">${fmt(laba)}</div></div>
    </div>
    <div class="grid-2">
      <div class="panel">
        <div class="panel-head"><h3>Rekap Keuangan</h3></div>
        <table>
          <tr><td>Total Penjualan</td><td style="text-align:right;font-weight:600">${fmt(penjualan)}</td></tr>
          <tr><td>Pemasukan Lain</td><td style="text-align:right;font-weight:600" class="amount-in">+ ${fmt(masuk)}</td></tr>
          <tr><td>Pengeluaran</td><td style="text-align:right;font-weight:600" class="amount-out">- ${fmt(keluar)}</td></tr>
          <tr><td>HPP (Modal Terjual)</td><td style="text-align:right;font-weight:600">- ${fmt(hpp)}</td></tr>
          <tr><td><strong>Laba Kotor</strong></td><td style="text-align:right;font-weight:700;color:var(--purple-deep)">${fmt(laba)}</td></tr>
        </table>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Produk Terlaris</h3></div>
        ${top.length ? top.map(([n, q]) => `
          <div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line)">
            <span>${n}</span><strong style="color:var(--purple-deep)">${q} terjual</strong></div>`).join("")
          : '<div class="empty">Belum ada penjualan</div>'}
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Daftar Transaksi (${trx.length})</h3></div>
      <table>
        <thead><tr><th>Tanggal</th><th>Pelanggan</th><th>Item</th><th>Bayar</th><th>Diskon</th><th>Total</th></tr></thead>
        <tbody>${trx.slice().reverse().map((t) => {
          const cust = t.customerId ? DB.customers.find((c) => c.id === t.customerId)?.name : "Umum";
          return `<tr><td>${t.date}</td><td>${cust}</td><td>${t.items.map((i)=>i.name+" x"+i.qty).join(", ")}</td><td>${t.payment || "-"}</td><td>${t.discount ? fmt(t.discount) : "-"}</td><td style="font-weight:600">${fmt(t.total)}</td></tr>`;
        }).join("") || '<tr><td colspan="6" class="empty">Tidak ada transaksi</td></tr>'}</tbody>
      </table>
    </div>`;
}

function renderPelanggan() {
  views.pelanggan.innerHTML = `
    <div class="toolbar">
      <span class="pill">👩 ${DB.customers.length} Pelanggan</span>
      <div class="spacer"></div>
      <input id="search-c" placeholder="Cari pelanggan..." />
      <button class="btn-primary" id="add-c">+ Tambah Pelanggan</button>
    </div>
    <div class="panel">
      <table>
        <thead><tr><th>Nama</th><th>No. HP</th><th>Jenis Kulit</th><th>Keluhan/Concern</th><th>Catatan</th><th>Aksi</th></tr></thead>
        <tbody id="c-body"></tbody>
      </table>
    </div>`;
  document.getElementById("add-c").onclick = () => customerModal();
  document.getElementById("search-c").oninput = drawCustomers;
  drawCustomers();
}
function drawCustomers() {
  const q = document.getElementById("search-c").value.toLowerCase();
  const rows = DB.customers.filter((c) => !q || c.name.toLowerCase().includes(q) || (c.concern || "").toLowerCase().includes(q));
  document.getElementById("c-body").innerHTML = rows.map((c) => `
    <tr>
      <td><strong>${c.name}</strong></td>
      <td>${c.phone || "-"}</td>
      <td><span class="tag">${c.skinType || "-"}</span></td>
      <td>${c.concern || "-"}</td>
      <td>${c.notes || "-"}</td>
      <td>
        <button class="btn-ghost" data-editc="${c.id}">Edit</button>
        <button class="btn-pink" data-delc="${c.id}">Hapus</button>
      </td>
    </tr>`).join("") || '<tr><td colspan="6" class="empty">Belum ada pelanggan</td></tr>';
  document.querySelectorAll("[data-editc]").forEach((b) => b.onclick = () => customerModal(b.dataset.editc));
  document.querySelectorAll("[data-delc]").forEach((b) => b.onclick = () => {
    if (confirm("Hapus pelanggan ini?")) { DB.customers = DB.customers.filter((c) => c.id !== b.dataset.delc); save(); drawCustomers(); toast("Pelanggan dihapus"); }
  });
}
function customerModal(cid) {
  const c = cid ? DB.customers.find((x) => x.id === cid) : null;
  openModal(`
    <h3>${c ? "Edit Pelanggan" : "Tambah Pelanggan"}</h3>
    <div class="form-row"><label>Nama</label><input id="c-name" value="${c ? c.name : ""}" /></div>
    <div class="form-grid">
      <div class="form-row"><label>No. HP</label><input id="c-phone" value="${c ? c.phone : ""}" /></div>
      <div class="form-row">
        <label>Jenis Kulit</label>
        <select id="c-skin"><option value="">Pilih</option>${["Normal","Kering","Berminyak","Kombinasi","Sensitif"].map((s) => `<option ${c && c.skinType === s ? "selected" : ""}>${s}</option>`).join("")}</select>
      </div>
    </div>
    <div class="form-row"><label>Keluhan / Concern</label><input id="c-concern" value="${c ? c.concern : ""}" placeholder="Jerawat, Cerah, Anti-aging..." /></div>
    <div class="form-row"><label>Catatan</label><input id="c-notes" value="${c ? c.notes : ""}" placeholder="Mahasiswa, suka promo..." /></div>
    <div class="modal-actions">
      <button class="btn-ghost" onclick="closeModal()">Batal</button>
      <button class="btn-primary" id="c-save">Simpan</button>
    </div>`);
  document.getElementById("c-save").onclick = () => {
    const name = document.getElementById("c-name").value.trim();
    if (!name) return toast("Nama wajib diisi");
    const data = {
      name, phone: document.getElementById("c-phone").value.trim(),
      skinType: document.getElementById("c-skin").value,
      concern: document.getElementById("c-concern").value.trim(),
      notes: document.getElementById("c-notes").value.trim(),
    };
    if (c) Object.assign(c, data); else DB.customers.push({ id: id(), ...data });
    save(); closeModal(); drawCustomers(); toast("Tersimpan");
  };
}

function showReceipt(tr) {
  const cust = tr.customerId ? (DB.customers.find((c) => c.id === tr.customerId)?.name || "Umum") : "Umum";
  const sub = tr.items.reduce((s, i) => s + i.subtotal, 0);
  const lines = tr.items.map((i) => {
    const p = DB.products.find((x) => x.id === i.pid);
    const thumb = p && p.image ? `<img src="${p.image}" style="width:34px;height:34px;border-radius:7px;object-fit:cover;margin-right:8px" />` : "";
    return `<div class="recpt-line"><span style="display:flex;align-items:center">${thumb}<span class="nm">${i.name} x${i.qty}</span></span><span>${fmt(i.subtotal)}</span></div>`;
  }).join("");
  const w = window.open("", "glow_receipt", "width=400,height=720");
  if (!w) { toast("Izinkan popup untuk mencetak struk"); return; }
  w.document.write(`<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8" />
    <title>Struk Glow Beauty</title>
    <style>
      body{font-family:'Poppins',sans-serif;background:#f3ecfc;margin:0;padding:18px}
      .recpt-wrap{background:#fff;border-radius:16px;padding:22px;box-shadow:0 10px 30px rgba(123,92,176,.18)}
      .recpt-head{text-align:center;border-bottom:1px dashed #cbb6e0;padding-bottom:12px;margin-bottom:12px}
      .recpt-logo{width:46px;height:46px;border-radius:13px;background:linear-gradient(135deg,#9d7fd1,#c9a9ef);color:#fff;display:grid;place-items:center;font-family:'Playfair Display',serif;font-weight:700;font-size:24px;margin:0 auto 8px}
      .recpt-title{font-family:'Playfair Display',serif;font-size:22px;color:#7b5cb0;margin:0}
      .recpt-sub{font-size:11px;color:#8a82a0;margin-top:4px}
      .recpt-meta{font-size:12px;color:#5a536e;display:flex;justify-content:space-between;margin:3px 0}
      .recpt-line{display:flex;justify-content:space-between;font-size:13px;padding:6px 0;border-bottom:1px dotted #e3d4f7}
      .recpt-line .nm{font-weight:500}
      .recpt-tot{font-size:14px;display:flex;justify-content:space-between;padding:6px 0}
      .recpt-grand{font-size:17px;font-weight:700;color:#7b5cb0;display:flex;justify-content:space-between;padding:10px 0;border-top:2px solid #cbb6e0;margin-top:4px}
      .recpt-foot{text-align:center;font-size:11.5px;color:#8a82a0;margin-top:14px;line-height:1.6}
      .recpt-btn{display:flex;gap:10px;justify-content:center;margin-top:16px}
      .btn-pay{background:linear-gradient(135deg,#9d7fd1,#7b5cb0);color:#fff;border:none;border-radius:11px;padding:11px 20px;font-weight:600;cursor:pointer;font-family:inherit;font-size:14px}
      .btn-ghost{background:#f3ecfc;color:#7b5cb0;border:1px solid #e3d4f7;border-radius:10px;padding:10px 18px;cursor:pointer;font-family:inherit;font-size:13px}
      @media print{body{background:#fff;padding:0}.recpt-btn{display:none}.recpt-wrap{box-shadow:none}}
    </style></head><body>
    <div class="recpt-wrap">
      <div class="recpt-head">
        <div class="recpt-logo">G</div>
        <h2 class="recpt-title">Glow Beauty</h2>
        <div class="recpt-sub">Jl. Skincare Indah No. 12 · Telp 0812-3456-7890</div>
        <div class="recpt-sub">STRUK PEMBELIAN</div>
      </div>
      <div class="recpt-meta"><span>Tanggal</span><span>${tr.date} ${new Date().toLocaleTimeString("id-ID")}</span></div>
      <div class="recpt-meta"><span>No. Transaksi</span><span>#${tr.id.toUpperCase()}</span></div>
      <div class="recpt-meta"><span>Pelanggan</span><span>${cust}</span></div>
      <div class="recpt-meta"><span>Kasir</span><span>${DB.user || "admin"}</span></div>
      <hr style="border:none;border-top:1px dashed #cbb6e0;margin:10px 0" />
      ${lines}
      <div class="recpt-tot"><span>Subtotal</span><span>${fmt(sub)}</span></div>
      <div class="recpt-tot"><span>Diskon</span><span>${tr.discount ? "- " + fmt(tr.discount) : "-"}</span></div>
      ${tr.bagFee ? `<div class="recpt-tot"><span>Biaya Keranjang</span><span>${fmt(tr.bagFee)}</span></div>` : ""}
      <div class="recpt-grand"><span>TOTAL BAYAR</span><span>${fmt(tr.total)}</span></div>
      <div class="recpt-meta" style="margin-top:6px"><span>Metode Pembayaran</span><span>${tr.payment || "Tunai"}</span></div>
      <div class="recpt-foot">💜 Terima kasih telah berbelanja di Glow Beauty 💜<br/>Simpan struk ini untuk garansi & retur.</div>
      <div class="recpt-btn">
        <button class="btn-pay" onclick="window.print()">🖨 Cetak Struk</button>
        <button class="btn-ghost" onclick="window.close()">Tutup</button>
      </div>
    </div>
    <script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script>
    </body></html>`);
  w.document.close();
}

function openModal(html) {
  document.getElementById("modal-root").innerHTML = `<div class="modal-overlay" onclick="if(event.target===this)closeModal()"><div class="modal">${html}</div></div>`;
}
function closeModal() { document.getElementById("modal-root").innerHTML = ""; }

document.getElementById("login-form").onsubmit = (e) => {
  e.preventDefault();
  const u = document.getElementById("login-user").value.trim();
  const p = document.getElementById("login-pass").value;
  if (u === "admin" && p === "glow123") {
    DB.user = u; save();
    document.getElementById("login").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
    document.getElementById("user-name").textContent = u;
    document.getElementById("today-date").textContent = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    renderDashboard();
  } else toast("Username atau password salah");
};

document.getElementById("logout-btn").onclick = () => {
  document.getElementById("app").classList.add("hidden");
  document.getElementById("login").classList.remove("hidden");
};

load();
