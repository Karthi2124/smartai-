// ==========================================
// SmartBuy AI - Premium Client-Side Controller
// ==========================================

// Global state
const products = [];
let cart = [];
let wishlist = [];
let debounceTimer = null;

// On load handler
window.onload = function() {
    console.log("SmartBuy AI Web Application Initialized");
    applyThemePreference();
    checkAuth();
    loadProducts();
    setupInputListeners();
};

// Check authentication & render user details in navbar
function checkAuth() {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    const navAuthItem = document.getElementById("navAuthItem");
    
    if (navAuthItem && isLoggedIn && currentUser) {
        navAuthItem.innerHTML = `
            <div class="dropdown">
                <a class="nav-link dropdown-toggle text-dark fw-bold" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false" id="navUserDropdown">
                    <i class="fa-solid fa-user me-1 text-primary"></i> ${currentUser.name}
                </a>
                <ul class="dropdown-menu dropdown-menu-end shadow border-0" style="border-radius: 12px;">
                    <li><a class="dropdown-item text-danger fw-semibold" href="#" onclick="logout()"><i class="fa-solid fa-right-from-bracket me-2"></i>Logout</a></li>
                </ul>
            </div>
        `;
        adjustDropdownColors();
    }
}

// Log out and clean session
function logout() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    alert("You have logged out successfully.");
    window.location.reload();
}

// Setup input listeners to trigger database search automatically as user types/interacts
function setupInputListeners() {
    const searchInput = document.getElementById("searchInput");
    const budgetInput = document.getElementById("budgetInput");
    const categorySelect = document.getElementById("categorySelect");

    if (searchInput) {
        searchInput.addEventListener("keypress", (e) => {
            if (e.key === 'Enter') {
                triggerSearch();
            }
        });
        searchInput.addEventListener("input", debounceSearch);
    }
    
    if (budgetInput) {
        budgetInput.addEventListener("input", debounceSearch);
    }
    
    if (categorySelect) {
        categorySelect.addEventListener("change", triggerSearch);
    }
}

// Debounce search input to avoid hitting database API on every single keystroke
function debounceSearch() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        triggerSearch();
    }, 400000 === 0 ? 0 : 300); // 300ms debounce
}

// Trigger DB search endpoint and render results
function triggerSearch() {
    const searchInput = document.getElementById("searchInput");
    const budgetInput = document.getElementById("budgetInput");
    const categorySelect = document.getElementById("categorySelect");
    const productsContainer = document.getElementById("productsContainer");
    const searchResultCount = document.getElementById("searchResultCount");

    const query = searchInput ? searchInput.value.trim() : "";
    const maxPrice = budgetInput ? budgetInput.value.trim() : "";
    const category = categorySelect ? categorySelect.value : "";

    if (productsContainer) {
        productsContainer.innerHTML = `
            <div class="col-12 text-center py-5 text-muted">
                <i class="fa-solid fa-spinner fa-spin fs-1 mb-3 text-primary"></i>
                <p>Searching database inventory...</p>
            </div>
        `;
    }

    // Build URL query params
    let url = "http://localhost:8080/api/products/search?";
    const params = [];
    if (query) params.push(`query=${encodeURIComponent(query)}`);
    if (category) params.push(`category=${encodeURIComponent(category)}`);
    if (maxPrice) params.push(`maxPrice=${encodeURIComponent(maxPrice)}`);
    url += params.join("&");

    fetch(url)
        .then(res => res.json())
        .then(data => {
            products.length = 0;
            data.forEach(p => {
                products.push({
                    id: p.id,
                    name: p.name,
                    category: p.category,
                    price: Math.min(p.amazonPrice, p.flipkartPrice, p.cromaPrice), // Best price
                    amazon: p.amazonPrice,
                    flipkart: p.flipkartPrice,
                    croma: p.cromaPrice,
                    image: p.image
                });
            });

            if (searchResultCount) {
                searchResultCount.textContent = `${products.length} product(s) found in database`;
            }

            renderProducts();
            updateRecommendation();
        })
        .catch(err => {
            console.error("Database search error:", err);
            if (productsContainer) {
                productsContainer.innerHTML = `
                    <div class="col-12 text-center py-5 text-danger">
                        <i class="fa-solid fa-triangle-exclamation fs-1 mb-3"></i>
                        <p>Search failed. Make sure your local Spring Boot server is active at port 8080.</p>
                    </div>
                `;
            }
        });
}

