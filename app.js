
let records = [];
let currentFilter = 'all';


const RECORDS_KEY = 'my_reading_list';
const FILTER_KEY = 'my_reading_filter';
const DRAFT_KEY = 'my_reading_draft';


const inputEl = document.getElementById('title-input');
const addBtn = document.getElementById('add-btn');
const listEl = document.getElementById('list');
const emptyMsgEl = document.getElementById('empty-msg');
const filterBtns = document.querySelectorAll('.filter-btn');


function loadData() {
    try {
        const raw = localStorage.getItem(RECORDS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);

            
            if (Array.isArray(parsed)) {
                let isValid = true;
                
                for (let i = 0; i < parsed.length; i++) {
                    if (!parsed[i].id || !parsed[i].title || !parsed[i].status) {
                        isValid = false;
                        break;
                    }
                }

                if (isValid) {
                    records = parsed;
                } else {
                    throw new Error('Неверная структура данных');
                }
            } else {
                throw new Error('Данные не являются массивом');
            }
        }
    } catch (error) {
        alert('Ошибка: сохраненные данные повреждены! Начинаем с пустого списка.');
        records = [];
    }

   
    try {
        const rawFilter = localStorage.getItem(FILTER_KEY);
        if (rawFilter === 'all' || rawFilter === 'to_read' || rawFilter === 'read') {
            currentFilter = rawFilter;
        }
    } catch (error) {
        currentFilter = 'all';
    }

    
    try {
        const draft = sessionStorage.getItem(DRAFT_KEY);
        if (draft) {
            inputEl.value = draft;
        }
    } catch (error) {
        
    }
}

function saveRecords() {
    try {
        localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
    } catch (error) {
        alert('Ошибка записи в LocalStorage! Продолжаем работу в памяти, но при обновлении данные могут потеряться.');
    }
}

function saveFilter() {
    try {
        localStorage.setItem(FILTER_KEY, currentFilter);
    } catch (error) {
        
    }
}



function render() {
    listEl.innerHTML = ''; 
    let hasVisibleItems = false;

    for (let i = 0; i < records.length; i++) {
        const rec = records[i];

       
        if (currentFilter === 'to_read' && rec.status !== 'to_read') continue;
        if (currentFilter === 'read' && rec.status !== 'read') continue;

        hasVisibleItems = true;

        
        const itemDiv = document.createElement('div');
        itemDiv.className = 'item';

        
        const titleSpan = document.createElement('span');
        titleSpan.className = 'item-title';
        titleSpan.textContent = rec.title;
        if (rec.status === 'read') {
            titleSpan.classList.add('read-text');
        }

        
        const statusBtn = document.createElement('button');
        if (rec.status === 'read') {
            statusBtn.textContent = 'В непрочитанные';
        } else {
            statusBtn.textContent = 'Прочитано';
        }
        statusBtn.onclick = function () {
            toggleStatus(rec.id);
        };

        
        const deleteBtn = document.createElement('button');
        deleteBtn.textContent = 'Удалить';
        deleteBtn.className = 'delete-btn';
        deleteBtn.onclick = function () {
            deleteRecord(rec.id);
        };

        
        itemDiv.appendChild(titleSpan);
        itemDiv.appendChild(statusBtn);
        itemDiv.appendChild(deleteBtn);
        listEl.appendChild(itemDiv);
    }

    
    if (!hasVisibleItems) {
        emptyMsgEl.style.display = 'block';
        if (records.length === 0) {
            emptyMsgEl.textContent = 'Список пуст. Добавьте первую запись!';
        } else {
            emptyMsgEl.textContent = 'В этом разделе нет записей.';
        }
    } else {
        emptyMsgEl.style.display = 'none';
    }

    
    for (let i = 0; i < filterBtns.length; i++) {
        if (filterBtns[i].dataset.filter === currentFilter) {
            filterBtns[i].classList.add('active');
        } else {
            filterBtns[i].classList.remove('active');
        }
    }
}

function addRecord() {
    const title = inputEl.value.trim();

    if (title === '') {
        alert('Название не может быть пустым!');
        return; 
    }

    const newRecord = {
        id: Date.now(), 
        title: title,
        status: 'to_read'
    };

    records.push(newRecord);
    saveRecords();

    inputEl.value = ''; 

    try {
        sessionStorage.removeItem(DRAFT_KEY);
    } catch (error) {}

    render();
}

function toggleStatus(id) {
    for (let i = 0; i < records.length; i++) {
        if (records[i].id === id) {
            // Меняем статус на противоположный
            if (records[i].status === 'read') {
                records[i].status = 'to_read';
            } else {
                records[i].status = 'read';
            }
            break;
        }
    }
    saveRecords();
    render();
}

function deleteRecord(id) {
    const newRecords = [];
    for (let i = 0; i < records.length; i++) {
        if (records[i].id !== id) {
            newRecords.push(records[i]);
        }
    }
    records = newRecords; 

    saveRecords();
    render();
}

function setFilter(filterName) {
    currentFilter = filterName;
    saveFilter();
    render();
}


addBtn.addEventListener('click', addRecord);

inputEl.addEventListener('input', function () {
    try {
        if (inputEl.value === '') {
            sessionStorage.removeItem(DRAFT_KEY);
        } else {
            sessionStorage.setItem(DRAFT_KEY, inputEl.value);
        }
    } catch (error) {}
});

for (let i = 0; i < filterBtns.length; i++) {
    filterBtns[i].addEventListener('click', function () {
        setFilter(this.dataset.filter);
    });
}

loadData();
render();