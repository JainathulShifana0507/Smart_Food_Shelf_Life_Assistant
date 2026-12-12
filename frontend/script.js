
// ==========================================
// FRESHWISE - SMART FOOD SHELF-LIFE ASSISTANT
// Frontend JavaScript
// ==========================================

// Store food items temporarily in the browser.
// Later, Flask and SQLite will handle permanent storage.

// Flask backend address
const API_BASE_URL = "http://127.0.0.1:5000";

let foodItems = [];

let freshnessChart = null;
let analyticsChart = null;



// ==========================================
// 1. PAGE NAVIGATION
// ==========================================

function showPage(pageId) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    const selectedLink = document.querySelector(
        `.nav-link[data-page="${pageId}"]`
    );

    if (selectedLink) {
        selectedLink.classList.add("active");
    }

    const titles = {
        dashboard: "Dashboard",
        "add-food": "Add Food",
        inventory: "Food Inventory",
        predictions: "Freshness Predictions",
        recommendations: "Storage Recommendations",
        notifications: "Expiry Notifications",
        analytics: "Food Analytics"
    };

    document.getElementById("page-title").textContent =
        titles[pageId] || "Dashboard";
}


document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function(event) {

        event.preventDefault();

        const pageId = this.dataset.page;

        showPage(pageId);

    });

});


// ==========================================
// 2. FOOD SHELF-LIFE REFERENCE
// ==========================================

// Approximate reference durations for demonstration.
// Actual shelf life varies with food condition,
// packaging, handling and storage temperature.

const shelfLifeReference = {

    "Milk": { days: 7, category: "Dairy" },
    "Curd": { days: 7, category: "Dairy" },
    "Cheese": { days: 14, category: "Dairy" },
    "Butter": { days: 30, category: "Dairy" },

    "Apple": { days: 21, category: "Fruits" },
    "Banana": { days: 5, category: "Fruits" },
    "Orange": { days: 14, category: "Fruits" },
    "Grapes": { days: 7, category: "Fruits" },

    "Carrot": { days: 14, category: "Vegetables" },
    "Tomato": { days: 7, category: "Vegetables" },
    "Potato": { days: 30, category: "Vegetables" },
    "Spinach": { days: 5, category: "Vegetables" },

    "Chicken": { days: 2, category: "Meat" },
    "Fish": { days: 2, category: "Meat" },

    "Bread": { days: 5, category: "Bakery" },

    "Other": { days: 5, category: "Other" }

};

// ==========================================
// 3. DATE CALCULATION
// ==========================================

