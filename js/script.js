// Hamburger Menu Functionality

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("nav");

if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
        const isOpen = nav.classList.toggle("active");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("ul a").forEach((link) => {
        link.addEventListener("click", function () {
            nav.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}

const CART_STORAGE_KEY = "brewhouse-cart";

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
        // Keep the current page usable if browser storage is unavailable.
    }
}

function getCartCount(cart = getCart()) {
    return cart.reduce((total, item) => total + item.quantity, 0);
}

function updateCartCount() {
    const count = getCartCount();
    document.querySelectorAll(".cart-btn").forEach((button) => {
        const countLabel = button.querySelector(".cart-count");
        if (countLabel) {
            countLabel.textContent = String(count);
        }
        button.setAttribute("aria-label", `Shopping cart, ${count} items`);
    });
}

document.querySelectorAll(".cart-btn").forEach((button) => {
    button.addEventListener("click", function () {
        window.location.href = "cart.html";
    });
});

document.querySelectorAll(".add-cart-btn").forEach((button) => {
    button.addEventListener("click", function () {
        const card = button.closest(".coffee-card, .dessert-card, .combo-card");
        const name = button.dataset.name;
        const price = Number(button.dataset.price);
        const image = card ? card.querySelector("img")?.getAttribute("src") : "/assets/images/logo_BrewHouse.png";
        const cart = getCart();
        const existingItem = cart.find((item) => item.name === name);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ name, price, image, quantity: 1 });
        }

        saveCart(cart);
        updateCartCount();

        const originalText = button.textContent;
        button.textContent = "Added!";
        button.classList.add("added");
        setTimeout(() => {
            button.textContent = originalText;
            button.classList.remove("added");
        }, 900);
    });
});

updateCartCount();

const reviewCard = document.querySelector(".review-content");

if (reviewCard) {
    const reviews = [
        {
            text: "A lovely place to slow down, with beautifully made coffee and desserts that make every visit feel special.",
            name: "A Happy Customer",
            initial: "G"
        },
        {
            text: "The cappuccino was smooth, the brownie was delicious, and the warm atmosphere made us want to stay longer.",
            name: "A Coffee Lover",
            initial: "C"
        },
        {
            text: "Such a cozy cafe for catching up with friends. Great coffee, thoughtful service, and a lovely menu.",
            name: "A Weekend Guest",
            initial: "W"
        }
    ];
    const reviewText = reviewCard.querySelector(".review-text");
    const reviewName = reviewCard.querySelector(".review-name");
    const reviewAvatar = reviewCard.querySelector(".review-avatar");
    const reviewCurrent = reviewCard.querySelector(".review-current");
    const reviewDots = reviewCard.querySelectorAll(".review-dots button");

    reviewDots.forEach((dot, index) => {
        dot.addEventListener("click", function () {
            const review = reviews[index];
            if (!review) return;

            reviewText.textContent = review.text;
            reviewName.textContent = review.name;
            reviewAvatar.textContent = review.initial;
            reviewCurrent.textContent = String(index + 1).padStart(2, "0");

            reviewDots.forEach((item, dotIndex) => {
                const isActive = dotIndex === index;
                item.classList.toggle("active", isActive);
                item.setAttribute("aria-pressed", String(isActive));
            });
        });
    });
}

const cartItemsContainer = document.querySelector(".cart-items");

