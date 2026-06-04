// State and Storage Key Setup
const DAILY_TRACKER_KEY = 'aurafit_daily_tracker';
const MEALS_KEY = 'aurafit_logged_meals';

// Initial Defaults
const trackerDefaults = {
    steps: 0,
    water: 0,
    minutes: 0,
    targetSteps: 10000,
    targetWater: 3000,
    targetMinutes: 60
};

// Global Initialization
document.addEventListener('DOMContentLoaded', () => {
    initActivityTracker();
    initBMICalculator();
    initWorkoutsFilter();
    initWorkoutsModal();
    initMacroCalculator();
    initMealLogger();
});

/* ==========================================================================
   1. DAILY ACTIVITY TRACKER
   ========================================================================== */
function initActivityTracker() {
    const form = document.getElementById('activity-form');
    if (!form) return;

    // Load saved metrics
    let data = JSON.parse(localStorage.getItem(DAILY_TRACKER_KEY));
    if (!data) {
        data = { ...trackerDefaults };
        localStorage.setItem(DAILY_TRACKER_KEY, JSON.stringify(data));
    }

    updateTrackerUI(data);

    // Form Submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const stepsVal = parseInt(document.getElementById('step-input').value) || 0;
        const waterVal = parseInt(document.getElementById('water-input').value) || 0;
        const minVal = parseInt(document.getElementById('minutes-input').value) || 0;

        data.steps += stepsVal;
        data.water += waterVal;
        data.minutes += minVal;

        localStorage.setItem(DAILY_TRACKER_KEY, JSON.stringify(data));
        updateTrackerUI(data);
        form.reset();
    });
}

function updateTrackerUI(data) {
    const displaySteps = document.getElementById('display-steps');
    const displayWater = document.getElementById('display-water');
    const displayMinutes = document.getElementById('display-minutes');

    const stepsProgress = document.getElementById('steps-progress');
    const waterProgress = document.getElementById('water-progress');
    const minutesProgress = document.getElementById('minutes-progress');
    
    // Overall Calorie Burn Estimator (dashboard visual widget)
    const todayBurnProgress = document.getElementById('today-burn-progress');
    const targetCalories = document.getElementById('target-calories');

    if (displaySteps) displaySteps.textContent = `${data.steps.toLocaleString()} / ${data.targetSteps.toLocaleString()}`;
    if (displayWater) displayWater.textContent = `${data.water.toLocaleString()} / ${data.targetWater.toLocaleString()} ml`;
    if (displayMinutes) displayMinutes.textContent = `${data.minutes} / ${data.targetMinutes} mins`;

    // Percentages
    const stepsPercent = Math.min((data.steps / data.targetSteps) * 100, 100);
    const waterPercent = Math.min((data.water / data.targetWater) * 100, 100);
    const minutesPercent = Math.min((data.minutes / data.targetMinutes) * 100, 100);

    if (stepsProgress) stepsProgress.style.width = `${stepsPercent}%`;
    if (waterProgress) waterProgress.style.width = `${waterPercent}%`;
    if (minutesProgress) minutesProgress.style.width = `${minutesPercent}%`;

    // Dynamic Calorie calculation: steps * 0.04 + active minutes * 6.5
    const calBurned = Math.round((data.steps * 0.04) + (data.minutes * 6.5));
    if (targetCalories) targetCalories.textContent = calBurned;
    if (todayBurnProgress) {
        const calPercent = Math.min((calBurned / 650) * 100, 100);
        todayBurnProgress.style.width = `${calPercent}%`;
    }
}

/* ==========================================================================
   2. BMI CALCULATOR
   ========================================================================== */
function initBMICalculator() {
    const btn = document.getElementById('btn-calc-bmi');
    if (!btn) return;

    btn.addEventListener('click', () => {
        const weight = parseFloat(document.getElementById('bmi-weight').value);
        const heightCm = parseFloat(document.getElementById('bmi-height').value);
        const resultBox = document.getElementById('bmi-result-box');
        const bmiValue = document.getElementById('bmi-value');
        const bmiCategory = document.getElementById('bmi-category');
        const bmiDesc = document.getElementById('bmi-description');

        if (!weight || !heightCm) {
            alert("Please enter valid weight and height measurements.");
            return;
        }

        const heightM = heightCm / 100;
        const bmi = (weight / (heightM * heightM)).toFixed(1);

        bmiValue.textContent = bmi;
        resultBox.classList.remove('hidden');

        let category = '';
        let desc = '';
        if (bmi < 18.5) {
            category = 'Underweight';
            desc = 'You may want to focus on high-quality nutrient dense meals to support weight gain.';
        } else if (bmi >= 18.5 && bmi < 25) {
            category = 'Healthy';
            desc = 'Outstanding weight level. Continue regular exercise routines and balanced nutrition!';
        } else if (bmi >= 25 && bmi < 30) {
            category = 'Overweight';
            desc = 'Consider structuring a calorie deficit along with regular cardiovascular activity.';
        } else {
            category = 'Obese';
            desc = 'We suggest consulting a healthcare advisor or elite fitness trainer to build a safe long-term routine.';
        }

        bmiCategory.textContent = category;
        bmiDesc.textContent = desc;
    });
}

/* ==========================================================================
   3. WORKOUT FILTERS & DETAILS
   ========================================================================== */
