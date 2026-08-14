const api = "https://fakestoreapi.com/products/"

const card_container = document.querySelector("#content_grid")
const categorie = document.querySelector("#liste_categorie")
const input_seach = document.querySelector("#input_seach")
const count_cart = document.querySelector(".count")
const cart_modal = document.querySelector("#cart_modal")
const cart_modal_body = document.querySelector("#cart_modal_body")
const cart_modal_footer = document.querySelector("#cart_modal_footer")
const cart_close = document.querySelector("#cart_close")
const cart_items_count = document.querySelector("#cart_items_count")
const btn_panier = document.querySelector(".btn_panier")

let cart = []

try {

    cart = JSON.parse(localStorage.getItem("cart")) || []

} catch (error) {

    console.error("Le panier enregistré est invalide :", error)

    localStorage.removeItem("cart")

    cart = []
}

let squeletant = true


/**
 * Affiche un message lorsque les produits ne peuvent pas être chargés.
 *
 * Le message est affiché directement dans la zone normalement utilisée
 * pour afficher les cartes produits.
 *
 * @function displayError
 * @returns {void}
 */
function displayError() {

    card_container.innerHTML = `
        <div class="error_message">
            <i class="ph ph-warning-circle"></i>

            <div class="error_content">
                <h3>Impossible de charger les produits</h3>

                <p>
                    Une erreur est survenue lors du chargement des données.
                    Veuillez réessayer.
                </p>

                <button type="button" id="refresh_products" class="btn_primary">
                    <i class="ph ph-arrow-clockwise"></i>
                    Actualiser
                </button>
            </div>
        </div>
    `

    const refreshButton = document.querySelector("#refresh_products")

    refreshButton.addEventListener("click", fetchDatas)
}


/**
 * Récupère les produits depuis l'API Fake Store.
 *
 * Effectue une requête HTTP avec fetch(), vérifie la réponse
 * et transmet les données récupérées à la fonction layout().
 *
 * @async
 * @function fetchDatas
 * @returns {Promise<void>} Une promesse résolue après le traitement des données.
 */
async function fetchDatas() {

    try {

        const res = await fetch(api)

        if (!res.ok) {
            throw new Error(`Erreur HTTP : ${res.status}`)
        }

        const datas = await res.json()

        console.log("Données récupérées :", datas)

        layout(datas)

    } catch (e) {

        console.error("Erreur lors du chargement des produits :", e)

        displayError()
    }
}


/**
 * Initialise l'affichage et les interactions de la boutique.
 *
 * Cette fonction regroupe les fonctions permettant d'afficher
 * les produits, les catégories, gérer la recherche et le panier.
 *
 * @function layout
 * @param {Array<Object>} datas Tableau contenant les produits récupérés depuis l'API.
 * @returns {void}
 */
