// ===============================
// SmartBuy AI - app.js
// ===============================

// Product Data
const products = [
    {
        id: 1,
        name: "iPhone 16",
        category: "Mobile",
        price: 79999,
        budget: 80000,
        amazon: 79999,
        flipkart: 78499,
        croma: 80999,
        image: "images/iphone.jpg"
    },
    {
        id: 2,
        name: "MacBook Pro M4",
        category: "Laptop",
        price: 145000,
        budget: 150000,
        amazon: 145000,
        flipkart: 143999,
        croma: 144500,
        image: "images/macbook.jpg"
    },
    {
        id: 3,
        name: "Samsung Smart TV",
        category: "TV",
        price: 49999,
        budget: 50000,
        amazon: 49999,
        flipkart: 48999,
        croma: 49500,
        image: "images/tv.jpg"
    },
    {
        id: 4,
        name: "Smart Watch",
        category: "Watch",
        price: 5999,
        budget: 6000,
        amazon: 5999,
        flipkart: 5699,
        croma: 5899,
        image: "images/watch.jpg"
    }
];

// Cart
let cart = [];

// -----------------------------
// Search Product
// -----------------------------
function searchProduct() {

    const input = document.querySelector("input[type='text']");

    if (!input) return;

    const keyword = input.value.toLowerCase();

    const result = products.filter(product =>
        product.name.toLowerCase().includes(keyword)
    );

    console.log(result);

    alert(result.length + " Product Found");
}

// -----------------------------
// AI Recommendation
// -----------------------------
function recommendProduct() {

    const budgetInput = document.querySelector("input[type='number']");

    if (!budgetInput) return;

    const budget = Number(budgetInput.value);

    if (!budget) {

        alert("Enter your budget");

        return;
    }

    const suggestion = products.find(product => product.price <= budget);

    if (suggestion) {

        alert(
            "🤖 AI Recommendation\n\n" +
            suggestion.name +
            "\nPrice ₹" +
            suggestion.price
        );

    } else {

        alert("No Product Found");
    }
}

// -----------------------------
// Compare Prices
// -----------------------------
function comparePrice(id) {

    const product = products.find(p => p.id === id);

    if (!product) return;

    const lowest = Math.min(
        product.amazon,
        product.flipkart,
        product.croma
    );

    let shop = "";

    if (lowest === product.amazon)
        shop = "Amazon";

    if (lowest === product.flipkart)
        shop = "Flipkart";

    if (lowest === product.croma)
        shop = "Croma";

    alert(

        "Best Price\n\n" +

        product.name +

        "\n\n" +

        "Amazon ₹" + product.amazon +

        "\nFlipkart ₹" + product.flipkart +

        "\nCroma ₹" + product.croma +

        "\n\nBest Deal : " +

        shop +

        " ₹" +

        lowest

    );

}

// -----------------------------
// Add Cart
// -----------------------------
function addCart(id){

    const product = products.find(p=>p.id===id);

    cart.push(product);

    alert(product.name + " Added Successfully");

    console.log(cart);

}

// -----------------------------
// Remove Cart
// -----------------------------
function removeCart(id){

cart=cart.filter(item=>item.id!==id);

alert("Removed");

}

// -----------------------------
// Cart Total
// -----------------------------
function cartTotal(){

let total=0;

cart.forEach(item=>{

total+=item.price;

});

return total;

}

// -----------------------------
// Checkout
// -----------------------------
function checkout(){

if(cart.length==0){

alert("Cart Empty");

return;

}

alert(

"Order Placed Successfully\n\nTotal ₹"+

cartTotal()

);

cart=[];

}

// -----------------------------
// Wishlist
// -----------------------------
let wishlist=[];

function addWishlist(id){

const product=products.find(p=>p.id===id);

wishlist.push(product);

alert("Added To Wishlist");

}

// -----------------------------
// Dark Mode
// -----------------------------
function darkMode(){

document.body.classList.toggle("bg-dark");

document.body.classList.toggle("text-white");

}

// -----------------------------
// Filter Category
// -----------------------------
function filterCategory(category){

const result=products.filter(

p=>p.category===category

);

console.log(result);

}

// -----------------------------
// Sort Low To High
// -----------------------------
function sortPrice(){

products.sort((a,b)=>a.price-b.price);

console.log(products);

}

// -----------------------------
// Toast
// -----------------------------
function toast(message){

alert(message);

}

// -----------------------------
// Load
// -----------------------------
window.onload=function(){

console.log("SmartBuy AI Loaded");
checkAuth();
loadProducts();

};

