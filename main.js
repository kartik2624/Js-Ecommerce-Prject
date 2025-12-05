const products = document.querySelector(".products");
let products_data = []

async function getData() {
    try {
        let result = await fetch("https://fakestoreapi.com/products")
        let data = await result.json();
        products_data = data;
        showProducts(products_data);
        console.log(products_data);
    }
    catch (error) {
        console.log("Error:", error);

    }
}
getData();

function showProducts(arr) {
    products.innerHTML = ""; // makes empty evry time
    arr.forEach(item => {

        const card = document.createElement('div');
        card.className = "card";

        const img = document.createElement('img')
        img.setAttribute('src', item.image)
        img.setAttribute('alt', "product-1")
        card.appendChild(img);

        const title = document.createElement('p')
        title.className = 'title';
        title.textContent = item.title;
        card.appendChild(title);

        const desc = document.createElement('p')
        desc.className = 'desc';
        desc.textContent = item.description;
        card.appendChild(desc);

        const price = document.createElement('p')
        price.className = 'price';
        price.textContent = `$ ${item.price.toLocaleString()}`;
        card.appendChild(price);

        const div = document.createElement('div');
        div.className = 'card-btns';

        const detail = document.createElement('a');
        detail.className = 'btn btn-dark detail';
        detail.setAttribute('href', '#')
        detail.text = "detail"
        div.appendChild(detail)

        const AddToCart = document.createElement('a');
        AddToCart.className = 'btn btn-dark addToCart';
        AddToCart.textContent = "Add to Cart";
        AddToCart.href = "#";

        // Add event listener
        AddToCart.addEventListener("click", (e) => {
            e.preventDefault();

            addToCart(item);

            alert("Item added to cart!");
        });

        div.appendChild(AddToCart);

        card.appendChild(div)

        products.appendChild(card);
    });
}

const filter_btn = document.querySelectorAll(".filter-btn a");

filter_btn.forEach(btn => {
    btn.addEventListener('click', () => {

        let category = btn.getAttribute('data-category');
        if (category == 'all') {

            showProducts(products_data);
        }
        else {
            let filtered = products_data.filter(p => p.category === category);
            showProducts(filtered);
        }
    })
})

// =====================
// CART STORAGE
// =====================

// Get cart data from localStorage
function getCart() {
    return JSON.parse(localStorage.getItem("cartItems")) || [];
}

// Save updated cart to localStorage
function setCart(cart) {
    localStorage.setItem("cartItems", JSON.stringify(cart));
}

// Total quantity of items (used for navbar count)
function getCartItemCount(cart) {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
}



// =====================
// NAVBAR CART COUNT
// =====================

// Update count when page loads
function updateCartCount() {
    const cartCountSpan = document.querySelector(".cartCount");
    if (!cartCountSpan) return; // no cart count element

    const cart = getCart();
    cartCountSpan.textContent = getCartItemCount(cart);
}

updateCartCount();



// =====================
// ADD TO CART (GLOBAL)
// =====================