function layout(datas) {


    /**
     * Affiche dynamiquement les produits dans la grille.
     *
     * Vide d'abord le conteneur puis crée une carte HTML
     * pour chaque produit reçu.
     *
     * @function displayProduct
     * @param {Array<Object>} products Tableau des produits à afficher.
     * @returns {void}
     */
    function displayProduct(products) {

        console.log('appelle')

        card_container.innerHTML = ""

        products.forEach(el => {

            const card = document.createElement("article")

            card.classList.add("card")

            card.innerHTML = `
                <div class="card_head">

                    <span class="card_head_1">

                        <span class="categories">
                            ${el.category}
                        </span>

                        <span class="like">
                            <i class="ph ph-heart"></i>
                        </span>

                    </span>

                    <img src="${el.image}" alt="${el.title}">

                </div>

                <div class="detail_card">

                    <h3>
                        ${el.title}
                    </h3>

                    <span class="avis">

                        <i class="ph-fill ph-star"></i>

                        ${el.rating.rate}
                        (${el.rating.count}k avis)

                    </span>

                    <span class="price">
                        ${el.price} &euro;
                    </span>

                    <div class="bnt_card">

                        <button
                            class="btn_secondary aciton_btn add_cart"
                            data-id="${el.id}"
                        >
                            Ajouter au panier
                        </button>

                        <button
                            class="btn_primary aciton_btn"
                            data-id="${el.id}"
                        >
                            Details
                        </button>

                    </div>

                </div>
            `

            card_container.appendChild(card)
        })
    }


    /**
     * Génère la liste des catégories disponibles.
     *
     * Crée les éléments <li> correspondant aux catégories disponibles
     * et définit "Toutes les catégories" comme catégorie active par défaut.
     *
     * @function displayCategorie
     * @param {Array<Object>} products Tableau des produits utilisés pour générer les catégories.
     * @returns {void}
     */
    function displayCategorie(products) {

        let curentCategorie = ''

        categorie.innerHTML = ""

        const first = document.createElement("li")

        first.setAttribute(
            "aria-current",
            "location"
        )

        first.innerHTML = `
            <a href="#" data-category="all">
                <i class="ph ph-wall"></i>
                Toutes les catégories
            </a>
        `

        categorie.appendChild(first)


        products.forEach(el => {

            if (el.category !== curentCategorie) {

                const li = document.createElement("li")

                li.innerHTML = `
                    <a
                        href="#"
                        data-category="${el.category}"
                    >
                        <i class="ph ph-wall"></i>
                        ${el.category}
                    </a>
                `

                curentCategorie = el.category

                categorie.appendChild(li)
            }
        })
    }


    /**
     * Filtre les produits selon la catégorie sélectionnée
     * et met à jour la catégorie actuellement active.
     *
     * @function filterByCategory
     * @param {string} category Catégorie sélectionnée.
     * @returns {void}
     */
    function filterByCategory(category) {

        const categoryItems = categorie.querySelectorAll("li")


        categoryItems.forEach(item => {

            item.removeAttribute("aria-current")

        })


        const selectedLink = categorie.querySelector(
            `a[data-category="${category}"]`
        )


        if (selectedLink) {

            selectedLink.parentElement.setAttribute(
                "aria-current",
                "location"
            )
        }


        if (category === "all") {

            displayProduct(datas)

            return
        }


        const filteredProducts = datas.filter(product => {

            return product.category === category

        })


        displayProduct(filteredProducts)
    }


    /**
     * Gère la sélection d'une catégorie au clic.
     *
     * Récupère la catégorie sélectionnée depuis l'attribut
     * data-category et lance le filtrage correspondant.
     *
     * @event click
     * @param {MouseEvent} e Événement déclenché lors du clic.
     * @returns {void}
     */
    categorie.addEventListener("click", (e) => {

        e.preventDefault()

        const link = e.target.closest("a")

        if (!link) return

        const category = link.dataset.category

        filterByCategory(category)
    })


    /**
     * Filtre les produits en fonction de la valeur saisie
     * dans la barre de recherche.
     *
     * @function searchInput
     * @returns {void}
     */
    function searchInput() {

        const searchValue = input_seach.value
            .trim()
            .toLowerCase()


        const datasFilter = datas.filter(el => {

            return el.title
                .toLowerCase()
                .includes(searchValue)

        })


        displayProduct(datasFilter)
    }


    /**
     * Met à jour le compteur global du panier.
     *
     * Le compteur représente le nombre total d'unités
     * présentes dans le panier, toutes références confondues.
     *
     * @function updateCartCount
     * @returns {void}
     */
    function updateCartCount() {

        const totalQuantity = cart.reduce(
            (total, product) => {
                return total + product.quantity
            },
            0
        )

        count_cart.textContent = totalQuantity
    }

    /**
     * Ouvre le modal du panier et affiche son contenu.
     *
     * @function openCart
     * @returns {void}
     */
    function openCart() {

        displayCart()

        cart_modal.classList.add("is_open")

        cart_modal.setAttribute("aria-hidden", "false")

        document.body.classList.add("cart_open")
    }

    /**
     * Ferme le modal du panier.
     *
     * @function closeCart
     * @returns {void}
     */
    function closeCart() {

        cart_modal.classList.remove("is_open")

        cart_modal.setAttribute("aria-hidden", "true")

        document.body.classList.remove("cart_open")
    }

    /**
     * Affiche les produits présents dans le panier.
     *
     * Génère dynamiquement les articles du panier,
     * leurs quantités, leurs prix et les boutons d'action.
     *
     * @function displayCart
     * @returns {void}
     */
    function displayCart() {

        cart_modal_body.innerHTML = ""

        cart_modal_footer.innerHTML = ""


        if (cart.length === 0) {

            cart_items_count.textContent = "0 article"


            cart_modal_body.innerHTML = `
                <div class="cart_empty">

                    <i class="ph ph-shopping-cart"></i>

                    <h3>
                        Votre panier est vide
                    </h3>

                    <p>
                        Vous n'avez encore ajouté aucun produit
                        à votre panier.
                    </p>

                </div>
            `

            return
        }


        const totalItems = cart.reduce(
            (total, product) => {
                return total + product.quantity
            },
            0
        )


        cart_items_count.textContent =
            `${totalItems} article${totalItems > 1 ? "s" : ""}`


        cart.forEach(product => {

            const item = document.createElement("article")

            item.classList.add("cart_item")

            item.innerHTML = `

                <div class="cart_item_image">

                    <img
                        src="${product.image}"
                        alt="${product.title}"
                    >

                </div>


                <div class="cart_item_info">

                    <h3>
                        ${product.title}
                    </h3>

                    <span class="cart_item_category">
                        ${product.category}
                    </span>

                    <span class="cart_item_price">
                        ${product.price.toFixed(2)} &euro;
                    </span>

                </div>


                <div class="cart_quantity">

                    <button
                        type="button"
                        class="cart_decrease"
                        data-id="${product.id}"
                        aria-label="Diminuer la quantité"
                    >
                        <i class="ph ph-minus"></i>
                    </button>


                    <span>
                        ${product.quantity}
                    </span>


                    <button
                        type="button"
                        class="cart_increase"
                        data-id="${product.id}"
                        aria-label="Augmenter la quantité"
                    >
                        <i class="ph ph-plus"></i>
                    </button>

                </div>


                <button
                    type="button"
                    class="cart_delete"
                    data-id="${product.id}"
                    aria-label="Supprimer ${product.title}"
                >
                    <i class="ph ph-trash"></i>
                </button>

            `

            cart_modal_body.appendChild(item)
        })


        const totalPrice = cart.reduce(
            (total, product) => {

                return total +
                    (product.price * product.quantity)

            },
            0
        )


        cart_modal_footer.innerHTML = `

            <div class="cart_total">

                <span>
                    Total
                </span>

                <strong>
                    ${totalPrice.toFixed(2)} &euro;
                </strong>

            </div>

            <button
                type="button"
                class="btn_primary"
            >
                Passer la commande
            </button>

        `
    }

    /**
     * Modifie la quantité d'un produit dans le panier.
     *
     * @function updateCartQuantity
     * @param {number} productId Identifiant du produit.
     * @param {number} change Variation de la quantité.
     * @returns {void}
     */
    function updateCartQuantity(productId, change) {

        const product = cart.find(
            el => el.id === Number(productId)
        )


        if (!product) return


        product.quantity += change


        if (product.quantity <= 0) {

            cart = cart.filter(
                el => el.id !== product.id
            )
        }


        localStorage.setItem(
            "cart",
            JSON.stringify(cart)
        )


        updateCartCount()

        displayCart()
    }

    /**
     * Supprime complètement un produit du panier.
     *
     * @function removeFromCart
     * @param {number} productId Identifiant du produit.
     * @returns {void}
     */
    function removeFromCart(productId) {

        cart = cart.filter(
            product => product.id !== Number(productId)
        )


        localStorage.setItem(
            "cart",
            JSON.stringify(cart)
        )


        updateCartCount()

        displayCart()
    }

    cart_modal_body.addEventListener("click", (e) => {

        const decreaseButton =
            e.target.closest(".cart_decrease")


        if (decreaseButton) {

            updateCartQuantity(
                decreaseButton.dataset.id,
                -1
            )

            return
        }


        const increaseButton =
            e.target.closest(".cart_increase")


        if (increaseButton) {

            updateCartQuantity(
                increaseButton.dataset.id,
                1
            )

            return
        }


        const deleteButton =
            e.target.closest(".cart_delete")


        if (deleteButton) {

            removeFromCart(
                deleteButton.dataset.id
            )
        }
    })

    btn_panier.addEventListener("click", openCart)
    cart_close.addEventListener("click", closeCart)
    cart_modal.addEventListener("click", (e) => {
        if (e.target === cart_modal) {
            closeCart()
        }
    })

    /**
     * Ajoute un produit au panier.
     *
     * Si le produit existe déjà dans le panier,
     * sa quantité est incrémentée.
     * Sinon, il est ajouté avec une quantité de 1.
     *
     * Le panier est ensuite sauvegardé dans le localStorage
     * et le compteur global est mis à jour.
     *
     * @function addToCart
     * @param {string|number} productId Identifiant du produit.
     * @returns {void}
     */
    function addToCart(productId) {

        const product = datas.find(
            el => el.id === Number(productId)
        )

        if (!product) return


        const existingProduct = cart.find(
            el => el.id === product.id
        )


        if (existingProduct) {

            existingProduct.quantity++

        } else {

            cart.push({

                id: product.id,

                title: product.title,

                price: product.price,

                image: product.image,

                category: product.category,

                quantity: 1

            })
        }

        localStorage.setItem(
            "cart",
            JSON.stringify(cart)
        )

        updateCartCount()
    }


    /**
     * Gère les clics sur les boutons des cartes produits.
     *
     * Utilise la délégation d'événement pour détecter le bouton
     * d'ajout au panier et récupérer l'identifiant du produit.
     *
     * @event click
     * @param {MouseEvent} e Événement déclenché lors du clic.
     * @returns {void}
     */
    card_container.addEventListener("click", (e) => {

        const button = e.target.closest(".add_cart")

        if (!button) return

        const productId = button.dataset.id

        addToCart(productId)
    })


    /*
     * Initialise les données de la boutique.
     */
    displayCategorie(datas)

    displayProduct(datas)

    updateCartCount()


    /*
     * Active la recherche en temps réel.
     */
    input_seach.addEventListener(
        "input",
        searchInput
    )
}


fetchDatas()

/* =================== MENU MOBILE =================== */

const menuToggle = document.querySelector(".menu_toggle")
const mobileMenu = document.querySelector("#mobile_menu")

if (menuToggle && mobileMenu) {

    menuToggle.addEventListener("click", () => {

        const isOpen = mobileMenu.classList.toggle("is_open")

        menuToggle.setAttribute(
            "aria-expanded",
            isOpen
        )

        menuToggle.setAttribute(
            "aria-label",
            isOpen
                ? "Fermer le menu"
                : "Ouvrir le menu"
        )

        menuToggle.innerHTML = isOpen
            ? `<i class="fa-solid fa-xmark"></i>`
            : `<i class="fa-solid fa-bars"></i>`
    })
}