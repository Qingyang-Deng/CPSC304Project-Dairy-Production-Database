/*
 * These functions below are for various webpage functionalities. 
 * Each function serves to process data on the frontend:
 *      - Before sending requests to the backend.
 *      - After receiving responses from the backend.
 * 
 * To tailor them to your specific needs,
 * adjust or expand these functions to match both your 
 *   backend endpoints 
 * and 
 *   HTML structure.
 * 
 */

// This function checks the database connection and updates its status on the frontend.
async function checkDbConnection() {
    const statusElem = document.getElementById('dbStatus');
    const loadingGifElem = document.getElementById('loadingGif');

    const response = await fetch('/check-db-connection', {
        method: "GET"
    });

    // Hide the loading GIF once the response is received.
    loadingGifElem.style.display = 'none';
    // Display the statusElem's text in the placeholder.
    statusElem.style.display = 'inline';

    response.text()
    .then((text) => {
        statusElem.textContent = text;
    })
    .catch((error) => {
        statusElem.textContent = 'connection timed out';  // Adjust error handling if required.
    });
}

// Fetches data from the demotable and displays it.
async function fetchAndDisplayUsers() {
    const tableElement = document.getElementById('demotable');
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch('/demotable', {
        method: 'GET'
    });

    const responseData = await response.json();
    const demotableContent = responseData.data;

    // Always clear old, already fetched data before new fetching process.
    if (tableBody) {
        tableBody.innerHTML = '';
    }

    demotableContent.forEach(user => {
        const row = tableBody.insertRow();
        user.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });
}

// Fetches data from the ordertable and displays it.
async function fetchAndDisplayOrders() {
    const tableElement = document.getElementById('Ordertable');
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch('/ordertable', {
        method: 'GET'
    });

    const responseData = await response.json();
    const ordertableContent = responseData.data;

    // Always clear old, already fetched data before new fetching process.
    if (tableBody) {
        tableBody.innerHTML = '';
    }

    ordertableContent.forEach(user => {
        const row = tableBody.insertRow();
        user.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });
}

// This function resets or initializes the demotable.
async function resetDemotable() {
    const response = await fetch("/initiate-demotable", {
        method: 'POST'
    });
    const responseData = await response.json();

    if (responseData.success) {
        const messageElement = document.getElementById('resetResultMsg');
        messageElement.textContent = "demotable initiated successfully!";
        fetchTableData();
    } else {
        alert("Error initiating table!");
    }
}

// Inserts new records into the demotable.
async function insertProductManufact2table(event) {
    event.preventDefault();

    const dopValue = document.getElementById('insertDateOfProduction').value;
    const prodValue = parseInt(document.getElementById('insertProductionLineID').value);
    const edValue = document.getElementById('insertExpiryDate').value;

    const response = await fetch('/insert-productManufact2table', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            DateOfProduction: dopValue,
            ProductionLineID: prodValue,
            ExpiryDate:edValue,
        })
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('insertResultMsg');

    if (responseData.success) {
        messageElement.textContent = "Data inserted successfully!";
        fetchTableData();
    } else {
        messageElement.textContent = "Error:"+responseData.message;
    }
}

// Updates names in the demotable.
async function updateNameDemotable(event) {
    event.preventDefault();

    const oldNameValue = document.getElementById('updateOldName').value;
    const newNameValue = document.getElementById('updateNewName').value;

    const response = await fetch('/update-name-demotable', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            oldName: oldNameValue,
            newName: newNameValue
        })
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('updateNameResultMsg');

    if (responseData.success) {
        messageElement.textContent = "Name updated successfully!";
        fetchTableData();
    } else {
        messageElement.textContent = "Error updating name!";
    }
}

