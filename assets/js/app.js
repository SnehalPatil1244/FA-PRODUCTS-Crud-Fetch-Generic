const cl = console.log;

const ProductForm = document.getElementById('ProductForm')
const productcontainer = document.getElementById('productcontainer')
const proidcontrol = document.getElementById('proid')
const titlecontrol = document.getElementById('title')
const pricecontrol = document.getElementById('price')
const descriptioncontrol = document.getElementById('description')
const categorycontrol = document.getElementById('category')
const imagecontrol = document.getElementById('image')
const addprobtn = document.getElementById('addprobtn')
const Updateprobtn = document.getElementById('Updateprobtn')
const spinner = document.getElementById('spinner')


const BASE_URL = `https://fakestoreapi.com`
const PRODUCT_URL = `https://fakestoreapi.com/products`

function snacbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}
let ProductArr = []

function togglespinner(flag) {
    if (flag) {
        spinner.classList.remove('d-none')
    } else {
        spinner.classList.add('d-none')
    }
}


function MakeApiCall(api_url, method_name, msg_body = null) {
    msg_body = msg_body ? JSON.stringify(msg_body) : null
    return fetch(api_url, {
        method: method_name,
        body: msg_body,
        headers: {
            "content-type": "application/json",
            "auth": "Token From LS"
        }
    })
        .then(resobj => {
            return resobj.json().then(res => {
                if (!resobj.ok) {
                    let err = res.error || resobj.statusText || 'something went wrong'
                    throw new Error(err)
                }
                return res
            })
                .finally(() => {
                    togglespinner()
                })
        })
}

//read

function createprocards(arr) {
    let result = '';
    for (let i = arr.length - 1; i >= 0; i--) {
        result += `<div class="col-md-4 col-lg-3 mb-4" id="${arr[i].id}">
            <div class="card h-100 shadow-sm border-0 rounded-4">
                <img src="${arr[i].image}" class="card-img-top" style="height:200px; object-fit:cover;">
                <div class="card-body d-flex flex-column">
                    <h5>${arr[i].title}</h5>
                    <p class="text-muted small">${arr[i].description}</p>
                    <div class="mt-auto">
                        <h6 class="text-primary">₹ ${arr[i].price}</h6>
                    </div>
                </div>
                 <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                        <button  onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Delete</button>
                        </div>
            </div>
        </div>`
    }

    productcontainer.innerHTML = result;
}
MakeApiCall(PRODUCT_URL, "GET")
    .then(res => {
        ProductArr = res
        createprocards(ProductArr)

    })
    .catch(err => {
        cl(err)
    })


//create

function onproductsubmit(eve) {
    eve.preventDefault()
    let pro_obj = {
        id: proidcontrol.value,
        title: titlecontrol.value,
        price: pricecontrol.value,
        description: descriptioncontrol.value,
        category: categorycontrol.value,
        image: imagecontrol.value
    }

    MakeApiCall(`${PRODUCT_URL}`, "POST", pro_obj)
        .then(res => {
            ProductForm.reset()
            let col = document.createElement('div')
            col.className = `col-md-4 col-lg-3 mb-4`
            col.id = res.id
            col.innerHTML = ` <div class="card h-100 shadow-sm border-0 rounded-4">
                <img src="${res.image}" class="card-img-top" style="height:200px; object-fit:cover;">
                <div class="card-body d-flex flex-column">
                    <h5>${res.title}</h5>
                    <p class="text-muted small">${res.description}</p>
                    <div class="mt-auto">
                        <h6 class="text-primary">₹ ${res.price}</h6>
                    </div>
                </div>
                 <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-outline-primary btn-sm">Edit</button>
                        <button  onclick="onRemove(this)" class="btn btn-outline-danger btn-sm">Delete</button>
                        </div>
            </div>`
            productcontainer.prepend(col)
            snacbar(`The New product With Id ${res.id} Is Added Successfully !!`, 'success')
        })
        .catch(err => {
            cl(err)
        })
}


//edit

function onEdit(ele) {
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID', EDIT_ID)
    let EDIT_URL = `${BASE_URL}/products/${EDIT_ID}`

    MakeApiCall(EDIT_URL, "GET")
        .then(res => {
            proidcontrol.value = res.id
            titlecontrol.value = res.title
            pricecontrol.value = res.price
            descriptioncontrol.value = res.description
            categorycontrol.value = res.category
            imagecontrol.value = res.image

            Updateprobtn.classList.remove('d-none')
            addprobtn.classList.add('d-none')

        })
        .catch(err => {
            cl(err)
        })
}


function onproductupdate() {
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATED_URL = `${BASE_URL}/products/${UPDATE_ID}`
    let UPDATED_OBJ = {
        id: proidcontrol.value,
        title: titlecontrol.value,
        price: pricecontrol.value,
        description: descriptioncontrol.value,
        category: categorycontrol.value,
        image: imagecontrol.value

    }
    MakeApiCall(UPDATED_URL,"PATCH",UPDATED_OBJ)
    .then(res =>{
        ProductForm.reset()
        let col = document.getElementById(UPDATE_ID)
        let img = col.querySelector('img').src = res.image
        let h5 = col.querySelector('.card-body h5').innerText = res.title
        let p = col.querySelector('.card-body p').innerText = res.description
        let h6 = col.querySelector('.card-body h6').innerText = res.price

        Updateprobtn.classList.add('d-none')
        addprobtn.classList.remove('d-none')
        snacbar(`The New product with id ${res.id} is Updated Successfully !!! `, 'success')
    })
    .catch(err =>{
        cl(err)
    })

}

//remove

function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-4').id
    let REMOVE_URL = `${BASE_URL}/products/${REMOVE_ID}`

     Swal.fire({
        title: "Do you want to remove this?",
        showCancelButton: true,
        confirmButtonText: "REMOVE",
    }).then((result) => {
        if (result.isConfirmed) {

            MakeApiCall(REMOVE_URL, "DELETE")
                .then(res => {
                    ele.closest('.col-md-4').remove()
                    snacbar(`the product with id ${REMOVE_ID}is removed successfully !!!`, 'success')
                })
                .catch(err => {
                    cl(err)
                })
        }

    });

}


ProductForm.addEventListener('submit', onproductsubmit)
Updateprobtn.addEventListener('click', onproductupdate)