// Initial full products loading from API
function loadProducts() {
    triggerSearch();
}

// Reset all search control values to defaults
function resetFilters() {
    const searchInput = document.getElementById("searchInput");
    const budgetInput = document.getElementById("budgetInput");
    const categorySelect = document.getElementById("categorySelect");

    if (searchInput) searchInput.value = "";
    if (budgetInput) budgetInput.value = "";
    if (categorySelect) categorySelect.value = "";

    triggerSearch();
}

// Render dynamic products layout
function renderProducts() {
    const productsContainer = document.getElementById("productsContainer");
    if (!productsContainer) return;

    if (products.length === 0) {
        productsContainer.innerHTML = `
            <div class="col-12 text-center py-5 text-muted fade-in">
                <i class="fa-solid fa-box-open fs-1 mb-3 text-secondary"></i>
                <p class="fs-5 fw-semibold mb-1">No matching items found</p>
                <p class="small text-muted">Try adjusting your filters or search terms.</p>
            </div>
        `;
        return;
    }

    productsContainer.innerHTML = "";
    products.forEach(p => {
        // Calculate stores details
        const lowestPrice = Math.min(p.amazon, p.flipkart, p.croma);
        
        productsContainer.innerHTML += `
            <div class="col-lg-4 col-md-6 mb-4 animate fade-in">
                <div class="product-card-premium">
                    <div class="product-image-wrapper">
                        <span class="category-tag shadow-sm">${p.category}</span>
                        <button class="wishlist-btn-card" onclick="addWishlist(${p.id})">
                            <i class="fa-solid fa-heart"></i>
                        </button>
                        <img src="${p.image}" alt="${p.name}">
                    </div>
                    <div class="p-4 d-flex flex-column flex-grow-1">
                        <h4 class="fw-bold mb-1 text-truncate" style="font-size: 1.25rem;">${p.name}</h4>
                        <p class="text-muted small mb-3">ID: #${p.id}</p>
                        
                        <!-- Pricing List View -->
                        <div class="mb-3">
                            <div class="store-price-row ${p.amazon === lowestPrice ? 'best-deal-row' : ''}">
                                <span class="store-logo-tag amazon-tag"><i class="fa-brands fa-amazon"></i> Amazon</span>
                                <span class="price-val">₹${p.amazon.toLocaleString()}</span>
                            </div>
                            <div class="store-price-row ${p.flipkart === lowestPrice ? 'best-deal-row' : ''}">
                                <span class="store-logo-tag flipkart-tag"><i class="fa-solid fa-bag-shopping"></i> Flipkart</span>
                                <span class="price-val">₹${p.flipkart.toLocaleString()}</span>
                            </div>
                            <div class="store-price-row ${p.croma === lowestPrice ? 'best-deal-row' : ''}">
                                <span class="store-logo-tag croma-tag"><i class="fa-solid fa-store"></i> Croma</span>
                                <span class="price-val">₹${p.croma.toLocaleString()}</span>
                            </div>
                        </div>

                        <!-- Action controls -->
                        <div class="mt-auto pt-2">
                            <div class="d-flex justify-content-between align-items-center bg-light p-2 rounded-3 border mb-3 text-dark">
                                <span class="small fw-semibold text-muted"><i class="fa-solid fa-tags me-1 text-success"></i>Best Offer</span>
                                <span class="fw-bold text-success" style="font-size: 1.15rem;">₹${lowestPrice.toLocaleString()}</span>
                            </div>
                            <button class="btn btn-premium w-100" onclick="showComparisonModal(${p.id})">
                                <i class="fa-solid fa-scale-balanced me-2"></i>Compare Live
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    adjustCardColorsForTheme();
}

// Populates comparison modal fields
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

// Update AI recommendation based on current active list
function updateRecommendation() {
    const recommendationText = document.getElementById("recommendationText");
    if (!recommendationText) return;

    if (products.length === 0) {
        recommendationText.textContent = "No products match your active search filters to formulate a recommendation.";
        return;
    }

    // Recommend the overall cheapest option in the current results
    const sorted = [...products].sort((a, b) => a.price - b.price);
    const bestDeal = sorted[0];
    
    let store = "";
    if (bestDeal.price === bestDeal.amazon) store = "Amazon";
    else if (bestDeal.price === bestDeal.flipkart) store = "Flipkart";
    else store = "Croma";

    recommendationText.innerHTML = `
        Based on active search filters and current catalog metrics, the absolute best deals match is 
        <strong class="text-primary-gradient">${bestDeal.name}</strong> from <strong>${store}</strong> 
        at the lowest marketplace price of <strong class="text-success">₹${bestDeal.price.toLocaleString()}</strong>.
    `;
}

// Client-side sorting handlers
function sortPriceAscending() {
    products.sort((a, b) => a.price - b.price);
    renderProducts();
}

function sortPriceDescending() {
    products.sort((a, b) => b.price - a.price);
    renderProducts();
}

// Add product to wishlist
function addWishlist(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    if (wishlist.some(item => item.id === id)) {
        alert(`${product.name} is already in your wishlist.`);
        return;
    }

    wishlist.push(product);
    alert(`"${product.name}" has been added to your wishlist successfully!`);
}

// Theme settings & toggling
function toggleTheme() {
    const isDark = document.body.classList.toggle("bg-dark");
    localStorage.setItem("themePreference", isDark ? "dark" : "light");
    applyThemeUI(isDark);
}

function applyThemePreference() {
    const isDark = localStorage.getItem("themePreference") === "dark";
    if (isDark) {
        document.body.classList.add("bg-dark");
    } else {
        document.body.classList.remove("bg-dark");
    }
    applyThemeUI(isDark);
}

function applyThemeUI(isDark) {
    const navTextItems = document.querySelectorAll(".navbar .nav-link, .navbar-brand");
    const brandText = document.getElementById("brandText");
    const brandLogo = document.getElementById("brandLogo");
    const catalogTitle = document.getElementById("catalogTitle");
    const aiTitle = document.getElementById("aiTitle");

    if (isDark) {
        navTextItems.forEach(el => {
            el.classList.remove("text-dark");
            el.classList.add("text-white");
        });
        if (brandText) {
            brandText.classList.remove("text-dark");
            brandText.classList.add("text-white");
        }
        if (brandLogo) {
            brandLogo.classList.remove("text-dark");
            brandLogo.classList.add("text-white");
        }
        if (catalogTitle) {
            catalogTitle.classList.remove("text-dark");
            catalogTitle.classList.add("text-white");
        }
        if (aiTitle) {
            aiTitle.classList.remove("text-dark");
            aiTitle.classList.add("text-white");
        }
    } else {
        navTextItems.forEach(el => {
            el.classList.remove("text-white");
            el.classList.add("text-dark");
        });
        if (brandText) {
            brandText.classList.remove("text-white");
            brandText.classList.add("text-dark");
        }
        if (brandLogo) {
            brandLogo.classList.remove("text-white");
            brandLogo.classList.add("text-dark");
        }
        if (catalogTitle) {
            catalogTitle.classList.remove("text-white");
            catalogTitle.classList.add("text-dark");
        }
        if (aiTitle) {
            aiTitle.classList.remove("text-white");
            aiTitle.classList.add("text-dark");
        }
    }
    
    adjustDropdownColors();
    adjustCardColorsForTheme();
}

function adjustDropdownColors() {
    const isDark = document.body.classList.contains("bg-dark");
    const navUserDropdown = document.getElementById("navUserDropdown");
    if (navUserDropdown) {
        if (isDark) {
            navUserDropdown.classList.remove("text-dark");
            navUserDropdown.classList.add("text-white");
        } else {
            navUserDropdown.classList.remove("text-white");
            navUserDropdown.classList.add("text-dark");
        }
    }
}

function adjustCardColorsForTheme() {
    const isDark = document.body.classList.contains("bg-dark");
    const cards = document.querySelectorAll(".product-card-premium h4");
    cards.forEach(cardTitle => {
        if (isDark) {
            cardTitle.classList.remove("text-dark");
            cardTitle.classList.add("text-white");
        } else {
            cardTitle.classList.remove("text-white");
            cardTitle.classList.add("text-dark");
        }
    });

    const pricesSectionDiv = document.querySelectorAll(".product-card-premium .mt-auto .d-flex");
    pricesSectionDiv.forEach(div => {
        if (isDark) {
            div.classList.remove("bg-light");
            div.classList.add("bg-dark");
            div.classList.remove("text-dark");
            div.classList.add("text-white");
            div.style.borderColor = "rgba(255,255,255,0.08)";
        } else {
            div.classList.remove("bg-dark");
            div.classList.add("bg-light");
            div.classList.remove("text-white");
            div.classList.add("text-dark");
            div.style.borderColor = "rgba(0,0,0,0.08)";
        }
    });
}