// ====== CẤU HÌNH ======
const CART_KEY = "tb_cart";
const ORDER_KEY = "tb_orders";

function formatVND(n) {
    return (n || 0).toLocaleString("vi-VN") + "₫";
}

function read(k) {
    try {
        return JSON.parse(localStorage.getItem(k)) || [];
    } catch {
        return [];
    }
}

function save(k, v) {
    localStorage.setItem(k, JSON.stringify(v));
}
// ====== CẬP NHẬT SỐ LƯỢNG TRÊN HEADER ======
function updateCount() {
    const count = read(CART_KEY).reduce((a, b) => a + b.qty, 0);
    document.querySelectorAll("#cartCount").forEach((e) => (e.textContent = count));
}
// ====== THÊM SẢN PHẨM ======
function add(name, price) {
    let cart = read(CART_KEY);
    let found = cart.find((i) => i.name === name);
    if (found) found.qty++;
    else cart.push({ name, price, qty: 1 });
    save(CART_KEY, cart);
    updateCount();

    // Thông báo nhẹ nhàng hơn
    const note = document.createElement("div");
    note.textContent = `✅ Đã thêm ${name} vào giỏ hàng!`;
    note.style.position = "fixed";
    note.style.bottom = "20px";
    note.style.right = "20px";
    note.style.background = "#e45c84";
    note.style.color = "#fff";
    note.style.padding = "12px 16px";
    note.style.borderRadius = "8px";
    note.style.boxShadow = "0 4px 12px rgba(0,0,0,0.2)";
    note.style.zIndex = 9999;
    document.body.appendChild(note);
    setTimeout(() => note.remove(), 2000);
}
// ====== GIỎ HÀNG ======
function renderCart() {
    const tbody = document.querySelector("#cartBody");
    if (!tbody) return;
    let cart = read(CART_KEY);
    tbody.innerHTML = "";
    let total = 0;
    cart.forEach((i, x) => {
        let s = i.price * i.qty;
        total += s;
        tbody.innerHTML += `
      <tr>
        <td>${i.name}</td>
        <td>${formatVND(i.price)}</td>
        <td>
          <button onclick="chg(${x},-1)">-</button>
          ${i.qty}
          <button onclick="chg(${x},1)">+</button>
        </td>
        <td>${formatVND(s)}</td>
        <td><button onclick="del(${x})">Xóa</button></td>
      </tr>
    `;
    });
    const totalEl = document.querySelector("#cartTotal");
    if (totalEl) totalEl.textContent = formatVND(total);
}

function chg(i, d) {
    let cart = read(CART_KEY);
    cart[i].qty = Math.max(1, cart[i].qty + d);
    save(CART_KEY, cart);
    renderCart();
    updateCount();
}

function del(i) {
    let cart = read(CART_KEY);
    cart.splice(i, 1);
    save(CART_KEY, cart);
    renderCart();
    updateCount();
}
// ====== ĐẶT HÀNG ======
function placeOrder() {
    let cart = read(CART_KEY);
    if (!cart.length) return alert("Giỏ hàng trống!");
    let n = namev.value,
        p = phonev.value,
        a = addrv.value;
    if (!n || !p || !a) return alert("Vui lòng nhập đầy đủ thông tin!");

    let order = {
        id: "TB" + Date.now(),
        at: new Date().toLocaleString("vi-VN"),
        name: n,
        phone: p,
        addr: a,
        note: notev.value,
        items: cart,
        total: cart.reduce((s, i) => s + i.price * i.qty, 0),
        status: "Đang xử lý",
    };

    let orders = read(ORDER_KEY);
    orders.push(order);
    save(ORDER_KEY, orders);
    save(CART_KEY, []);
    renderCart();
    updateCount();

    alert("🎉 Đặt hàng thành công! Mã đơn: " + order.id);
    fireConfetti(); // 🎊 Hiệu ứng pháo giấy

    // ⏳ Quay về trang chủ sau 2.5 giây
    setTimeout(() => {
        window.location.href = "index.html";
    }, 2500);
}