function initWorkoutsFilter() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const workoutCards = document.querySelectorAll('.workout-card');

    if (filterButtons.length === 0) return;

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            workoutCards.forEach(card => {
                const category = card.getAttribute('data-category');
                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

const workoutRoutines = {
    "Full-Body Hypertrophy": {
        desc: "Build general lean mass. Keep Rest periods under 90s.",
        steps: [
            "Barbell squats: 4 sets of 8 reps",
            "Bench Press: 4 sets of 8 reps",
            "Lat Pulldowns: 3 sets of 10 reps",
            "Romanian Deadlifts: 3 sets of 10 reps",
            "Core Planks: 3 sets of 60 seconds"
        ]
    },
    "Metabolic HIIT Burn": {
        desc: "Intense protocol targeting cardiovascular endurance. Zero rest between actions.",
        steps: [
            "Jumping Jacks: 45s work, 15s rest",
            "Bodyweight Squats: 45s work, 15s rest",
            "Push-ups: 45s work, 15s rest",
            "Burpees: 45s work, 15s rest",
            "Mountain Climbers: 45s work, 15s rest"
        ]
    },
    "Vinyasa Flow Harmony": {
        desc: "Relaxing yoga sequences connecting breath to physical movement.",
        steps: [
            "Sun Salutation: Warm up for 5 mins",
            "Warrior Pose: Hold for 5 deep breaths per side",
            "Downward Facing Dog: Active stretch for 2 mins",
            "Bridge Pose: Hold for 3 breaths",
            "Child's Pose: Meditative recovery for 3 mins"
        ]
    },
    "Core Shredder": {
        desc: "Isolation work focusing heavily on high muscle activation.",
        steps: [
            "Standard Crunches: 3 sets of 20 reps",
            "Bicycle Kicks: 3 sets of 30 seconds",
            "Russian Twists: 3 sets of 15 reps each side",
            "Leg Raises: 3 sets of 12 reps"
        ]
    }
};

function initWorkoutsModal() {
    const modal = document.getElementById('workout-modal');
    const closeBtn = document.querySelector('.close-modal');
    const startBtns = document.querySelectorAll('.start-workout-btn');

    if (!modal) return;

    startBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const workoutName = btn.getAttribute('data-workout');
            const data = workoutRoutines[workoutName];

            if (data) {
                document.getElementById('modal-title').textContent = workoutName;
                document.getElementById('modal-description').textContent = data.desc;

                const routineContainer = document.getElementById('modal-routines');
                routineContainer.innerHTML = '';

                data.steps.forEach(step => {
                    const stepDiv = document.createElement('div');
                    stepDiv.className = 'routine-step';
                    stepDiv.innerHTML = `<span>${step}</span><i class="fa-regular fa-square-check" style="cursor:pointer; color:var(--text-muted);" onclick="this.className='fa-solid fa-square-check'; this.style.color='var(--primary)'"></i>`;
                    routineContainer.appendChild(stepDiv);
                });

                modal.classList.add('visible');
            }
        });
    });

    closeBtn.addEventListener('click', () => {
        modal.classList.remove('visible');
    });

    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('visible');
        }
    });
}

/* ==========================================================================
   4. NUTRITION MACROS CALCULATOR & MEAL LOGGER
   ========================================================================== */
function initMacroCalculator() {
    const btn = document.getElementById('calc-macros-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
        const goal = document.getElementById('nutrition-goal').value;
        const baseCal = parseFloat(document.getElementById('base-calories').value) || 2000;
        const results = document.getElementById('macro-results');

        let multiplier = 1;
        let pRatio = 0.3; // 30% Protein
        let cRatio = 0.45; // 45% Carbs
        let fRatio = 0.25; // 25% Fats

        if (goal === 'gain') {
            multiplier = 1.15; // Bulk (+15%)
            pRatio = 0.25;
            cRatio = 0.55;
            fRatio = 0.20;
        } else if (goal === 'cut') {
            multiplier = 0.85; // Cut (-15%)
            pRatio = 0.35;
            cRatio = 0.35;
            fRatio = 0.30;
        }

        const targetCal = Math.round(baseCal * multiplier);

        // Grams: 1g Protein = 4cal, 1g Carb = 4cal, 1g Fat = 9cal
        const proteinG = Math.round((targetCal * pRatio) / 4);
        const carbsG = Math.round((targetCal * cRatio) / 4);
        const fatsG = Math.round((targetCal * fRatio) / 9);

        document.getElementById('macro-calories').textContent = targetCal;
        document.getElementById('macro-p').textContent = `${proteinG}g`;
        document.getElementById('macro-c').textContent = `${carbsG}g`;
        document.getElementById('macro-f').textContent = `${fatsG}g`;

        results.classList.remove('hidden');
    });
}

function initMealLogger() {
    const form = document.getElementById('meal-form');
    if (!form) return;

    // Load meals
    let meals = JSON.parse(localStorage.getItem(MEALS_KEY)) || [];
    renderMeals(meals);

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const mealName = document.getElementById('meal-name').value;
        const mealCal = parseInt(document.getElementById('meal-calories').value) || 0;

        const newMeal = { id: Date.now(), name: mealName, calories: mealCal };
        meals.push(newMeal);
        localStorage.setItem(MEALS_KEY, JSON.stringify(meals));
        
        renderMeals(meals);
        form.reset();
    });
}

function renderMeals(meals) {
    const list = document.getElementById('meal-list');
    const totalDisplay = document.getElementById('total-meal-cal');
    if (!list) return;

    list.innerHTML = '';
    let total = 0;

    meals.forEach(m => {
        total += m.calories;
        const li = document.createElement('li');
        li.className = 'meal-item';
        li.innerHTML = `<span>${m.name}</span><strong>+${m.calories} kcal</strong>`;
        list.appendChild(li);
    });

    if (totalDisplay) {
        totalDisplay.textContent = `${total} kcal`;
    }
}