if (cartItemsContainer) {
    function renderCart() {
        const cart = getCart();
        const subtotalElement = document.querySelector(".cart-subtotal");
        const totalElement = document.querySelector(".cart-total");
        const countElement = document.querySelector(".cart-summary-count");

        if (!cart.length) {
            cartItemsContainer.innerHTML = `
                <div class="cart-empty">
                    <i class="fa-solid fa-mug-hot"></i>
                    <h2>Your cart is empty</h2>
                    <p>Add something delicious from our menu.</p>
                    <a href="menu.html" class="cart-primary-btn">Explore Menu</a>
                </div>
            `;
            if (subtotalElement) subtotalElement.textContent = "₹0";
            if (totalElement) totalElement.textContent = "₹0";
            if (countElement) countElement.textContent = "0 items";
            return;
        }

        cartItemsContainer.innerHTML = cart.map((item, index) => `
            <article class="cart-item" data-index="${index}">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                    <div>
                        <h3>${item.name}</h3>
                        <p>Freshly prepared by BrewHouse</p>
                    </div>
                    <strong class="cart-item-price">₹${item.price * item.quantity}</strong>
                </div>
                <div class="cart-item-actions">
                    <div class="quantity-control" aria-label="Quantity for ${item.name}">
                        <button type="button" class="quantity-minus" aria-label="Decrease quantity">−</button>
                        <span>${item.quantity}</span>
                        <button type="button" class="quantity-plus" aria-label="Increase quantity">+</button>
                    </div>
                    <button type="button" class="remove-cart-item" aria-label="Remove ${item.name}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </article>
        `).join("");

        const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
        const count = getCartCount(cart);
        if (subtotalElement) subtotalElement.textContent = `₹${subtotal}`;
        if (totalElement) totalElement.textContent = `₹${subtotal}`;
        if (countElement) countElement.textContent = `${count} ${count === 1 ? "item" : "items"}`;
    }

    cartItemsContainer.addEventListener("click", function (event) {
        const itemElement = event.target.closest(".cart-item");
        if (!itemElement) return;

        const cart = getCart();
        const index = Number(itemElement.dataset.index);

        if (event.target.closest(".quantity-plus")) {
            cart[index].quantity += 1;
        } else if (event.target.closest(".quantity-minus")) {
            cart[index].quantity -= 1;
            if (cart[index].quantity < 1) cart.splice(index, 1);
        } else if (event.target.closest(".remove-cart-item")) {
            cart.splice(index, 1);
        } else {
            return;
        }

        saveCart(cart);
        updateCartCount();
        renderCart();
    });

    renderCart();
}

const checkoutButton = document.querySelector(".checkout-btn");

if (checkoutButton) {
    checkoutButton.addEventListener("click", function () {
        if (!getCart().length) {
            checkoutButton.textContent = "Your Cart is Empty";
        } else {
            checkoutButton.textContent = "Order Ready!";
        }

        setTimeout(() => {
            checkoutButton.textContent = "Proceed to Checkout";
        }, 1800);
    });
}

const menuTabs = document.querySelectorAll(".menu-tab");
const menuCards = document.querySelectorAll("[data-category]");

menuTabs.forEach((tab) => {
    tab.addEventListener("click", function () {
        menuTabs.forEach((item) => item.classList.remove("active"));
        tab.classList.add("active");
        const filter = tab.dataset.filter;

        menuCards.forEach((card) => {
            const showCard = filter === "all" || card.dataset.category === filter;
            card.hidden = !showCard;
        });

        document.querySelectorAll(".coffee-collection, .dessert-collection, .special-combos").forEach((section) => {
            if (filter === "all") {
                section.hidden = false;
                return;
            }
            const hasMatchingCard = section.querySelector(`[data-category="${filter}"]`);
            section.hidden = !hasMatchingCard;
        });
    });
});

const contactForm = document.querySelector(".contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const status = contactForm.querySelector(".form-status");
        const submitButton = contactForm.querySelector(".contact-submit");

        submitButton.disabled = true;
        submitButton.innerHTML = 'Message Sent <i class="fa-solid fa-check"></i>';
        status.textContent = "Thank you! Your message has been received.";
        contactForm.reset();

        setTimeout(() => {
            submitButton.disabled = false;
            submitButton.innerHTML = 'Send Message <i class="fa-solid fa-arrow-right"></i>';
        }, 2500);
    });
}

const newsletterForm = document.querySelector(".newsletter-form");

if (newsletterForm) {
    newsletterForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const input = newsletterForm.querySelector("input");
        const button = newsletterForm.querySelector("button");

        button.innerHTML = '<i class="fa-solid fa-check"></i>';
        input.value = "";
        input.placeholder = "You're subscribed!";
        setTimeout(() => {
            button.innerHTML = '<i class="fa-solid fa-arrow-right"></i>';
            input.placeholder = "Enter your email address";
        }, 2500);
    });
}