// ====== ĐẶT HÀNG ======
function placeOrder() {
    let cart = read(CART_KEY);
    if (!cart.length) return alert("Giỏ hàng trống!");
    let n = namev.value,
        p = phonev.value,
        a = addrv.value;
    if (!n || !p || !a) return alert("Vui lòng nhập đầy đủ thông tin!");

    let order = {
        id: "TB" + Date.now(),
        at: new Date().toLocaleString("vi-VN"),
        name: n,
        phone: p,
        addr: a,
        note: notev.value,
        items: cart,
        total: cart.reduce((s, i) => s + i.price * i.qty, 0),
        status: "Đang xử lý",
    };

    let orders = read(ORDER_KEY);
    orders.push(order);
    save(ORDER_KEY, orders);
    save(CART_KEY, []);
    renderCart();
    updateCount();

    // 🌈 Gọi popup thành công
    showSuccessPopup(order.id);

    // 🎊 Pháo giấy
    fireConfetti();

    // ⏳ Quay về trang chủ sau 3 giây
    setTimeout(() => {
        window.location.href = "index.html";
    }, 3000);
}

// ====== POPUP THÀNH CÔNG ✨ ======
function showSuccessPopup(orderId) {
    // Xóa popup cũ nếu có
    const old = document.querySelector(".success-popup");
    if (old) old.remove();

    // Tạo popup
    const popup = document.createElement("div");
    popup.className = "success-popup";
    popup.innerHTML = `
        <div class="popup-box">
            <h2>🎉 Đặt hàng thành công!</h2>
            <p>Mã đơn hàng của bạn: <b>${orderId}</b></p>
            <p>Cảm ơn bạn đã tin tưởng <span style="color:#e45c84">Tiny Bakery</span> 💗</p>
        </div>
    `;
    document.body.appendChild(popup);

    // Hiệu ứng fade-in
    setTimeout(() => popup.classList.add("show"), 100);

    // Tự ẩn sau 2.5 giây
    setTimeout(() => {
        popup.classList.remove("show");
        setTimeout(() => popup.remove(), 600);
    }, 2500);
}

// ====== PHÁO GIẤY 🎊 ======
function fireConfetti() {
    const duration = 2 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = {
        startVelocity: 30,
        spread: 360,
        ticks: 60,
        zIndex: 9999,
        colors: ["#cb1c37ff", "#7b50ccff", "#d1647dff", "#65ab5fff", "#c5df77ff"]
    };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    const interval = setInterval(() => {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) return clearInterval(interval);
        const particleCount = 50 * (timeLeft / duration);
        confetti({...defaults, particleCount, origin: { x: randomInRange(0.3, 0.7), y: 0 } });
    }, 200);
}

// ====== LỊCH SỬ ======
function renderOrders() {
    const wrap = document.querySelector("#ordersWrap");
    if (!wrap) return;

    let orders = read(ORDER_KEY);
    wrap.innerHTML = "";

    orders.forEach((o) => {
        // 🎂 Hiển thị từng sản phẩm xuống dòng, thay (2) thành ×2
        let sp = o.items.map((i) => `${i.name} ×${i.qty}`).join("\n");

        wrap.innerHTML += `
      <tr>
        <td>${o.id}</td>
        <td>${o.at}</td>
        <td>${o.name}</td>
        <td>${o.phone}</td>
        <td>${o.addr}</td>
        <td style="white-space: pre-line; line-height:1.6;">${sp}</td>
        <td>${formatVND(o.total)}</td>
        <td>${o.status}</td>
      </tr>
    `;
    });
}

// ====== GỬI LIÊN HỆ ======
function sendMsg() {
    alert("💌 Cảm ơn bạn đã gửi tin nhắn! Chúng tôi sẽ phản hồi sớm.");
    document.querySelectorAll(".form input,.form textarea").forEach((i) => (i.value = ""));
}
// ====== KHỞI CHẠY ======
// ====== KHỞI CHẠY ======
document.addEventListener("DOMContentLoaded", () => {
    updateCount();
    renderCart();
    renderOrders();
});