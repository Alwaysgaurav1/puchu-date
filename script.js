document.addEventListener('DOMContentLoaded', () => {
    // -----------------------------------------------------------------
    // 1. FLOATING HEARTS BACKGROUND
    // -----------------------------------------------------------------
    const canvasHearts = document.getElementById('canvas-hearts');
    const ctxHearts = canvasHearts.getContext('2d');
    
    let hearts = [];
    const maxHearts = 35;

    function resizeCanvas() {
        canvasHearts.width = window.innerWidth;
        canvasHearts.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class HeartParticle {
        constructor() {
            this.reset(true);
        }

        reset(initial = false) {
            this.size = Math.random() * 15 + 8;
            this.x = Math.random() * canvasHearts.width;
            this.y = initial ? Math.random() * canvasHearts.height : canvasHearts.height + this.size;
            this.speedY = -(Math.random() * 1.5 + 0.5);
            this.speedX = Math.sin(Math.random() * Math.PI * 2) * 0.4;
            this.opacity = Math.random() * 0.5 + 0.15;
            this.wobble = Math.random() * Math.PI * 2;
            this.wobbleSpeed = Math.random() * 0.02 + 0.01;
            this.color = `hsla(${Math.random() * 30 + 335}, 100%, 75%, ${this.opacity})`; // Soft romantic pinks
        }

        update() {
            this.y += this.speedY;
            this.wobble += this.wobbleSpeed;
            this.x += this.speedX + Math.sin(this.wobble) * 0.5;

            // Fade out as it reaches top
            if (this.y < canvasHearts.height * 0.25) {
                this.opacity -= 0.002;
            }

            if (this.y < -this.size || this.opacity <= 0) {
                this.reset();
            }
        }

        draw() {
            ctxHearts.save();
            ctxHearts.beginPath();
            ctxHearts.fillStyle = this.color;
            
            // Draw heart using Bezier curves
            const x = this.x;
            const y = this.y;
            const s = this.size;

            ctxHearts.moveTo(x, y - s / 4);
            // Left lobe
            ctxHearts.bezierCurveTo(x - s / 2, y - s / 2, x - s, y - s / 6, x, y + s * 0.7);
            // Right lobe
            ctxHearts.bezierCurveTo(x + s, y - s / 6, x + s / 2, y - s / 2, x, y - s / 4);
            
            ctxHearts.shadowBlur = 10;
            ctxHearts.shadowColor = 'rgba(255, 107, 157, 0.3)';
            ctxHearts.fill();
            ctxHearts.restore();
        }
    }

    // Initialize hearts
    for (let i = 0; i < maxHearts; i++) {
        hearts.push(new HeartParticle());
    }

    function animateHearts() {
        ctxHearts.clearRect(0, 0, canvasHearts.width, canvasHearts.height);
        hearts.forEach(heart => {
            heart.update();
            heart.draw();
        });
        requestAnimationFrame(animateHearts);
    }
    animateHearts();

    // -----------------------------------------------------------------
    // 2. ENVELOPE OPENING STAGE
    // -----------------------------------------------------------------
    const envelopeWrapper = document.querySelector('.envelope-wrapper');
    const stageEnvelope = document.getElementById('stage-envelope');
    const stageCard = document.getElementById('stage-card');
    const bgMusic = document.getElementById('bg-music');

    envelopeWrapper.addEventListener('click', () => {
        // 1. Open flap and slide letter up
        envelopeWrapper.classList.add('open');
        
        // 2. Play background music (safely inside click interaction)
        if (bgMusic) {
            bgMusic.volume = 0.55;
            bgMusic.play().catch(e => console.log("Music play blocked:", e));
        }

        // 3. Transition to card stage after envelope animation finishes
        setTimeout(() => {
            stageEnvelope.classList.remove('active');
            setTimeout(() => {
                stageCard.classList.add('active');
            }, 50);
        }, 1600);
    });

    // -----------------------------------------------------------------
    // 3. CARD NAVIGATION SYSTEM (4-STAGE PROCESS)
    // -----------------------------------------------------------------
    const nextButtons = document.querySelectorAll('.btn-next');
    const screens = document.querySelectorAll('.card-screen');
    const progressBar = document.getElementById('card-progress');

    nextButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const nextScreenId = btn.getAttribute('data-next');
            const currentScreen = btn.closest('.card-screen');
            const nextScreen = document.getElementById(nextScreenId);

            if (currentScreen && nextScreen) {
                // Fade out current screen
                currentScreen.classList.remove('active');
                
                // Fade in next screen
                nextScreen.classList.add('active');

                // Update Progress bar width based on screen index
                if (nextScreenId === 'screen-planner') {
                    progressBar.style.width = '50%';
                } else if (nextScreenId === 'screen-time') {
                    progressBar.style.width = '75%';
                } else if (nextScreenId === 'screen-ask') {
                    progressBar.style.width = '100%';
                }
            }
        });
    });

    // -----------------------------------------------------------------
    // 4. THE RUNAWAY "NO" BUTTON & GROWING "YES" BUTTON
    // -----------------------------------------------------------------
    const btnNo = document.getElementById('btn-no');
    const btnYes = document.getElementById('btn-yes');
    const proposalMsgBox = document.getElementById('proposal-message');
    const glassCard = document.querySelector('.glass-card');
    
    let yesScale = 1.0;
    let noAttempts = 0;
    
    const funnyMessages = [
        "Nice try! 😜",
        "No is not an option! 💕",
        "Wait, think about the desserts! ☕🍫",
        "Error 404: 'No' button not responding! 🤖",
        "I promise it'll be amazing! 🥺",
        "Look how shiny the YES button is! ✨",
        "My heart is cracking... 💔",
        "Please? Just one tiny date? 👉👈",
        "Incorrect answer, try again! ❌",
        "You can't escape my love! Dedicated to Puchu 🥰"
    ];

    function runawayButton() {
        noAttempts++;
        
        // 1. Show funny message
        const messageIndex = Math.min(noAttempts - 1, funnyMessages.length - 1);
        proposalMsgBox.textContent = funnyMessages[messageIndex];
        proposalMsgBox.style.borderColor = 'var(--accent)';
        
        // 2. Expand YES button size
        yesScale += 0.15;
        btnYes.style.transform = `scale(${yesScale})`;
        
        // 3. Move NO button within glass-card bounds
        const cardRect = glassCard.getBoundingClientRect();
        const btnRect = btnNo.getBoundingClientRect();
        
        // Boundaries to prevent clipping outside card padding
        const padding = 24;
        const maxX = cardRect.width - btnRect.width - (padding * 2);
        const maxY = cardRect.height - btnRect.height - (padding * 2) - 120; // Y boundary
        
        const randomX = Math.random() * maxX + padding;
        const randomY = Math.random() * maxY + padding + 140; // Keeps button in bottom half
        
        btnNo.style.position = 'absolute';
        btnNo.style.left = `${randomX}px`;
        btnNo.style.top = `${randomY}px`;
    }

    // Capture hover (desktop) and touchstart (mobile)
    btnNo.addEventListener('mouseover', runawayButton);
    btnNo.addEventListener('touchstart', (e) => {
        e.preventDefault();
        runawayButton();
    });

    btnNo.addEventListener('click', (e) => {
        e.preventDefault();
        runawayButton();
    });

    // -----------------------------------------------------------------
    // 5. YES BUTTON CLICK & CANVAS CONFETTI CELEBRATION
    // -----------------------------------------------------------------
    const canvasConfetti = document.getElementById('canvas-confetti');
    const ctxConfetti = canvasConfetti.getContext('2d');
    const selectedActivitiesList = document.getElementById('selected-activities-list');
    const chosenTimeLabel = document.getElementById('chosen-time');
    const btnWhatsapp = document.getElementById('btn-whatsapp');
    
    let confettiParticles = [];
    let animationFrameId = null;

    function resizeConfettiCanvas() {
        canvasConfetti.width = glassCard.offsetWidth;
        canvasConfetti.height = glassCard.offsetHeight;
    }

    class ConfettiParticle {
        constructor() {
            this.x = canvasConfetti.width / 2;
            this.y = canvasConfetti.height / 2 + 100;
            this.size = Math.random() * 6 + 4;
            this.vx = (Math.random() - 0.5) * 8;
            this.vy = -(Math.random() * 8 + 5);
            this.gravity = 0.2;
            this.color = `hsl(${Math.random() * 360}, 95%, 65%)`;
            this.opacity = 1.0;
            this.spin = Math.random() * 360;
            this.spinSpeed = (Math.random() - 0.5) * 10;
        }

        update() {
            this.vy += this.gravity;
            this.x += this.vx;
            this.y += this.vy;
            this.spin += this.spinSpeed;
            
            if (this.y > canvasConfetti.height - 50) {
                this.opacity -= 0.02;
            }
        }

        draw() {
            ctxConfetti.save();
            ctxConfetti.translate(this.x, this.y);
            ctxConfetti.rotate(this.spin * Math.PI / 180);
            ctxConfetti.fillStyle = this.color;
            ctxConfetti.globalAlpha = this.opacity;
            ctxConfetti.fillRect(-this.size / 2, -this.size, this.size, this.size * 1.5);
            ctxConfetti.restore();
        }
    }

    function animateConfetti() {
        ctxConfetti.clearRect(0, 0, canvasConfetti.width, canvasConfetti.height);
        
        if (confettiParticles.length < 120 && Math.random() > 0.1) {
            confettiParticles.push(new ConfettiParticle());
        }

        confettiParticles.forEach((p, index) => {
            p.update();
            p.draw();
            if (p.opacity <= 0) {
                confettiParticles.splice(index, 1);
            }
        });

        animationFrameId = requestAnimationFrame(animateConfetti);
    }

    btnYes.addEventListener('click', () => {
        // 1. Hide Ask screen and Show Celebrate screen
        const screenAsk = document.getElementById('screen-ask');
        const screenCelebrate = document.getElementById('screen-celebrate');
        
        screenAsk.classList.remove('active');
        screenCelebrate.classList.add('active');

        // 2. Start Confetti
        resizeConfettiCanvas();
        window.addEventListener('resize', resizeConfettiCanvas);
        for (let i = 0; i < 80; i++) {
            confettiParticles.push(new ConfettiParticle());
        }
        animateConfetti();

        // 3. Compile Selected Date Plan (Activities)
        const selectedCheckboxes = document.querySelectorAll('input[name="activity"]:checked');
        const selectedActivities = [];
        selectedActivitiesList.innerHTML = '';
        
        if (selectedCheckboxes.length > 0) {
            selectedCheckboxes.forEach(box => {
                selectedActivities.push(box.value);
                const li = document.createElement('li');
                li.textContent = box.value;
                selectedActivitiesList.appendChild(li);
            });
        } else {
            selectedActivities.push("Surprise Date Plan 🎁");
            const li = document.createElement('li');
            li.textContent = "Surprise Date Plan 🎁";
            selectedActivitiesList.appendChild(li);
        }

        // 4. Retrieve Selected Time Preference
        const chosenRadio = document.querySelector('input[name="time-pref"]:checked');
        const selectedTime = chosenRadio ? chosenRadio.value : "🌅 Magical Sunset Hour";
        chosenTimeLabel.textContent = selectedTime;

        // 5. Compile dynamic WhatsApp message
        const activityListStr = selectedActivities.join(', ');
        const waMessage = `Hey Gaurav! I said YES to your date! 💖\n\nHere is what I chose:\n✨ Activities: ${activityListStr}\n⏰ Timing: ${selectedTime}\n\nLet's make this happen! 🥰`;
        const encodedMsg = encodeURIComponent(waMessage);
        
        btnWhatsapp.addEventListener('click', () => {
            window.open(`https://api.whatsapp.com/send?text=${encodedMsg}`, '_blank');
        });
    });
});