// Can be called from any product card
window.addToCart = function (product) {
    const cart = getCart();

    const existing = cart.find(item => item.id === product.id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    setCart(cart);
    updateCartCount();
};



// =====================
// CART PAGE LOGIC
// =====================

const emptyCartDiv = document.querySelector(".empty-cart");
const cartDiv = document.querySelector(".cart");
const orderSummaryDiv = document.querySelector(".order-summary");
const itemListUl = document.querySelector(".item-list ul");

// Make sure we are actually on the cart page
if (emptyCartDiv && cartDiv && orderSummaryDiv && itemListUl) {

    const productCountSpan = document.getElementById("productCount");
    const totalSpan = document.getElementById("total");
    const shippingSpan = document.getElementById("shipping");
    const totalAmountSpan = document.getElementById("totalAmount");
    const checkoutBtn = document.getElementById("checkoutBtn");

    let cartItems = getCart();

    // Save cart + update navbar
    function saveCart() {
        setCart(cartItems);
        updateCartCount();
    }

    // Switch between empty-cart and actual cart view
    function toggleCartView(hasItems) {
        if (hasItems) {
            emptyCartDiv.style.display = "none";
            cartDiv.style.display = "flex";
            orderSummaryDiv.hidden = false;
        } else {
            emptyCartDiv.style.display = "block";
            cartDiv.style.display = "none";
            orderSummaryDiv.hidden = true;
        }
    }

    // =====================
    // RENDER CART ITEMS
    // =====================
    function renderCart() {
        cartItems = getCart();

        // if cart is empty
        if (cartItems.length === 0) {
            toggleCartView(false);

            productCountSpan.textContent = "0";
            totalSpan.textContent = "0";
            shippingSpan.textContent = "0";
            totalAmountSpan.textContent = "0";

            itemListUl.innerHTML = "";
            return;
        }

        toggleCartView(true);
        itemListUl.innerHTML = "";

        let totalPrice = 0;
        let totalProducts = 0;

        cartItems.forEach((item, index) => {
            const li = document.createElement("li");
            li.className =
                "cart-item d-flex justify-content-between align-items-center py-3 border-bottom";

            li.innerHTML = `
                <div class="d-flex align-items-center gap-3">
                    <img src="${item.image}" alt="${item.title}"
                        style="width:70px; height:70px; object-fit:contain;">
                    <div>
                        <p class="mb-1 fw-semibold">${item.title}</p>
                        <p class="mb-0 text-muted">₹${parseInt(item.price)}</p>
                    </div>
                </div>

                <div class="d-flex align-items-center gap-3">
                    <button class="btn btn-outline-dark btn-sm minus-btn">-</button>
                    <span class="fw-semibold quantity">${item.quantity}</span>
                    <button class="btn btn-outline-dark btn-sm plus-btn">+</button>
                    <span class="ms-3 fw-semibold">
                        ₹${Math.round(item.price * item.quantity)}
                    </span>
                </div>
            `;

            const minusBtn = li.querySelector(".minus-btn");
            const plusBtn = li.querySelector(".plus-btn");

            // decrease quantity
            minusBtn.addEventListener("click", () => {
                if (item.quantity > 1) {
                    item.quantity--;
                } else {
                    cartItems.splice(index, 1); // remove item
                }
                saveCart();
                renderCart();
            });

            // increase quantity
            plusBtn.addEventListener("click", () => {
                item.quantity++;
                saveCart();
                renderCart();
            });

            itemListUl.appendChild(li);

            totalPrice += item.price * item.quantity;
            totalProducts += item.quantity;
        });

        const shipping = totalPrice > 0 ? 30 : 0;

        productCountSpan.textContent = totalProducts;
        totalSpan.textContent = Math.round(totalPrice);
        shippingSpan.textContent = shipping;
        totalAmountSpan.textContent = Math.round(totalPrice + shipping);
    }

    // checkout button action
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            alert("Checkout will be added later.");
        });
    }

    // First load
    renderCart();
}



// form validation
const btn = document.querySelector(".btn");
const UserName = document.querySelector("#name");
const pass = document.querySelector("#pass")
const UserEmail = document.querySelector("#email");

const passErr = document.querySelector(".passErr");
const nameErr = document.querySelector(".nameErr");
const emailErr = document.querySelector(".emailErr");
const form = document.querySelector(".form");

console.log(UserName, UserEmail, nameErr, emailErr,);

if (form) {
    form.addEventListener("submit", (e) => {
        const nameVal = UserName ? UserName.value.trim() : '';
        const EmailVal = UserEmail ? UserEmail.value.trim() : "";
        const passVal = pass ? pass.value.trim() : "";

        const reg_name = /^[a-zA-Z ]{3,}$/
        const reg_email = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
        const reg_pass = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).+$/;

        let isValid = true;

        if (nameVal) {
            if (!reg_name.test(nameVal)) {
                nameErr.textContent = "!Enter valid name";
                nameErr.style.color = "red";
                isValid = false;
            }
            else {
                nameErr.textContent = "";
            }
        }

        if (!reg_email.test(EmailVal)) {
            emailErr.textContent = "!Enter valid Email ID";
            emailErr.style.color = "red";
            isValid = false;
        }
        else {
            emailErr.textContent = "";
        }

        if (passVal) {
            if (!reg_pass.test(passVal)) {
                if (passVal.length < 6) {
                    passErr.textContent = "!Password must be more than 6 letters";
                }
                else {
                    passErr.textContent = "!password must contain lowerCase, upperCase, specailChar and Number."
                }
                passErr.style.color = "red";
                isValid = false;
            }
            else {
                passErr.textContent = "";
            }
        }

        if (!isValid) {
            e.preventDefault();
        }

    })
}

