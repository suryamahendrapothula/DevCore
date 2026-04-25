// Manage Cart in LocalStorage
let cart = JSON.parse(localStorage.getItem('dairy_cart')) || [];

function updateCartBadge() {
    const badge = document.getElementById('cart-count');
    if (badge) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        badge.innerText = totalItems;
    }
}

// Add Item to Cart
window.addToCart = function(name, price, img) {
    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name, price, img, quantity: 1 });
    }
    localStorage.setItem('dairy_cart', JSON.stringify(cart));
    updateCartBadge();
    alert(name + " added to cart!");
};

// Navigation to Product Details
window.viewDetails = function(name, price, img, desc, category) {
    const product = { name, price, img, desc, category };
    localStorage.setItem('current_product', JSON.stringify(product));
    window.location.href = 'productdetails.html';
};

// Search Functionality
const searchInput = document.getElementById('search-input');
if (searchInput) {
    searchInput.addEventListener('input', function(e) {
        const term = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            const title = card.querySelector('h3').innerText.toLowerCase();
            if (title.includes(term)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

// Category Filter (From Home Dropdown)
window.filterCategory = function(category) {
    localStorage.setItem('filter_category', category);
    if (window.location.pathname.includes('home.html') || window.location.pathname === '/' || window.location.pathname.endsWith('DevCore/')) {
        const cards = document.querySelectorAll('.card');
        cards.forEach(card => {
            if (category === 'all' || card.getAttribute('data-category') === category) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    } else {
        window.location.href = 'productlist.html';
    }
};

// Product List Page Logic
function renderProductList() {
    const listGrid = document.getElementById('list-grid');
    if (!listGrid) return;

    const filter = localStorage.getItem('filter_category') || 'all';
    document.getElementById('list-title').innerText = filter === 'all' ? 'All Products' : filter + ' Collection';

    // In a real app, this would be a fetch call. Here we'll grab data from the home page or a hardcoded list.
    // Since we don't have a shared DB yet, I'll redirect back to home for now to keep it simple, 
    // or I could populate it via JS. Let's do a basic population.
}

// Product Details Page Logic
function renderProductDetails() {
    const detailContainer = document.getElementById('product-detail-view');
    if (!detailContainer) return;

    const product = JSON.parse(localStorage.getItem('current_product'));
    if (!product) {
        window.location.href = 'home.html';
        return;
    }

    document.getElementById('detail-img').src = product.img;
    document.getElementById('detail-name').innerText = product.name;
    document.getElementById('detail-price').innerText = '₹' + product.price;
    document.getElementById('detail-desc').innerText = product.desc;
    document.getElementById('detail-category').innerText = product.category;
    
    // Add to cart button on detail page
    const addBtn = document.getElementById('detail-add-btn');
    addBtn.onclick = () => addToCart(product.name, product.price, product.img);
}

// Cart Page Logic
function renderCart() {
    const cartList = document.getElementById('cart-items-list');
    if (!cartList) return;

    if (cart.length === 0) {
        cartList.innerHTML = '<p>Your cart is empty.</p>';
        document.getElementById('subtotal').innerText = '₹0';
        document.getElementById('total-price').innerText = '₹0';
        return;
    }

    let subtotal = 0;
    cartList.innerHTML = '';
    cart.forEach((item, index) => {
        subtotal += item.price * item.quantity;
        cartList.innerHTML += `
            <div class="cart-item" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px; padding-bottom: 15px; border-bottom: 1px solid #eee;">
                <div style="display: flex; align-items: center; gap: 15px;">
                    <img src="${item.img}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;">
                    <div>
                        <h4 style="margin: 0;">${item.name}</h4>
                        <p style="margin: 5px 0 0 0; color: #666;">₹${item.price}</p>
                    </div>
                </div>
                <div class="cart-actions" style="display: flex; align-items: center; gap: 10px;">
                    <button class="qty-btn" onclick="updateQty(${index}, -1)">-</button>
                    <span style="min-width: 20px; text-align: center; font-weight: bold;">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQty(${index}, 1)">+</button>
                    <button onclick="removeItem(${index})" style="background:none; border:none; color: #ff4d4f; cursor: pointer; margin-left: 10px; font-weight: bold;">Remove</button>
                </div>
            </div>
        `;
    });

    document.getElementById('subtotal').innerText = '₹' + subtotal;
    document.getElementById('total-price').innerText = '₹' + (subtotal + 40);
}

window.updateQty = function(index, change) {
    if (cart[index].quantity + change > 0) {
        cart[index].quantity += change;
    } else {
        cart.splice(index, 1);
    }
    localStorage.setItem('dairy_cart', JSON.stringify(cart));
    updateCartBadge();
    renderCart();
};

window.removeItem = function(index) {
    cart.splice(index, 1);
    localStorage.setItem('dairy_cart', JSON.stringify(cart));
    updateCartBadge();
    renderCart();
};

// Checkout Logic
function renderCheckout() {
    const orderItems = document.getElementById('order-items-summary');
    if (!orderItems) return;

    if (cart.length === 0) {
        window.location.href = 'cart.html';
        return;
    }

    let subtotal = 0;
    orderItems.innerHTML = '';
    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        orderItems.innerHTML += `<p>${item.name} x ${item.quantity} <span>₹${item.price * item.quantity}</span></p>`;
    });

    document.getElementById('checkout-subtotal').innerText = '₹' + subtotal;
    document.getElementById('checkout-total').innerText = '₹' + (subtotal + 40);
}

window.placeOrder = function(e) {
    e.preventDefault();
    alert('Thank you for your order! Your fresh dairy will arrive soon.');
    localStorage.removeItem('dairy_cart');
    window.location.href = 'home.html';
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();
    renderCart();
    renderProductDetails();
    renderProductList();
    renderCheckout();
});