function formatDateLocal(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parseDateLocal(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(year, month - 1, day);
}

function getDateDifference(startDate, endDate) {
    const [sy, sm, sd] = startDate.split("-").map(Number);
    const [ey, em, ed] = endDate.split("-").map(Number);

    const start = Date.UTC(sy, sm - 1, sd);
    const end = Date.UTC(ey, em - 1, ed);

    return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

function getTodayDateString() {
    return formatDateLocal(new Date());
}


// ==========================================
// 4. FRESHNESS ANALYSIS
// ==========================================

function analyseFood(food) {
    const purchaseDate = parseDateLocal(food.purchaseDate);

    let expiryDate;
    let estimated = false;

    if (food.expiryDate) {
        expiryDate = parseDateLocal(food.expiryDate);
    } else {
        const reference =
            shelfLifeReference[food.name] ||
            shelfLifeReference["Other"];

        expiryDate = new Date(
            purchaseDate.getFullYear(),
            purchaseDate.getMonth(),
            purchaseDate.getDate()
        );

        expiryDate.setDate(
            expiryDate.getDate() + reference.days
        );

        estimated = true;
    }

    const remainingDays = getDateDifference(
        getTodayDateString(),
        formatDateLocal(expiryDate)
    );

    let freshness;

    if (remainingDays < 0) {
        freshness = "Expired";
    } else if (remainingDays <= 2) {
        freshness = "Expiring Soon";
    } else {
        freshness = "Fresh";
    }

   
let analysisMessage;

if (freshness === "Expired") {
    analysisMessage = "The entered or estimated expiry date has passed.";
} else if (freshness === "Expiring Soon") {
    analysisMessage = "This food is approaching its expiry date. Check it and plan to use it soon.";
} else {
    analysisMessage = "The entered or estimated expiry date is more than two days away.";
}

return {
    remainingDays,
    freshness,
    expiryDate,
    estimated,
    analysisMessage
};
 
}



// ==========================================
// 5. STORAGE RECOMMENDATIONS
// ==========================================

function getRecommendation(food) {

    const storage = food.storageType;

    const temperature = Number(food.temperature);

    let recommendation = "";

    if (food.category === "Dairy") {

        recommendation =
            "Keep dairy products refrigerated, follow the package instructions and avoid leaving them at room temperature.";

    } else if (food.category === "Fruits") {

        recommendation =
            "Store fruits according to their individual requirements. Keep cut fruits refrigerated.";

    } else if (food.category === "Vegetables") {

        recommendation =
            "Store vegetables in suitable refrigerator compartments. Keep them clean and dry as appropriate.";

    } else if (food.category === "Meat") {

        recommendation =
            "Keep meat refrigerated or frozen promptly. Follow safe handling and cooking guidance.";

    } else if (food.category === "Bakery") {

        recommendation =
            "Keep bakery products in clean, dry, airtight packaging. Follow package storage instructions.";

    } else {

        recommendation =
            "Follow the food label's storage instructions and use clean, suitable packaging.";

    }

    if (
        storage === "Room Temperature" &&
        (food.category === "Dairy" || food.category === "Meat")
    ) {

        recommendation +=
            " Attention: this food generally requires refrigeration or freezing. Move it to appropriate cold storage promptly if it has been left out.";

    }

    if (temperature > 5 && storage === "Refrigerator") {

        recommendation +=
            " Your entered refrigerator temperature is above the commonly recommended 4°C target. Check and adjust the refrigerator temperature.";

    }

    if (storage === "Freezer") {

        recommendation +=
            " Keep the freezer at approximately -18°C and avoid repeated thawing and refreezing.";

    }

    return recommendation;

}

// ==========================================
// CONNECT FRONTEND WITH FLASK BACKEND
// ==========================================

// Convert database records into frontend format
function convertFoodRecord(record) {

    const food = {
        id: record.id,
        name: record.food_name,
        category: record.category,
        purchaseDate: record.purchase_date,
        expiryDate: record.expiry_date,
        storageType: record.storage_type,
        temperature: record.temperature,
        humidity: record.humidity,
        packaging: record.packaging,
        recommendation: record.recommendation
    };

    // Recalculate freshness using the current date
    const analysis = analyseFood(food);

    food.remainingDays = analysis.remainingDays;
    food.freshness = analysis.freshness;
    food.estimatedExpiry = false;

    return food;
}


// Load saved food records from SQLite
async function loadFoodItems() {

    try {

        const response = await fetch(`${API_BASE_URL}/api/foods`);

        if (!response.ok) {
            throw new Error("Unable to load food records.");
        }

        const records = await response.json();

        foodItems = records.map(convertFoodRecord);

        updateDashboard();
        renderInventory();
        renderPredictions();
        renderRecommendations();
        renderNotifications();
        updateCharts();

        console.log("Food records loaded from SQLite!");

    } catch (error) {

        console.error("Backend connection error:", error);

        alert(
            "Could not connect to FreshWise backend. " +
            "Please make sure Flask is running."
        );

    }
}



 // ==========================================
 // 6. ADD FOOD FORM - FLASK INTEGRATION
 // ==========================================

const foodForm = document.getElementById("food-form");

let editingFoodId = null;

const submitButton = foodForm.querySelector(
    'button[type="submit"]'
);


// EDIT FOOD

function editFood(foodId) {

    const food = foodItems.find(
        item => item.id === foodId
    );

    if (!food) {
        alert("Food item not found.");
        return;
    }

    editingFoodId = foodId;

    document.getElementById("food-name").value = food.name;
    document.getElementById("food-category").value = food.category;
    document.getElementById("purchase-date").value = food.purchaseDate;
    document.getElementById("expiry-date").value = food.expiryDate;
    document.getElementById("storage-type").value = food.storageType;
    document.getElementById("temperature").value = food.temperature ?? "";
    document.getElementById("humidity").value = food.humidity ?? "";
    document.getElementById("packaging").value = food.packaging;

    submitButton.textContent = "Update Food";

    showPage("add-food");
}


// RESET EDIT MODE WHEN FORM IS CLEARED

foodForm.addEventListener("reset", function() {

    editingFoodId = null;

    submitButton.textContent = "Analyse & Save Food →";

});


// ADD OR UPDATE FOOD

foodForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const food = {

        name: document.getElementById("food-name").value.trim(),

        category: document.getElementById("food-category").value,

        purchaseDate: document.getElementById("purchase-date").value,

        expiryDate: document.getElementById("expiry-date").value,

        storageType: document.getElementById("storage-type").value,

        temperature: document.getElementById("temperature").value,

        humidity: document.getElementById("humidity").value,

        packaging: document.getElementById("packaging").value

    };


    if (food.purchaseDate > new Date().toISOString().split("T")[0]) {

        alert("Purchase date cannot be in the future.");
        return;

    }


    if (food.expiryDate && food.expiryDate < food.purchaseDate) {

        alert("Expiry date cannot be before purchase date.");
        return;

    }


    const analysis = analyseFood(food);

    food.remainingDays = analysis.remainingDays;

    food.freshness = analysis.freshness;

    food.recommendation = getRecommendation(food);

    food.estimatedExpiry = analysis.estimated;


    const savedExpiryDate = food.expiryDate ||
        [
            analysis.expiryDate.getFullYear(),
            String(analysis.expiryDate.getMonth() + 1).padStart(2, "0"),
            String(analysis.expiryDate.getDate()).padStart(2, "0")
        ].join("-");


    const foodData = {

        food_name: food.name,

        category: food.category,

        purchase_date: food.purchaseDate,

        expiry_date: savedExpiryDate,

        storage_type: food.storageType,

        temperature: food.temperature === ""
            ? null : Number(food.temperature),

        humidity: food.humidity === ""
            ? null : Number(food.humidity),

        packaging: food.packaging,

        remaining_days: food.remainingDays,

        freshness_status: food.freshness,

        recommendation: food.recommendation

    };


    try {

        const isEditing = editingFoodId !== null;

        const url = isEditing
            ? `${API_BASE_URL}/api/foods/${editingFoodId}`
            : `${API_BASE_URL}/api/foods`;

        const response = await fetch(url, {

            method: isEditing ? "PUT" : "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(foodData)

        });


        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.error || "Unable to save food."
            );

        }


        const savedId = isEditing
            ? editingFoodId
            : result.food_id;

        food.id = savedId;

        food.expiryDate = savedExpiryDate;


        await loadFoodItems();

        const savedFood = foodItems.find(
            item => item.id === savedId
        );

        if (savedFood) {
            displayResult(savedFood);
        }


        foodForm.reset();

        editingFoodId = null;

        submitButton.textContent = "Analyse & Save Food →";


        document.getElementById("prediction-result").hidden = false;

        document.getElementById("prediction-result").scrollIntoView({

            behavior: "smooth",

            block: "center"

        });


        alert(
            isEditing
                ? "Food updated successfully!"
                : "Food saved successfully in FreshWise database!"
        );


    } catch (error) {

        console.error("Food saving error:", error);

        alert("Could not save food: " + error.message);

    }

});


