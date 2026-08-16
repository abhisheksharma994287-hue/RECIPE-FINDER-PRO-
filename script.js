// DOM ELEMENTS

const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const mealsContainer = document.getElementById("meals");
const resultHeading = document.getElementById("result-heading");
const errorContainer = document.getElementById("error-container");
const mealDetails = document.getElementById("meal-details");
const mealDetailsContent = document.querySelector(".meal-details-content");
const backBtn = document.getElementById("back-btn");

// API

const BASE_URL = "https://www.themealdb.com/api/json/v1/1/";
const SEARCH_URL = `${BASE_URL}search.php?s=`;
const LOOKUP_URL = `${BASE_URL}lookup.php?i=`;

// EVENTS

searchBtn.addEventListener("click", searchMeals);

searchInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        searchMeals();
    }
});

mealsContainer.addEventListener("click", handleMealClick);

backBtn.addEventListener("click", () => {
    mealDetails.classList.add("hidden");
});

// SEARCH MEALS

async function searchMeals() {

    const searchTerm = searchInput.value.trim();

    if (searchTerm === "") {

        errorContainer.textContent = "Please enter a meal name.";

        errorContainer.classList.remove("hidden");

        mealsContainer.innerHTML = "";

        resultHeading.textContent = "";

        return;
    }

    try {

        errorContainer.classList.add("hidden");

        resultHeading.textContent = `Searching for "${searchTerm}"...`;

        mealsContainer.innerHTML = "";

        const response = await fetch(`${SEARCH_URL}${searchTerm}`);

        const data = await response.json();

        if (!data.meals) {

            resultHeading.textContent = "";

            errorContainer.textContent = "No recipes found.";

            errorContainer.classList.remove("hidden");

            return;
        }

        resultHeading.textContent = `Search Results (${data.meals.length})`;

        displayMeals(data.meals);

        searchInput.value = "";

    } catch (error) {

        resultHeading.textContent = "";

        errorContainer.textContent =
            "Something went wrong. Please try again.";

        errorContainer.classList.remove("hidden");
    }
}

// DISPLAY MEALS

function displayMeals(meals) {

    mealsContainer.innerHTML = "";

    meals.forEach(meal => {
        mealsContainer.innerHTML += `
        
        <div class="meal" data-meal-id="${meal.idMeal}">
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
            <div class="meal-info">
                <h3 class="meal-title">${meal.strMeal}</h3>
                <div class="meal-category">${meal.strCategory}</div>
        
            </div>
        </div>
        
        `;
    });
}

// HANDLE MEAL CLICK

async function handleMealClick(e) {

    const mealCard = e.target.closest(".meal");

    if (!mealCard) return;

    const mealId = mealCard.dataset.mealId;

    try {

        const response = await fetch(`${LOOKUP_URL}${mealId}`);
        const data = await response.json();

        if (!data.meals) return;

        const meal = data.meals[0];

        showMealDetails(meal);

    } catch (error) {

        errorContainer.textContent = "Could not load recipe details.";
        errorContainer.classList.remove("hidden");

    }
}

// SHOW MEAL DETAILS

function showMealDetails(meal) {
    let ingredients = "";

    for (let i = 1; i <= 20; i++) {

        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];

        if (ingredient && ingredient.trim() !== "") {

            ingredients += `
                <li>
                    <i class="fas fa-check-circle"></i>
                    ${measure} ${ingredient}
                </li>
            `;
        }
    }
    mealDetailsContent.innerHTML = `
    
        <img
            class="meal-details-img"
            src="${meal.strMealThumb}"
            alt="${meal.strMeal}"
        >

        <h2 class="meal-details-title">
            ${meal.strMeal}
        </h2>

        <div class="meal-details-category">
            <span>${meal.strCategory}</span>
        </div>

        <div class="meal-details-instructions">

            <h3>Instructions</h3>

            <p>${meal.strInstructions}</p>
        </div>

        <h3>Ingredients</h3>
        <ul class="ingredients-list">
            ${ingredients}
        </ul>

        ${
            meal.strYoutube
                ? `
                <a
                    class="youtube-link"
                    href="${meal.strYoutube}"
                    target="_blank"
                >
                    <i class="fab fa-youtube"></i>
                    Watch on YouTube
                </a>
                `
                : ""
        }
    `;
    mealDetails.classList.remove("hidden");
    mealDetails.scrollIntoView({
        behavior: "smooth"
    });
}