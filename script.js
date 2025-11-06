document.addEventListener('DOMContentLoaded', () => {
    // --- Data Simulation (as a simple in-memory "database") ---
    let users = [
        { id: 1, name: 'John Doe', role: 'Farmer' },
        { id: 2, name: 'Jane Smith', role: 'Buyer' },
        { id: 3, name: 'Admin User', role: 'Admin' }
    ];

    let products = [
        { id: 1, name: 'Dried Mango Slices', price: 8.50, farmer: 'John Doe' },
        { id: 2, name: 'Artisanal Honey', price: 12.00, farmer: 'John Doe' }
    ];

    let transactions = [
        { id: 1, buyer: 'Jane Smith', items: [{ name: 'Dried Mango Slices', price: 8.50, quantity: 1 }], totalAmount: 8.50 }
    ];

    let cart = [];

    // --- DOM Element References ---
    const adminSection = document.getElementById('admin-section');
    const farmerSection = document.getElementById('farmer-section');
    const buyerSection = document.getElementById('buyer-section');

    const adminBtn = document.getElementById('admin-btn');
    const farmerBtn = document.getElementById('farmer-btn');
    const buyerBtn = document.getElementById('buyer-btn');

    const userList = document.getElementById('user-list');
    const transactionList = document.getElementById('transaction-list');
    const farmerProductList = document.getElementById('farmer-product-list');
    const marketplaceProductList = document.getElementById('marketplace-product-list');
    const cartList = document.getElementById('cart-list');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    const addProductForm = document.getElementById('add-product-form');

    // --- Core Rendering Function ---
    // A single, centralized function to render the UI based on the app's state.
    function render() {
        renderUsers();
        renderTransactions();
        renderFarmerProducts();
        renderMarketplace();
        renderCart();
    }

    // Function to render user accounts for the Admin
    function renderUsers() {
        userList.innerHTML = '';
        users.forEach(user => {
            const li = document.createElement('li');
            li.textContent = `${user.name} (${user.role})`;
            userList.appendChild(li);
        });
    }

    // Function to render transactions for the Admin
    function renderTransactions() {
        transactionList.innerHTML = '';
        transactions.forEach(tx => {
            const itemsString = tx.items.map(item => `${item.name} (x${item.quantity})`).join(', ');
            const li = document.createElement('li');
            li.textContent = `${tx.buyer} purchased ${itemsString} for $${tx.totalAmount.toFixed(2)}`;
            transactionList.appendChild(li);
        });
    }

    // Function to render the farmer's own products
    function renderFarmerProducts() {
        farmerProductList.innerHTML = '';
        const johnsProducts = products.filter(p => p.farmer === 'John Doe');
        johnsProducts.forEach(product => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${product.name} - $${product.price.toFixed(2)}</span>
                <button class="delete-btn" data-product-id="${product.id}">Delete</button>
            `;
            farmerProductList.appendChild(li);
        });
    }

    // Function to render all products for the Buyer
    function renderMarketplace() {
        marketplaceProductList.innerHTML = '';
        products.forEach(product => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${product.name} - $${product.price.toFixed(2)} by ${product.farmer}</span>
                <button class="add-to-cart-btn" data-product-id="${product.id}">Add to Cart</button>
            `;
            marketplaceProductList.appendChild(li);
        });
    }

    // Function to render the items in the cart
    function renderCart() {
        cartList.innerHTML = '';
        let total = 0;
        cart.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${item.name} - $${(item.price * item.quantity).toFixed(2)} (x${item.quantity})</span>
                <button class="remove-btn" data-product-id="${item.id}">Remove</button>
            `;
            cartList.appendChild(li);
            total += item.price * item.quantity;
        });
        checkoutBtn.textContent = `Checkout ($${total.toFixed(2)})`;
    }
    
    // --- Core Functions ---

    // Function to hide all sections
    function hideAllSections() {
        adminSection.classList.add('hidden');
        farmerSection.classList.add('hidden');
        buyerSection.classList.add('hidden');
    }

    // --- Event Listeners ---

    // Navigation buttons
    adminBtn.addEventListener('click', () => {
        hideAllSections();
        adminSection.classList.remove('hidden');
        render();
    });

    farmerBtn.addEventListener('click', () => {
        hideAllSections();
        farmerSection.classList.remove('hidden');
        render();
    });

    buyerBtn.addEventListener('click', () => {
        hideAllSections();
        buyerSection.classList.remove('hidden');
        render();
    });

    // Add new product form submission
    addProductForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const productName = document.getElementById('product-name').value;
        const productPrice = parseFloat(document.getElementById('product-price').value);

        if (productName && !isNaN(productPrice)) {
            const newProduct = {
                id: products.length + 1,
                name: productName,
                price: productPrice,
                farmer: 'John Doe' // Hardcoded for this example
            };
            products.push(newProduct);
            render();
            addProductForm.reset();
        }
    });

    // Add to cart button (event delegation)
    marketplaceProductList.addEventListener('click', (event) => {
        if (event.target.classList.contains('add-to-cart-btn')) {
            const productId = parseInt(event.target.dataset.productId);
            const productToAdd = products.find(p => p.id === productId);
            if (productToAdd) {
                const existingItem = cart.find(item => item.id === productId);
                if (existingItem) {
                    existingItem.quantity++;
                } else {
                    cart.push({ ...productToAdd, quantity: 1 });
                }
                render();
                alert(`${productToAdd.name} added to cart!`);
            }
        }
    });

    // Remove from cart button (event delegation)
    cartList.addEventListener('click', (event) => {
        if (event.target.classList.contains('remove-btn')) {
            const productId = parseInt(event.target.dataset.productId);
            cart = cart.filter(item => item.id !== productId);
            render();
        }
    });

    // Farmer Delete product button (event delegation)
    farmerProductList.addEventListener('click', (event) => {
        if (event.target.classList.contains('delete-btn')) {
            const productId = parseInt(event.target.dataset.productId);
            products = products.filter(p => p.id !== productId);
            render();
        }
    });

    // Checkout button
    checkoutBtn.addEventListener('click', () => {
        if (cart.length > 0) {
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const newTransaction = {
                id: transactions.length + 1,
                buyer: 'Jane Smith', // Hardcoded
                items: cart,
                totalAmount: total
            };
            transactions.push(newTransaction);
            cart = []; // Clear the cart
            alert(`Checkout successful! Total: $${total.toFixed(2)}`);
            render();
        } else {
            alert('Your cart is empty.');
        }
    });

    // Initial page load setup
    hideAllSections();
    adminSection.classList.remove('hidden');
    render();
});