// ==========================================
// END OF SECTION 6
// ==========================================


 // ==========================================
 // 7. DISPLAY FOOD ANALYSIS
 // ==========================================

function displayResult(food) {

    const result = document.getElementById("prediction-result");
    const analysis = analyseFood(food);

    let statusClass = "status-fresh";

    if (food.freshness === "Expiring Soon") {
        statusClass = "status-warning";
    } else if (food.freshness === "Expired") {
        statusClass = "status-expired";
    }

    let remainingText;

    if (analysis.remainingDays < 0) {
        remainingText =
            Math.abs(analysis.remainingDays) + " days past the entered expiry date";
    } else {
        remainingText =
            analysis.remainingDays + " days until the entered or estimated expiry date";
    }

    document.getElementById("result-content").innerHTML = `

        <div class="result-details">

            <h2>${escapeHTML(food.name)}</h2>

            <p>Freshness status:
                <span class="status-badge ${statusClass}">
                    ${escapeHTML(food.freshness)}
                </span>
            </p>

            <p><strong>Analysis:</strong>
                ${escapeHTML(analysis.analysisMessage)}
            </p>

            <p><strong>Estimated remaining time:</strong>
                ${remainingText}
            </p>

            <p><strong>Expiry date:</strong>
                ${analysis.expiryDate.toLocaleDateString()}
            </p>

            <p><strong>Storage:</strong>
                ${escapeHTML(food.storageType)}
            </p>

            <p><strong>Storage recommendation:</strong>
                ${escapeHTML(food.recommendation)}
            </p>

            <p class="disclaimer">
                ${analysis.estimated
                    ? "The expiry date is an approximate reference estimate, not a validated shelf-life prediction."
                    : "The result is based on the expiry date you entered. It does not verify food safety."
                }
                Always inspect food appropriately and follow package instructions.
            </p>

        </div>

    `;

    result.hidden = false;

}