// Update the order form
async function updateOrderTable(event) {
    event.preventDefault();

    const tupleKeyValue = document.getElementById('orderNumberToUpdate').value;
    const newOrderStatusValue = document.getElementById('updateNewOrderStatus').value;
    const newAmountDueValue = document.getElementById('updateNewAmountDue').value;
    const newOrderDateValue = document.getElementById('updateNewOrderDate').value;
    const newCustomerIDValue = document.getElementById('updateNewCustomerID').value;
    const newDairyPorductSatisfactoryScoreValue = document.getElementById('updateNewDairyPorductSatisfactoryScore').value;
    const newMarketBusinessNumberValue = document.getElementById('updateNewBusinessNumber').value;

    const response = await fetch('/update-order-table', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            tupleKey: tupleKeyValue,
            newOrderStatus: newOrderStatusValue,
            newAmountDue: newAmountDueValue,
            newOrderDate: newOrderDateValue,
            newCustomerID: newCustomerIDValue,
            newDairyPorductSatisfactoryScore: newDairyPorductSatisfactoryScoreValue,
            newMarketBusinessNumber: newMarketBusinessNumberValue
        })
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('updateOrderResultMsg');
    if(messageElement) {
        messageElement.innerHTML = "";
    }

    // responseData.response.forEach(result => {
    //     if(result.success===false && result.error==="") {
    //         messageElement.innerHTML += "<br>" + result.attribute + " not updated!";
    //     } else if (result.success===false && result.error) {
    //         messageElement.innerHTML += "<br>Error in updating "+result.attribute+" with error message: " + result.error;
    //     } else {
    //         messageElement.innerHTML += "<br>" + result.attribute + " updated successfully!"
    //     }
    // });
    responseData.response.forEach(result => {
        if(result.success===false) {
            messageElement.innerHTML += "<br>" + result.error;
        } else {
            messageElement.innerHTML += "<br>" + result.attribute + " updated successfully!"
        }
    });
    fetchTableData();
}

// Project the selected attributes onto the Market table
async function projectMarketTable(event) {
    event.preventDefault();

    const selects = document.getElementById('attributesToProject').querySelectorAll('select');
    const attributesToProject = [];
    Array.from(selects).forEach(select => {
        const attri = select.value;
        if (attri != "Empty") {
            attributesToProject.push(attri);
        }
    })

    const tableElement = document.getElementById('projectMarketTable');
    const tableBody = tableElement.querySelector('tbody');
    const tableHead = tableElement.querySelector('thead');
    const message = document.getElementById('projectionMessage');

    const response = await fetch('/project-market-table', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            attributesToProject: attributesToProject
        })
    });

    const responseData = await response.json();
    const marketAttris = responseData.attris;
    const marketContent = responseData.content;
    const error = responseData.error;

    tableBody.innerHTML = '';
    tableHead.innerHTML = '';

    if (!marketAttris || !marketContent) {
        message.innerHTML=error;
        return;
    } else {
        message.innerHTML="Projection successfully done!";
    }

    const thead = tableHead.insertRow();
    marketAttris.forEach((obj) => {
        const cell = thead.insertCell();
        cell.textContent = obj.name;
    });

    marketContent.forEach(user => {
        const row = tableBody.insertRow();
        user.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });

}

async function deleteFromFarm(event) {
    event.preventDefault();

    const location = document.getElementById('LocationToDelete').value;
    const name = document.getElementById('NameToDelete').value;

    const response = await fetch('/delete-farm', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            Location:location,
            Name:name
        })
    });

    const responseData = await response.json();
    const messageElement = document.getElementById("deleteResultMsg");

    if (responseData.success) {
        messageElement.textContent="Farm deleted successfully!";
        document.getElementById('LocationToDelete').value = "";
        document.getElementById('NameToDelete').value = "";
        fetchTableData();
    } else {
        messageElement.textContent="Error:"+responseData.message;
    }
}

function collectConditions() {
    const conds = [];
    const con = document.querySelectorAll("#conditionsContainer .condition");

    con.forEach(div => {
        const attri = div.querySelector(".attribute").value;
        const opr = div.querySelector(".operator").value;
        const value = div.querySelector(".value").value;
        const andor = div.querySelector(".logic").value;

        conds.push({ attri,opr,value,andor });
    });

    return conds;
}

