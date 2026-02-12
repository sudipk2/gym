        // Data
        const predefinedExercises = [
            { name: 'Bench Press', muscle: 'Chest' },
            { name: 'Incline Dumbbell Press', muscle: 'Chest' },
            { name: 'Chest Fly', muscle: 'Chest' },
            { name: 'Push-ups', muscle: 'Chest' },
            { name: 'Squat', muscle: 'Legs' },
            { name: 'Leg Press', muscle: 'Legs' },
            { name: 'Lunges', muscle: 'Legs' },
            { name: 'Leg Curl', muscle: 'Legs' },
            { name: 'Deadlift', muscle: 'Back' },
            { name: 'Pull-ups', muscle: 'Back' },
            { name: 'Bent Over Row', muscle: 'Back' },
            { name: 'Lat Pulldown', muscle: 'Back' },
            { name: 'Overhead Press', muscle: 'Shoulders' },
            { name: 'Lateral Raise', muscle: 'Shoulders' },
            { name: 'Front Raise', muscle: 'Shoulders' },
            { name: 'Bicep Curl', muscle: 'Arms' },
            { name: 'Tricep Extension', muscle: 'Arms' },
            { name: 'Hammer Curl', muscle: 'Arms' },
            { name: 'Plank', muscle: 'Core' },
            { name: 'Crunches', muscle: 'Core' },
            { name: 'Leg Raises', muscle: 'Core' },
        ];

        let customExercises = JSON.parse(localStorage.getItem('customExercises') || '[]');
        let workouts = JSON.parse(localStorage.getItem('workouts') || '[]');
        let currentWorkout = null;
        let timerInterval = null;
        let startTime = null;

        // Initialize
        document.addEventListener('DOMContentLoaded', () => {
            updateStats();
            renderWorkoutHistory();
            renderExercises('All');
        });

        function showToast(message, isError = false) {
            const toast = document.getElementById('toast');
            toast.textContent = message;
            toast.className = 'toast' + (isError ? ' error' : '');
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 3000);
        }

        function updateStats() {
            const totalWorkouts = workouts.length;
            const totalExercises = workouts.reduce((acc, w) => acc + w.exercises.length, 0);
            const totalSets = workouts.reduce((acc, w) => 
                acc + w.exercises.reduce((eAcc, e) => eAcc + e.sets.length, 0), 0);
            const totalTime = (workouts.reduce((acc, w) => acc + w.duration, 0) / 3600).toFixed(1);

            document.getElementById('totalWorkouts').textContent = totalWorkouts;
            document.getElementById('totalExercises').textContent = totalExercises;
            document.getElementById('totalSets').textContent = totalSets;
            document.getElementById('totalTime').textContent = totalTime;
        }

        function renderExercises(filter) {
            const allExercises = [...predefinedExercises, ...customExercises];
            const filtered = filter === 'All' ? allExercises : allExercises.filter(e => e.muscle === filter);
            
            const grid = document.getElementById('exerciseGrid');
            grid.innerHTML = filtered.map(e => `
                <button class="exercise-btn" onclick="addExercise('${e.name}', '${e.muscle}')">
                    <div>${e.name}</div>
                    <div class="muscle">${e.muscle}</div>
                </button>
            `).join('');
        }

        function filterExercises(muscle) {
            document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            renderExercises(muscle);
        }

        function addCustomExercise() {
            const input = document.getElementById('customExercise');
            const name = input.value.trim();
            if (!name) return;

            const activeFilter = document.querySelector('.filter-btn.active').textContent;
            const muscle = activeFilter === 'All' ? 'Other' : activeFilter;
            
            customExercises.push({ name, muscle });
            localStorage.setItem('customExercises', JSON.stringify(customExercises));
            input.value = '';
            renderExercises(activeFilter);
            showToast('Custom exercise added!');
        }

        function startWorkout() {
            currentWorkout = {
                id: Date.now(),
                date: new Date().toISOString(),
                exercises: [],
                duration: 0
            };
            startTime = Date.now();
            
            document.getElementById('startSection').classList.add('hidden');
            document.getElementById('statsSection').classList.add('hidden');
            document.getElementById('activeWorkoutSection').classList.remove('hidden');
            
            timerInterval = setInterval(updateTimer, 1000);
            showToast('Workout started!');
        }

        function updateTimer() {
            const elapsed = Math.floor((Date.now() - startTime) / 1000);
            const hrs = Math.floor(elapsed / 3600).toString().padStart(2, '0');
            const mins = Math.floor((elapsed % 3600) / 60).toString().padStart(2, '0');
            const secs = (elapsed % 60).toString().padStart(2, '0');
            document.getElementById('timer').textContent = `${hrs}:${mins}:${secs}`;
        }

        function addExercise(name, muscle) {
            const exercise = {
                id: Date.now(),
                name,
                muscle,
                sets: [{ id: Date.now(), weight: '', reps: '', completed: false }]
            };
            currentWorkout.exercises.push(exercise);
            renderCurrentExercises();
            showToast(`${name} added!`);
        }

        function renderCurrentExercises() {
            const container = document.getElementById('currentExercises');
            container.innerHTML = currentWorkout.exercises.map((ex, exIndex) => `
                <div class="card workout-exercise">
                    <div class="workout-exercise-header">
                        <div>
                            <h3>${ex.name}</h3>
                            <span class="badge">${ex.muscle}</span>
                        </div>
                        <button class="btn btn-danger" onclick="removeExercise(${exIndex})">🗑️</button>
                    </div>
                    ${ex.sets.map((set, setIndex) => `
                        <div class="set-row ${set.completed ? 'completed' : ''}">
                            <span style="color: #64748b; min-width: 50px;">Set ${setIndex + 1}</span>
                            <span class="set-label">Weight (kg)</span>
                            <input type="number" value="${set.weight}" 
                                onchange="updateSet(${exIndex}, ${setIndex}, 'weight', this.value)" placeholder="0">
                            <span class="set-label">Reps</span>
                            <input type="number" value="${set.reps}" 
                                onchange="updateSet(${exIndex}, ${setIndex}, 'reps', this.value)" placeholder="0">
                            <div class="checkbox ${set.completed ? 'checked' : ''}" onclick="toggleSetComplete(${exIndex}, ${setIndex})">
                                ${set.completed ? '✓' : ''}
                            </div>
                            ${ex.sets.length > 1 ? `<button class="btn btn-danger" style="padding: 5px 10px;" onclick="removeSet(${exIndex}, ${setIndex})">✕</button>` : ''}
                        </div>
                    `).join('')}
                    <button class="btn btn-secondary" style="margin-top: 10px;" onclick="addSet(${exIndex})">
                        + Add Set
                    </button>
                </div>
            `).join('');
        }

        function updateSet(exIndex, setIndex, field, value) {
            currentWorkout.exercises[exIndex].sets[setIndex][field] = value;
        }

        function toggleSetComplete(exIndex, setIndex) {
            currentWorkout.exercises[exIndex].sets[setIndex].completed = 
                !currentWorkout.exercises[exIndex].sets[setIndex].completed;
            renderCurrentExercises();
        }

        function addSet(exIndex) {
            const lastSet = currentWorkout.exercises[exIndex].sets[currentWorkout.exercises[exIndex].sets.length - 1];
            currentWorkout.exercises[exIndex].sets.push({
                id: Date.now(),
                weight: lastSet ? lastSet.weight : '',
                reps: lastSet ? lastSet.reps : '',
                completed: false
            });
            renderCurrentExercises();
        }

        function removeSet(exIndex, setIndex) {
            currentWorkout.exercises[exIndex].sets.splice(setIndex, 1);
            renderCurrentExercises();
        }

        function removeExercise(exIndex) {
            currentWorkout.exercises.splice(exIndex, 1);
            renderCurrentExercises();
        }

        function finishWorkout() {
            clearInterval(timerInterval);
            currentWorkout.duration = Math.floor((Date.now() - startTime) / 1000);
            workouts.unshift(currentWorkout);
            localStorage.setItem('workouts', JSON.stringify(workouts));
            
            resetWorkoutView();
            updateStats();
            renderWorkoutHistory();
            showToast('Workout saved!');
        }

        function cancelWorkout() {
            clearInterval(timerInterval);
            resetWorkoutView();
            showToast('Workout cancelled', true);
        }

        function resetWorkoutView() {
            currentWorkout = null;
            startTime = null;
            document.getElementById('activeWorkoutSection').classList.add('hidden');
            document.getElementById('startSection').classList.remove('hidden');
            document.getElementById('statsSection').classList.remove('hidden');
            document.getElementById('currentExercises').innerHTML = '';
            document.getElementById('timer').textContent = '00:00:00';
        }

        function renderWorkoutHistory() {
            const container = document.getElementById('workoutHistory');
            if (workouts.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">💪</div>
                        <h3>No workouts yet</h3>
                        <p style="color: #64748b; margin-top: 10px;">Start your fitness journey today!</p>
                    </div>
                `;
                return;
            }

            container.innerHTML = workouts.map(w => {
                const date = new Date(w.date).toLocaleDateString();
                const duration = formatDuration(w.duration);
                const exerciseCount = w.exercises.length;
                const setCount = w.exercises.reduce((acc, e) => acc + e.sets.length, 0);
                
                return `
                    <div class="workout-history-item">
                        <div class="workout-info">
                            <h4>Workout on ${date}</h4>
                            <div class="workout-meta">
                                ⏱️ ${duration} • 💪 ${exerciseCount} exercises • 🔄 ${setCount} sets
                            </div>
                        </div>
                        <button class="btn btn-danger" onclick="deleteWorkout(${w.id})">🗑️</button>
                    </div>
                `;
            }).join('');
        }

        function formatDuration(seconds) {
            const hrs = Math.floor(seconds / 3600);
            const mins = Math.floor((seconds % 3600) / 60);
            if (hrs > 0) return `${hrs}h ${mins}m`;
            return `${mins}m`;
        }

        function deleteWorkout(id) {
            workouts = workouts.filter(w => w.id !== id);
            localStorage.setItem('workouts', JSON.stringify(workouts));
            updateStats();
            renderWorkoutHistory();
            showToast('Workout deleted', true);
        }


     
//   LOGIN LOGIC
 
        function login() {
            const email = document.getElementById("emailInput").value.trim();
            const password = document.getElementById("passwordInput").value;

            if (!email.endsWith("@gmail.com")) {
                alert("Only Gmail addresses are allowed");
                return;
            }

            if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[^\s]{6,}$/.test(password)) {
                alert("Password must be 6+ chars, include uppercase, lowercase, number, and no spaces");
                return;
            }

            localStorage.setItem("loggedInUser", email);
            localStorage.setItem("loginType", "normal");

            window.location.href = "index.html";
        }

        function loginAsGuest() {
            localStorage.setItem("loggedInUser", "Guest");
            localStorage.setItem("loginType", "guest");

            alert("Logged in as Guest");
            window.location.href = "index.html";
        }

        function loginWithFacebook() {
            // Demo Facebook login (no real auth)
            localStorage.setItem("loggedInUser", "facebook_user@demo.com");
            localStorage.setItem("loginType", "facebook");

            alert("Facebook login successful (Demo)");
            window.location.href = "index.html.html";
        }
  