// Sound Effect
// Short beep base64
const beepSound = new Audio("data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2CfutvnqWEyM2Cf");

function playClickSound() {
    try {
        beepSound.currentTime = 0;
        beepSound.play();
    } catch (e) {
        console.log("Audio play failed (user interaction required first)");
    }
}

// Copy Fatality Script Logic
async function copyScript() {
    playClickSound();
    try {
        const response = await fetch('script.txt');
        if (!response.ok) {
            throw new Error('Script file not found');
        }
        const text = await response.text();
        
        // Try modern clipboard API
        try {
            await navigator.clipboard.writeText(text);
        } catch (clipboardErr) {
            // Fallback for some browsers or contexts
            console.warn('Clipboard API failed, trying fallback:', clipboardErr);
            const textArea = document.createElement("textarea");
            textArea.value = text;
            textArea.style.position = "fixed";
            textArea.style.left = "-9999px";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
        
        const btn = document.querySelector('.copy-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        btn.style.backgroundColor = '#28a745';
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.backgroundColor = '';
        }, 2000);
    } catch (err) {
        console.error('Failed to copy:', err);
        alert('Failed to load script.txt. Please ensure the file exists in the directory.');
    }
}

// Obfuscator Logic
function obfuscateCode() {
    playClickSound();
    const input = document.getElementById('inputCode').value;
    if (!input) return;

    // Simple Bytecode/Loadstring Obfuscation Simulation
    // In reality, this just escapes string to hex/decimal for loadstring compatibility
    let escaped = "";
    for (let i = 0; i < input.length; i++) {
        // Convert to decimal escape sequence
        escaped += "\\" + input.charCodeAt(i);
    }

    const prefix = "--Secured by Fatality obfuscator\n";
    const obfuscated = `${prefix}loadstring("${escaped}")()`;

    document.getElementById('outputCode').value = obfuscated;
}

function copyOutput() {
    playClickSound();
    const output = document.getElementById('outputCode');
    output.select();
    document.execCommand('copy');
    
    const btn = document.querySelector('.copy-output-btn');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-check"></i> Copied!';
    
    setTimeout(() => {
        btn.innerHTML = originalText;
    }, 2000);
}

// Search Functionality
function searchScripts() {
    const input = document.getElementById('searchInput');
    const filter = input.value.toUpperCase();
    const cards = document.querySelectorAll('.script-card');

    cards.forEach(card => {
        const title = card.querySelector('.card-title h3').innerText;
        const game = card.querySelector('.game-name').innerText;
        
        if (title.toUpperCase().indexOf(filter) > -1 || game.toUpperCase().indexOf(filter) > -1) {
            card.style.display = "";
        } else {
            card.style.display = "none";
        }
    });
}

// Review Submission Logic
async function submitReview(event) {
    event.preventDefault();
    playClickSound();

    const username = document.getElementById('username').value;
    const scriptName = document.getElementById('scriptSelect').value;
    const comment = document.getElementById('comment').value;
    
    // Get rating
    let rating = 0;
    const stars = document.getElementsByName('rating');
    for (const star of stars) {
        if (star.checked) {
            rating = parseInt(star.value);
            break;
        }
    }

    if (rating === 0) {
        alert('Please select a star rating.');
        return;
    }

    // Build visual stars string for Discord
    let starsVisual = "";
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            starsVisual += "★"; // Filled star
        } else {
            starsVisual += "☆"; // Empty star
        }
    }

    const webhookUrl = "https://discord.com/api/webhooks/1457773605420007642/JvTViW6LM5ZzvCt0Ad2Ur4eQoVxItS2uyZHtYRkbIgP6lhcbb3tOanZcD5a1D5kLvYOl";

    const payload = {
        username: "Script Reviews",
        embeds: [{
            title: `New Review for ${scriptName}`,
            color: 16761095, // Yellow/Gold color
            fields: [
                {
                    name: "User",
                    value: username,
                    inline: true
                },
                {
                    name: "Rating",
                    value: `${starsVisual} (${rating}/5)`,
                    inline: true
                },
                {
                    name: "Comment",
                    value: comment
                }
            ],
            footer: {
                text: "Rscripts.net Reviews"
            },
            timestamp: new Date().toISOString()
        }]
    };

    const submitBtn = document.querySelector('.submit-btn');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;

    try {
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            submitBtn.innerHTML = '<i class="fas fa-check"></i> Review Sent!';
            submitBtn.style.backgroundColor = '#28a745';
            document.getElementById('reviewForm').reset();
            setTimeout(() => {
                submitBtn.innerHTML = originalBtnText;
                submitBtn.style.backgroundColor = '';
                submitBtn.disabled = false;
            }, 3000);
        } else {
            throw new Error('Webhook failed');
        }
    } catch (error) {
        console.error('Error sending review:', error);
        submitBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Failed to Send';
        submitBtn.style.backgroundColor = '#dc3545';
        setTimeout(() => {
            submitBtn.innerHTML = originalBtnText;
            submitBtn.style.backgroundColor = '';
            submitBtn.disabled = false;
        }, 3000);
        alert('Failed to send review. Please check your internet connection or try again later.');
    }
}
