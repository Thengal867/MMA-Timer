class MartialArtsTimer {
    constructor() {
        // DOM Elements
        this.timerDisplay = document.getElementById('timerDisplay');
        this.statusDisplay = document.getElementById('status');
        this.currentRoundDisplay = document.getElementById('currentRound');
        this.totalRoundsDisplay = document.getElementById('totalRounds');
        this.progressFill = document.getElementById('progressFill');

        this.workDurationInput = document.getElementById('workDuration');
        this.restDurationInput = document.getElementById('restDuration');
        this.roundsInput = document.getElementById('rounds');

        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');

        // State variables
        this.isRunning = false;
        this.isPaused = false;
        this.timeRemaining = 0;
        this.currentRound = 0;
        this.isWorkPhase = true;
        this.totalTime = 0;
        this.timerInterval = null;

        // Event listeners
        this.setupEventListeners();
    }

    setupEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());

        this.workDurationInput.addEventListener('change', () => this.updateDisplay());
        this.restDurationInput.addEventListener('change', () => this.updateDisplay());
        this.roundsInput.addEventListener('change', () => this.updateTotalRounds());
    }

    start() {
        if (this.isRunning) return;

        if (!this.isPaused) {
            // Fresh start
            this.totalRounds = parseInt(this.roundsInput.value);
            this.currentRound = 1;
            this.isWorkPhase = true;
            this.workDuration = parseInt(this.workDurationInput.value);
            this.restDuration = parseInt(this.restDurationInput.value);
            this.timeRemaining = this.workDuration;
            this.totalTime = (this.workDuration + this.restDuration) * this.totalRounds - this.restDuration;
        }

        this.isRunning = true;
        this.isPaused = false;

        // Disable inputs during timer
        this.workDurationInput.disabled = true;
        this.restDurationInput.disabled = true;
        this.roundsInput.disabled = true;

        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;

        this.timerInterval = setInterval(() => this.tick(), 1000);
        this.updateDisplay();
    }

    pause() {
        this.isRunning = false;
        this.isPaused = true;
        clearInterval(this.timerInterval);

        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;

        this.statusDisplay.textContent = 'Paused';
    }

    reset() {
        clearInterval(this.timerInterval);
        this.isRunning = false;
        this.isPaused = false;
        this.currentRound = 0;

        // Re-enable inputs
        this.workDurationInput.disabled = false;
        this.restDurationInput.disabled = false;
        this.roundsInput.disabled = false;

        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;

        this.updateDisplay();
    }

    tick() {
        this.timeRemaining--;

        if (this.timeRemaining < 0) {
            this.playBeep();
            this.switchPhase();
        }

        this.updateDisplay();
    }

    switchPhase() {
        if (this.isWorkPhase) {
            this.isWorkPhase = false;
            this.timeRemaining = this.restDuration;
        } else {
            this.currentRound++;
            if (this.currentRound > this.totalRounds) {
                this.completeWorkout();
                return;
            }
            this.isWorkPhase = true;
            this.timeRemaining = this.workDuration;
        }
    }

    completeWorkout() {
        clearInterval(this.timerInterval);
        this.isRunning = false;
        this.statusDisplay.textContent = '✅ Workout Complete!';
        this.timerDisplay.textContent = '00:00';
        this.playBeep();
        this.playBeep();
        this.playBeep();

        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;

        // Re-enable inputs
        this.workDurationInput.disabled = false;
        this.restDurationInput.disabled = false;
        this.roundsInput.disabled = false;
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        this.timerDisplay.textContent = 
            `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

        // Update status
        if (this.isRunning || this.isPaused) {
            this.statusDisplay.textContent = this.isWorkPhase ? '💪 WORK' : '😮‍💨 REST';
        } else {
            this.statusDisplay.textContent = 'Ready';
        }

        // Update round counter
        this.currentRoundDisplay.textContent = this.currentRound;

        // Update progress bar
        if (this.totalTime > 0) {
            const elapsedTime = this.totalTime - this.timeRemaining;
            const progress = (elapsedTime / this.totalTime) * 100;
            this.progressFill.style.width = progress + '%';
        }
    }

    updateTotalRounds() {
        this.totalRoundsDisplay.textContent = this.roundsInput.value;
    }

    playBeep() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }
}

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', () => {
    new MartialArtsTimer();
});