// ==========================================
// 8. PREVENT HTML INJECTION
// ==========================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


// ==========================================
// 9. DASHBOARD STATISTICS
// ==========================================

function updateDashboard() {

    const total = foodItems.length;

    const fresh = foodItems.filter(
        item => item.freshness === "Fresh"
    ).length;

    const expiring = foodItems.filter(
        item => item.freshness === "Expiring Soon"
    ).length;

    const expired = foodItems.filter(
        item => item.freshness === "Expired"
    ).length;


    document.getElementById("total-items").textContent = total;

    document.getElementById("fresh-items").textContent = fresh;

    document.getElementById("expiring-items").textContent = expiring;

    document.getElementById("expired-items").textContent = expired;


    const recentList = document.getElementById("recent-food-list");

    if (total === 0) {

        recentList.innerHTML = `
            <span>🍃</span>
            <h3>No food items yet</h3>
            <p>Add your first food item to get started.</p>
        `;

        return;

    }


    recentList.innerHTML = foodItems.slice(-4).reverse().map(food => `

        <div class="food-row">

            <strong>${escapeHTML(food.name)}</strong>

            <span class="status-badge ${
                food.freshness === "Fresh"
                    ? "status-fresh"
                    : food.freshness === "Expired"
                    ? "status-expired"
                    : "status-warning"
            }">
                ${food.freshness}
            </span>

        </div>

    `).join("");

}



 // ==========================================
 // 10. INVENTORY TABLE
 // ==========================================

