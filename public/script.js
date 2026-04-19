/* ═══════════════════════════════════════════
   XSS VULNERABILITY DEMO — CLIENT LOGIC
   ═══════════════════════════════════════════ */

let secureMode = false;

document.addEventListener("DOMContentLoaded", () => {
    fetchState();
    initParticles();

    document.getElementById("comment-form").addEventListener("submit", submitComment);
    document.getElementById("toggle-switch").addEventListener("click", toggleSecure);
});

// ── Fetch current state ──
async function fetchState() {
    try {
        const res = await fetch("/api/comments");
        const data = await res.json();
        secureMode = data.secureMode;
        updateToggleUI();
        renderComments(data.comments);
    } catch (e) { console.error(e); }
}

// ── Submit comment ──
async function submitComment(e) {
    e.preventDefault();
    const input = document.getElementById("comment-input");
    const val = input.value.trim();
    if (!val) return;

    try {
        const res = await fetch("/api/comment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ comment: val })
        });
        const data = await res.json();
        secureMode = data.secureMode;
        renderComments(data.comments);
        input.value = "";
        input.focus();
    } catch (e) { console.error(e); }
}

// ── Toggle secure mode ──
async function toggleSecure() {
    try {
        const res = await fetch("/api/toggle-secure", { method: "POST" });
        const data = await res.json();
        secureMode = data.secureMode;
        updateToggleUI();

        // Re-fetch comments to re-render with new mode
        const r2 = await fetch("/api/comments");
        const d2 = await r2.json();
        renderComments(d2.comments);
    } catch (e) { console.error(e); }
}

// ── Update toggle UI ──
function updateToggleUI() {
    const sw    = document.getElementById("toggle-switch");
    const label = document.getElementById("toggle-label");

    if (secureMode) {
        sw.classList.add("active");
        label.textContent = "🟢 Secure Mode";
        label.className = "toggle-label secure";
    } else {
        sw.classList.remove("active");
        label.textContent = "🔴 Vulnerable Mode";
        label.className = "toggle-label vulnerable";
    }
}

// ── Render comments ──
function renderComments(comments) {
    const list = document.getElementById("comments-list");

    if (!comments.length) {
        list.innerHTML = '<p class="empty">No comments yet.</p>';
        return;
    }

    let html = "";
    comments.forEach((c, i) => {
        const cls = secureMode ? "comment-bubble safe" : "comment-bubble vuln";
        const body = secureMode ? escapeHtml(c.text) : c.text;
        html += `<div class="${cls}" style="animation-delay:${i * .04}s">${body}</div>`;
    });
    list.innerHTML = html;
}

function escapeHtml(str) {
    const d = document.createElement("div");
    d.textContent = str;
    return d.innerHTML;
}

// ── Particle background ──
function initParticles() {
    const canvas = document.getElementById("particles");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let W, H;
    const dots = [];
    const N = 40;

    function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
    resize();
    addEventListener("resize", resize);

    for (let i = 0; i < N; i++) {
        dots.push({
            x: Math.random() * W,
            y: Math.random() * H,
            vx: (Math.random() - .5) * .25,
            vy: (Math.random() - .5) * .25,
            r: Math.random() * 1.5 + .5,
            o: Math.random() * .25 + .05
        });
    }

    (function draw() {
        ctx.clearRect(0, 0, W, H);

        for (let i = 0; i < N; i++) {
            for (let j = i + 1; j < N; j++) {
                const dx = dots[i].x - dots[j].x;
                const dy = dots[i].y - dots[j].y;
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d < 130) {
                    ctx.strokeStyle = `rgba(187,134,252,${(1 - d / 130) * .07})`;
                    ctx.lineWidth = .5;
                    ctx.beginPath();
                    ctx.moveTo(dots[i].x, dots[i].y);
                    ctx.lineTo(dots[j].x, dots[j].y);
                    ctx.stroke();
                }
            }
        }

        dots.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(187,134,252,${p.o})`;
            ctx.fill();
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > W) p.vx *= -1;
            if (p.y < 0 || p.y > H) p.vy *= -1;
        });

        requestAnimationFrame(draw);
    })();
}