async function selectionOnFactory(event){
    // !!! not finished , adjust following the new UI
    // to deal with arbitrary number of clauses
    event.preventDefault();

    const conds = collectConditions();
    const message = document.getElementById("SelectionMsg");
    const tableElement = document.getElementById("selectionTableDisplay");
    const tableBody = tableElement.querySelector("tbody");
    tableBody.innerHTML='';

    try {
        const response = await fetch('/select-on-factory',{
            method: 'POST',
            headers: {
                'Content-Type':'application/json'
            },
            body: JSON.stringify({
                conds
            })
        });

        const responseData = await response.json();
        if (!responseData.success) {
            message.textContent="Error:"+responseData.message;
            return;
        }

        responseData.data.forEach(row => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td><td>${row[3]}</td><td>${row[4]}</td>`;
            tableBody.appendChild(tr);
        })
    } catch (err) {
        console.error("Error in fetch:",err);
        message.textContent = "Network or server error!";
    }
}

async function resetSelectionTable(event){
    // reset selection input to empty
}


// Join the Lab1 and Lab2 tables
async function joinTables(event) {
    event.preventDefault();

    const attriLab1 = document.getElementById('lab1ContactAttrs').value;
    const attriLab2 = document.getElementById('lab2LocationAttrs').value;

    if(!attriLab1 || !attriLab2) {
        alert("Please choose one attribute from each table!");
        return;
    }

    const tableElement = document.getElementById('jointTableDisplay');
    const tableBody = tableElement.querySelector('tbody');
    const tableHead = tableElement.querySelector('thead');

    const response = await fetch('/join-Lab1-And-Lab2', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            lab1Attri: attriLab1,
            lab2Attri: attriLab2
        })
    })

    const responseData = await response.json();
    const labAttris = responseData.attris;
    const labContent = responseData.content;

    tableBody.innerHTML = '';
    tableHead.innerHTML = '';

    if (!labAttris || !labContent) {
        alert("Error in joining the tables!");
        return;
    }

    const thead = tableHead.insertRow();
    labAttris.forEach((obj) => {
        const cell = thead.insertCell();
        cell.textContent = obj.name;
    });

    labContent.forEach(user => {
        const row = tableBody.insertRow();
        user.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });

}

// Show cattle with avg yield above overall avg 
async function showHighestAvgCattle() {
    const tableElement = document.getElementById('displayHighestCattleYield');
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch("/show-high-avg-yield-cattle", {
        method: 'GET'
    });

    const responseData = await response.json();
    const demotableContent = responseData.data;

    if (tableBody) {
        tableBody.innerHTML = '';
    }

    demotableContent.forEach(user => {
        const row = tableBody.insertRow();
        user.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });

}

// Show brands that offer every type of dairy product
async function showBrandsAllDairy() {
    const tableElement = document.getElementById('displayBrandsAllType');
    const tableBody = tableElement.querySelector('tbody');

    const response = await fetch("/show-brands-all-dairy", {
        method: 'GET'
    });

    const responseData = await response.json();
    const demotableContent = responseData.data;

    if (tableBody) {
        tableBody.innerHTML = '';
    }

    demotableContent.forEach(user => {
        const row = tableBody.insertRow();
        user.forEach((field, index) => {
            const cell = row.insertCell(index);
            cell.textContent = field;
        });
    });
}

async function aggregateGroupBy() {
    const message = document.getElementById("GroupByMsg");
    const tableElement = document.getElementById("aggregationResultDairy");
    const tableBody = tableElement.querySelector('tbody');
    tableBody.innerHTML = '';

    try{
        const response = await fetch("/aggregate-dairy",{
            method:'POST'
        });

        const responseData = await response.json();
        if (!responseData.success) {
            message.textContent=responseData.message;
            return;
        }

        responseData.data.forEach(row => {
            const tr = document.createElement('tr');
            tr.innerHTML=`<td>${row[0]}</td><td>${row[1]}</td><td>${row[2]}</td>`;
            tableBody.appendChild(tr);
        })
    } catch(err) {
        console.error("Error in fetch:",err);
        message.textContent= "Network or server error!";
    }
}

async function aggregateHavingBadMarket() {
    const message = document.getElementById("FindingResultMsg");
    const tableElement = document.getElementById("badMarket");
    const tableBody = tableElement.querySelector("tbody");
    tableBody.innerHTML='';

    try {
        const response = await fetch("/aggregate-order-place-make",{
            method:'POST'
        });
        console.log("status:", response.status);

        const responseData = await response.json();
        if (!responseData.success) {
            message.textContent="Error:"+responseData.message;
            return;
        }

        console.log("responseData:", responseData);
        responseData.data.forEach(row => {
            const tr = document.createElement('tr');
            tr.innerHTML=`<td>${row[0]}</td><td>${row[1]}</td>`;
            tableBody.appendChild(tr);
    })
    } catch(err) {
        console.error("Error in fetch:",err);
        message.textContent= "Network or server error!";
    }
}


// Counts rows in the demotable.
// Modify the function accordingly if using different aggregate functions or procedures.
async function countDemotable() {
    const response = await fetch("/count-demotable", {
        method: 'GET'
    });

    const responseData = await response.json();
    const messageElement = document.getElementById('countResultMsg');

    if (responseData.success) {
        const tupleCount = responseData.count;
        messageElement.textContent = `The number of tuples in demotable: ${tupleCount}`;
    } else {
        alert("Error in count demotable!");
    }
}

// add condition input div when the user clik the addCondition button
async function addConditionToContainer(event) {
    event.preventDefault();

    const container = document.getElementById("conditionsContainer");
    const newRows = createNewRows();
    container.appendChild(newRows);
}

async function resetSelectionTable() {
    const tableElement = document.getElementById("selectionTableDisplay");
    const tableBody = tableElement.querySelector('tbody');
    tableBody.innerHTML='';

    allInputs.forEach(el => {
        if (el.tagName === "SELECT") {
            el.selectedIndex = 0;
        } else if (el.tagName === "INPUT") {
            el.value = "";
        }
    });
}

async function showTable(tname) {
    fetchTableData();
    const tid = tname+"Display";
    const tableElement = document.getElementById(tid);
    const tbody = tableElement.querySelector('tbody');
    tbody.innerHTML='';

    const response = await fetch("/show-table",{
        method:'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            TableName: tname,
        })
    });

    const responseData = await response.json();
    responseData.data.forEach(row => {
        const tr = document.createElement('tr');
        row.forEach(cell => {
            const td = document.createElement('td');
            td.textContent = cell;
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    })

}

function createNewRows() {

    const div = document.createElement('div');
    div.className="condition";

    const attrilabel = document.createElement('label');
    attrilabel.textContent="Attribute:";

    const attri = document.createElement('select');
    attri.className = "attribute";
    attrilabel.setAttribute("for", attri.id);
    attri.innerHTML = `<option value="">-- Select Attribute --</option>
                    <option value="Name"> Name </option>
                    <option value="Location"> Location </option>
                    <option value="Brand"> Owner </option>
                    <option value="MilkSterilizationMethod"> MilkSterilizationMethod </option>
                    <option value="NumberOfMachine"> NumberOfMachine </option>`;


    const oprlabel = document.createElement('label');
    oprlabel.textContent = "Operator:";

    const opr = document.createElement('select');
    opr.className = "operator";
    oprlabel.setAttribute("for", opr.id);
    opr.innerHTML =  `<option value="">-- Operator --</option>
                    <option value="=">=</option>
                    <option value=">">&gt;</option>
                    <option value="<">&lt;</option>`;


    const vallabel = document.createElement('label');
    vallabel.textContent="Value:";
    const val = document.createElement("input");
    val.className = "value";
    val.type = "text";
    val.placeholder = "Enter value";
    val.required = true;
    vallabel.setAttribute("for", val.id);

    const andor = document.createElement('select');
    andor.className='logic';
    andor.innerHTML = `<option value="AND">AND</option>
                    <option value="OR">OR</option>`;

    const remove = document.createElement('button');
    remove.className = "remove";
    remove.textContent = "Remove";    
    remove.type = "button";
    remove.addEventListener("click", function() {
    div.remove();
    });   

    div.appendChild(attrilabel);
    div.appendChild(attri);
    div.appendChild(oprlabel);
    div.appendChild(opr);
    div.appendChild(vallabel);
    div.appendChild(val);
    div.appendChild(andor);
    div.appendChild(remove);

    return div;
}

// ---------------------------------------------------------------
// Initializes the webpage functionalities.
// Add or remove event listeners based on the desired functionalities.
window.onload = function() {
    checkDbConnection();
    fetchTableData();
    // document.getElementById("resetDemotable").addEventListener("click", resetDemotable);
    // document.getElementById('insertProduct_Manufact2').addEventListener("submit",insertProductManufact2table);
    // document.getElementById("updataNameDemotable").addEventListener("submit", updateNameDemotable);
    // document.getElementById("countDemotable").addEventListener("click", countDemotable);

    document.getElementById('insertProduct_Manufact2').addEventListener("submit",insertProductManufact2table);
    document.getElementById('showPM2').addEventListener('click',() => {showTable("Product_Manufact2")});
    document.getElementById("showFarm").addEventListener('click',() => {showTable("Farm")});
    document.getElementById("updateOrder").addEventListener("submit", updateOrderTable);
    document.getElementById("submitProjection").addEventListener("click", projectMarketTable);
    document.getElementById("submitJoin").addEventListener("click", joinTables);
    document.getElementById("showHighestCattleYield").addEventListener("click", showHighestAvgCattle);
    document.getElementById("showBrandsAllType").addEventListener("click", showBrandsAllDairy);
    document.getElementById("deleteFarmForm").addEventListener("submit",deleteFromFarm);
    document.getElementById("selectionForm").addEventListener("submit",selectionOnFactory);
    document.getElementById("selectionForm").addEventListener("reset",resetSelectionTable);//*
    document.getElementById("addCondition").addEventListener("click",addConditionToContainer);
    document.getElementById("displayMarketbn").addEventListener("click",aggregateHavingBadMarket);
    document.getElementById("countbn").addEventListener("click",aggregateGroupBy);
};

// General function to refresh the displayed table data. 
// You can invoke this after any table-modifying operation to keep consistency.
function fetchTableData() {
    fetchAndDisplayUsers();
    fetchAndDisplayOrders();
}