function renderInventory() {

    const table = document.getElementById("inventory-table");

    if (foodItems.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6" class="table-empty">
                    No food items added yet.
                </td>
            </tr>
        `;

        return;
    }

    table.innerHTML = foodItems.map(food => `

        <tr>

            <td><strong>${escapeHTML(food.name)}</strong></td>

            <td>${escapeHTML(food.category)}</td>

            <td>${food.purchaseDate}</td>

            <td>${escapeHTML(food.storageType)}</td>

            <td>
                <span class="status-badge ${
                    food.freshness === "Fresh"
                        ? "status-fresh"
                        : food.freshness === "Expired"
                        ? "status-expired"
                        : "status-warning"
                }">
                    ${escapeHTML(food.freshness)}
                </span>
            </td>

            <td>
                <button onclick="editFood(${food.id})">
                    Edit
                </button>

                <button onclick="deleteFood(${food.id})">
                    Delete
                </button>
            </td>

        </tr>

    `).join("");
}

// ==========================================
// 11. PREDICTIONS PAGE
// ==========================================

function renderPredictions() {

    const container = document.getElementById("prediction-list");

    if (foodItems.length === 0) {

        container.innerHTML = `
            <span>◉</span>
            <h3>No predictions available</h3>
            <p>Add food items to view their analysis.</p>
        `;

        return;

    }

    container.innerHTML = foodItems.map(food => {

        let remainingText;

        if (food.remainingDays < 0) {

            remainingText =
                `Expired ${Math.abs(food.remainingDays)} days ago`;

        } else if (food.remainingDays === 0) {

            remainingText = "Expires today";

        } else {

            remainingText =
                `${food.remainingDays} days remaining`;

        }

        return `

            <div class="food-row">

                <div>
                    <strong>${escapeHTML(food.name)}</strong>
                    <p>${remainingText}</p>
                </div>

                <span class="status-badge ${
                    food.freshness === "Fresh"
                        ? "status-fresh"
                        : food.freshness === "Expired"
                        ? "status-expired"
                        : "status-warning"
                }">
                    ${escapeHTML(food.freshness)}
                </span>

            </div>

        `;

    }).join("");

}

// ==========================================
// 12. RECOMMENDATIONS PAGE
// ==========================================

function renderRecommendations() {

    const container = document.getElementById("recommendation-list");

    if (foodItems.length === 0) {

        container.innerHTML = `
            <div class="panel empty-state">
                <span>✦</span>
                <h3>No recommendations yet</h3>
                <p>Add food items to receive storage suggestions.</p>
            </div>
        `;

        return;

    }


    container.innerHTML = foodItems.map(food => `

        <div class="panel">

            <h3>🌿 ${escapeHTML(food.name)}</h3>

            <p>${escapeHTML(food.recommendation)}</p>

        </div>

    `).join("");

}


// ==========================================
// 13. EXPIRY NOTIFICATIONS
// ==========================================

function renderNotifications() {

    const container = document.getElementById("notification-list");

    const alerts = foodItems.filter(
        food => food.freshness !== "Fresh"
    );


    if (alerts.length === 0) {

        container.innerHTML = `
            <span>♧</span>
            <h3>No notifications</h3>
            <p>Your food alerts will appear here.</p>
        `;

        return;

    }


    container.innerHTML = alerts.map(food => `

        <div class="food-row">

            <div>
                <strong>${escapeHTML(food.name)}</strong>
                <p>${
                    food.freshness === "Expired"
                        ? "Past its entered or estimated expiry date."
                        : "Expiry date is approaching."
                }</p>
            </div>

            <span class="status-badge ${
                food.freshness === "Expired"
                    ? "status-expired"
                    : "status-warning"
            }">
                ${food.freshness}
            </span>

        </div>

    `).join("");

}


// ==========================================
// 14. CHARTS
// ==========================================

function updateCharts() {

    const counts = {

        fresh: foodItems.filter(
            item => item.freshness === "Fresh"
        ).length,

        expiring: foodItems.filter(
            item => item.freshness === "Expiring Soon"
        ).length,

        expired: foodItems.filter(
            item => item.freshness === "Expired"
        ).length

    };


    const chartData = [
        counts.fresh,
        counts.expiring,
        counts.expired
    ];


    const freshnessCanvas = document.getElementById("freshnessChart");

    if (freshnessCanvas) {

        if (freshnessChart) {

            freshnessChart.destroy();

        }

        freshnessChart = new Chart(freshnessCanvas, {

            type: "doughnut",

            data: {

                labels: ["Fresh", "Expiring Soon", "Expired"],

                datasets: [{

                    data: chartData,

                    backgroundColor: [
                        "#21865b",
                        "#e99a38",
                        "#df6262"
                    ],

                    borderWidth: 0

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {

                        position: "bottom"

                    }

                }

            }

        });

    }


    const analyticsCanvas = document.getElementById("analyticsChart");

    if (analyticsCanvas) {

        if (analyticsChart) {

            analyticsChart.destroy();

        }

        analyticsChart = new Chart(analyticsCanvas, {

            type: "bar",

            data: {

                labels: ["Fresh", "Expiring Soon", "Expired"],

                datasets: [{

                    label: "Food Items",

                    data: chartData,

                    backgroundColor: [
                        "#21865b",
                        "#e99a38",
                        "#df6262"
                    ],

                    borderRadius: 7

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                scales: {

                    y: {

                        beginAtZero: true,

                        ticks: {

                            precision: 0

                        }

                    }

                }

            }

        });

    }
}

// ==========================================
// 14(i). DELETE FOOD
// ==========================================

async function deleteFood(foodId) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this food item?"
    );

    if (!confirmDelete) {
        return;
    }

    try {

        const response = await fetch(
            `http://127.0.0.1:5000/api/foods/${foodId}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Unable to delete food.");
            return;
        }

        alert("Food deleted successfully!");

        await loadFoodItems();

    } catch (error) {

        console.error("Delete error:", error);
        alert("Could not connect to the server.");

    }

}



// ==========================================
// 15. INITIALISE APPLICATION
// ==========================================

function initialiseApplication() {

    showPage("dashboard");

    loadFoodItems();

}


// Start the application

initialiseApplication();   