// -----------------------------
// Authentication Check & Dynamic UI
// -----------------------------
function checkAuth() {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const navAuthItem = document.getElementById("navAuthItem");
    
    if (navAuthItem && isLoggedIn && currentUser) {
        navAuthItem.innerHTML = `
            <div class="dropdown">
                <a class="nav-link dropdown-toggle text-white" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <i class="fa-solid fa-user me-1"></i> ${currentUser.name}
                </a>
                <ul class="dropdown-menu dropdown-menu-end shadow">
                    <li><a class="dropdown-item text-danger" href="#" onclick="logout()"><i class="fa-solid fa-right-from-bracket me-2"></i>Logout</a></li>
                </ul>
            </div>
        `;
    }
}

function logout() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    alert("Logged out successfully.");
    window.location.reload();
}

// -----------------------------
// Load Products from Backend API
// -----------------------------
function loadProducts() {
    const productsContainer = document.getElementById("productsContainer");
    if (!productsContainer) return;

    fetch("http://localhost:8080/api/products")
        .then(response => response.json())
        .then(data => {
            // Clear existing array, populate with backend data
            products.length = 0;
            data.forEach(p => {
                products.push({
                    id: p.id,
                    name: p.name,
                    category: p.category,
                    price: p.flipkartPrice, // Best price default
                    amazon: p.amazonPrice,
                    flipkart: p.flipkartPrice,
                    croma: p.cromaPrice,
                    image: p.image
                });
            });

            productsContainer.innerHTML = "";
            
            if (products.length === 0) {
                productsContainer.innerHTML = `
                    <div class="col-12 text-center py-5 text-muted">
                        <i class="fa-solid fa-box-open fs-1 mb-3"></i>
                        <p>No products found in the database. Please seed your MySQL table.</p>
                    </div>
                `;
                return;
            }

            products.forEach(p => {
                productsContainer.innerHTML += `
                    <div class="col-md-4 mb-4 animate fade-in">
                        <div class="card shadow border-0 product-card h-100">
                            <img src="${p.image}" class="card-img-top" alt="${p.name}" style="height: 250px; object-fit: cover;">
                            <div class="card-body d-flex flex-column">
                                <h4 class="fw-bold mb-1">${p.name}</h4>
                                <p class="text-muted small">${p.category}</p>
                                <div class="mt-auto">
                                    <h5 class="fw-bold text-primary mb-3">Best Price: ₹${p.price.toLocaleString()}</h5>
                                    <button class="btn btn-premium w-100" onclick="showComparisonModal(${p.id})">
                                        Compare Prices
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            updateRecommendation();
        })
        .catch(err => {
            console.error("Error loading products:", err);
            productsContainer.innerHTML = `
                <div class="col-12 text-center py-5 text-danger">
                    <i class="fa-solid fa-triangle-exclamation fs-1 mb-3"></i>
                    <p>Failed to connect to the backend server. Make sure your Spring Boot application is running.</p>
                </div>
            `;
        });
}

// -----------------------------
// Comparison Modal Popup
// -----------------------------
function showComparisonModal(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    document.getElementById("modalProductName").textContent = product.name;
    document.getElementById("modalProductCategory").textContent = product.category;
    document.getElementById("modalAmazonPrice").textContent = "₹" + product.amazon.toLocaleString();
    document.getElementById("modalFlipkartPrice").textContent = "₹" + product.flipkart.toLocaleString();
    document.getElementById("modalCromaPrice").textContent = "₹" + product.croma.toLocaleString();

    const lowest = Math.min(product.amazon, product.flipkart, product.croma);
    let store = "";
    if (lowest === product.amazon) store = "Amazon";
    else if (lowest === product.flipkart) store = "Flipkart";
    else store = "Croma";

    document.getElementById("modalBestStore").textContent = "Available at " + store;
    document.getElementById("modalBestPrice").textContent = "₹" + lowest.toLocaleString();

    const modalElement = document.getElementById("comparisonModal");
    const modalInstance = new bootstrap.Modal(modalElement);
    modalInstance.show();
}

// -----------------------------
// Update AI Recommendation
// -----------------------------
function updateRecommendation() {
    const recommendationText = document.getElementById("recommendationText");
    if (!recommendationText) return;

    if (products.length === 0) {
        recommendationText.textContent = "No products available to recommend.";
        return;
    }

    // Sort by price and recommend the lowest
    const sorted = [...products].sort((a, b) => a.price - b.price);
    const bestProduct = sorted[0];
    
    let store = "";
    if (bestProduct.price === bestProduct.amazon) store = "Amazon";
    else if (bestProduct.price === bestProduct.flipkart) store = "Flipkart";
    else store = "Croma";

    recommendationText.innerHTML = `
        Based on your catalog and pricing data, the best deal currently is 
        <strong>${bestProduct.name}</strong> from <strong>${store}</strong> 
        at the lowest price of <strong>₹${bestProduct.price.toLocaleString()}</strong>.
    `;
}