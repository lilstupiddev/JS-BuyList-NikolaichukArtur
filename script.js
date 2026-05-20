const input = document.querySelector('.left-block-first-line input');
const addButton = document.querySelector('.left-block-first-line button');

const productsContainer = document.querySelector('.left-block-products');

const remainingContainer = document.querySelectorAll('.products-line')[0];
const boughtContainer = document.querySelectorAll('.products-line')[1];

const STORAGE_KEY = 'buy-list-state';

let state = [];

function saveState(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function loadState(){
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

function renderStats(){

    remainingContainer.innerHTML = '';
    boughtContainer.innerHTML = '';

    state.forEach(item => {

        const el = document.createElement('div');
        el.classList.add('product-inline');

        el.innerHTML = `
            <p>
                ${item.name}
                <button data-tooltip="Кількість">${item.count}</button>
            </p>
        `;

        if(item.bought){
            boughtContainer.appendChild(el);
        } else {
            remainingContainer.appendChild(el);
        }
    });
}

function addDeleteEvent(button, id){

    button.addEventListener('click', function(){

        state = state.filter(item => item.id !== id);

        const product = button.closest('.left-block-products-first-line');
        product.remove();

        saveState();
        renderStats();
    });
}

function addStatusEvent(button, id){

    button.addEventListener('click', function(){

        const item = state.find(i => i.id === id);

        item.bought = !item.bought;

        const product = button.closest('.left-block-products-first-line');

        const name = product.querySelector('.product-name');
        const plus = product.querySelector('.count-plus');
        const minus = product.querySelector('.count-minus');
        const deleteBtn = product.querySelector('.delete-btn');

        if(item.bought){

            button.textContent = 'Не куплено';
            name.style.textDecoration = 'line-through';

            plus.style.display = 'none';
            minus.style.display = 'none';
            deleteBtn.style.display = 'none';

        } else {

            button.textContent = 'Куплено';
            name.style.textDecoration = 'none';

            plus.style.display = 'flex';
            minus.style.display = 'flex';
            deleteBtn.style.display = 'flex';
        }

        saveState();
        renderStats();
    });
}

function addEditEvent(nameElement, id){

    nameElement.addEventListener('click', function(){

        const item = state.find(i => i.id === id);

        if(item.bought) return;

        const input = document.createElement('input');
        input.value = item.name;
        input.classList.add('edit-input');

        nameElement.replaceWith(input);
        input.focus();

        input.addEventListener('blur', function(){

            item.name = input.value.trim() || item.name;

            const newEl = document.createElement('div');
            newEl.classList.add('product-name');
            newEl.textContent = item.name;

            input.replaceWith(newEl);

            addEditEvent(newEl, id);

            saveState();
            renderAll();
        });
    });
}

function addQuantityEvents(product, id){

    const plusBtn = product.querySelector('.count-plus');
    const minusBtn = product.querySelector('.count-minus');
    const countEl = product.querySelector('.count-number button');

    const item = state.find(i => i.id === id);

    plusBtn.addEventListener('click', function(){

        if(item.bought) return;

        item.count++;
        countEl.textContent = item.count;

        saveState();
        renderStats();
    });

    minusBtn.addEventListener('click', function(){

        if(item.bought) return;

        if(item.count > 1){
            item.count--;
            countEl.textContent = item.count;

            saveState();
            renderStats();
        }
    });
}

function createProduct(item){

    const product = document.createElement('div');
    product.classList.add('left-block-products-first-line');

    product.innerHTML = `
        <div class="product-name">
            ${item.name}
        </div>

        <div class="product-center">
            <div class="count-minus">-</div>

            <div class="count-number">
                <button data-tooltip="Кількість">${item.count}</button>
            </div>

            <div class="count-plus">+</div>
        </div>

        <div class="product-status">
            <button data-tooltip="Змінити статус">${item.bought ? 'Не куплено' : 'Куплено'}</button>
        </div>

        <div class="delete-btn">✕</div>
    `;

    productsContainer.appendChild(product);

    const deleteBtn = product.querySelector('.delete-btn');
    const statusBtn = product.querySelector('.product-status button');
    const nameEl = product.querySelector('.product-name');

    addDeleteEvent(deleteBtn, item.id);
    addStatusEvent(statusBtn, item.id);
    addEditEvent(nameEl, item.id);
    addQuantityEvents(product, item.id);

    nameEl.addEventListener('click', () => addEditEvent(nameEl, item.id));

    if(item.bought){
        nameEl.style.textDecoration = 'line-through';

        product.querySelector('.count-plus').style.display = 'none';
        product.querySelector('.count-minus').style.display = 'none';
        deleteBtn.style.display = 'none';
    }
}

function renderAll(){

    productsContainer.innerHTML = '';

    state.forEach(item => createProduct(item));

    renderStats();
}

function addProduct(){

    const name = input.value.trim();
    if(!name) return;

    const newItem = {
        id: Date.now(),
        name,
        count: 1,
        bought: false
    };

    state.push(newItem);

    saveState();
    renderAll();

    input.value = '';
    input.focus();
}

addButton.addEventListener('click', addProduct);

input.addEventListener('keydown', (e)=>{
    if(e.key === 'Enter') addProduct();
});

function init(){

    const saved = loadState();

    if(saved.length){
        state = saved;
    } else {
        state = [
            { id: 1, name: 'Помідор', count: 2, bought: true },
            { id: 2, name: 'Печиво', count: 2, bought: false },
            { id: 3, name: 'Сир', count: 2, bought: false }
        ];
    }

    renderAll();
}

init();
