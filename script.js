const api = "https://fakestoreapi.com/products/"

const card_container = document.querySelector("#content_grid")
const categorie = document.querySelector("#liste_categorie")
const input_seach = document.querySelector("#input_seach")


let squeletant = true

/**
 * 
 */

async function fetchDatas () {

    try {
        const res = await fetch(api)

        if (!res.ok) {
            throw new Error("Probleme de connexion")
        }

        const datas = await res.json()
        layout(datas)
    } catch (e) {

    }
}

/**
 * 
 * @param {Array} datas : tableau des produit recupere. depuis la fonction fetchDatas
 */

function layout (datas) {

    
    function displayProduct (products) {

        card_container.innerHTML = ""

        products.forEach(el => {
            const card = document.createElement("article")
            card.classList.add("card")

            card.innerHTML = `
                <div class="card_head">
                    <span class="card_head_1">
                        <span class="categories">${el.category}</span>
                        <span class="like"><i class="ph ph-heart"></i></span>
                    </span>
                    <img src="${el.image}" alt="${el.title}">
                </div>
                <div class="detail_card">
                    <h3>${el.title}</h3>
                    <span class="avis"> <i class="ph-fill ph-star"></i>${el.rating.rate} (${el.rating.count}k avis)</span>
                    <span class="price">${el.price} &euro;</span>
                    <div class="bnt_card">
                        <button class="btn_secondary aciton_btn" data-id="${el.id}">Ajouter au panier</button>
                        <button class="btn_primary aciton_btn" data-id="${el.id}">Details</button>
                    </div>
                </div>
            `
            card_container.appendChild(card)
        }) 
    }

    function displayCategorie (products) {

         const incons = {
            "men's clothing" : "",
            "jewelery" : "",
            "electronics" : "",
            "women's clothing" : "",
        }

        let curentCategorie = ''

        categorie.innerHTML = ""
        const first = document.createElement('li')
        first.setAttribute('aria-current', 'location')
        first.innerHTML = `<a href="#"><i class="ph ph-wall"></i> Toutes les catégories</a>`

        categorie.appendChild(first)


        products.forEach(el => {
            if ( el.category !== curentCategorie ) {
                const li = document.createElement('li')
                li.innerHTML = `
                    <a href="#"><i class="ph ph-wall"></i> ${el.category}</a>
                `
                curentCategorie = el.category

                categorie.appendChild(li)
            }
            
        })
        
    }

    function searchInput () {

        const searchValue = input_seach.value.trim().toLowerCase()
        const datasFilter = datas.filter(el => {
            return (
                el.title.toLowerCase().includes(searchValue)
            )
        })

        displayProduct(datasFilter)

    }

    displayCategorie(datas)
    displayProduct(datas)

    input_seach.addEventListener('input', searchInput)

}

fetchDatas()
