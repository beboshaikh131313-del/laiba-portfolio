const canvas = document.querySelector("#particle-canvas");
const ctx = canvas.getContext("2d");
const cursorGlow = document.querySelector(".cursor-glow");
let particles = [];
let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

function resizeCanvas() {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  const count = Math.min(90, Math.floor(window.innerWidth / 16));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.18,
    vy: (Math.random() - 0.5) * 0.18,
    r: Math.random() * 1.5 + 0.4
  }));
}

function drawParticles() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particles.forEach((particle, index) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    if (particle.x < 0 || particle.x > window.innerWidth) particle.vx *= -1;
    if (particle.y < 0 || particle.y > window.innerHeight) particle.vy *= -1;

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(184,255,61,0.35)";
    ctx.fill();

    for (let i = index + 1; i < particles.length; i++) {
      const other = particles[i];
      const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
      if (distance < 95) {
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(other.x, other.y);
        ctx.strokeStyle = `rgba(184,255,61,${0.08 * (1 - distance / 95)})`;
        ctx.stroke();
      }
    }
  });
  requestAnimationFrame(drawParticles);
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer = { x: event.clientX, y: event.clientY };
  cursorGlow.style.left = `${pointer.x}px`;
  cursorGlow.style.top = `${pointer.y}px`;
});

if (window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll("[data-tilt]").forEach((element) => {
    element.addEventListener("pointermove", (event) => {
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      element.style.transform = `perspective(1000px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) translateZ(12px)`;
    });
    element.addEventListener("pointerleave", () => {
      element.style.transform = "";
    });
  });
}

const resumePanel = document.querySelector(".resume-panel");
if (resumePanel && window.matchMedia("(pointer: fine)").matches) {
  resumePanel.addEventListener("pointermove", (event) => {
    const rect = resumePanel.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    resumePanel.style.transform = `perspective(1200px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg) translateZ(6px)`;
  });
  resumePanel.addEventListener("pointerleave", () => {
    resumePanel.style.transform = "";
  });
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
});

const learningTopics = [
  {
    phase: "Now learning",
    title: "React Fundamentals",
    description: "Building reusable components and understanding state, props and hooks."
  },
  {
    phase: "Next milestone",
    title: "Node.js & APIs",
    description: "Learning server-side JavaScript, routes and how applications exchange data."
  },
  {
    phase: "Growing skill",
    title: "Database Basics",
    description: "Exploring how to design, query and connect databases to full stack projects."
  },
  {
    phase: "Creative focus",
    title: "Advanced Interactions",
    description: "Creating smoother motion, responsive interactions and polished user experiences."
  }
];

let learningIndex = 0;
const learningTitle = document.querySelector("#learning-title");
const learningPhase = document.querySelector("#learning-phase");
const learningDescription = document.querySelector("#learning-description");
const learningCount = document.querySelector("#learning-count");
const learningBar = document.querySelector("#learning-bar");
const whatsappShare = document.querySelector("#whatsapp-share");
const gmailShare = document.querySelector("#gmail-share");
const shareStatus = document.querySelector("#share-status");

function updateLearningTopic() {
  const topic = learningTopics[learningIndex];
  learningPhase.textContent = topic.phase;
  learningTitle.textContent = topic.title;
  learningDescription.textContent = topic.description;
  learningCount.textContent = `${String(learningIndex + 1).padStart(2, "0")} / ${String(learningTopics.length).padStart(2, "0")}`;
  learningBar.style.width = `${((learningIndex + 1) / learningTopics.length) * 100}%`;
  learningIndex = (learningIndex + 1) % learningTopics.length;
}

setInterval(updateLearningTopic, 4000);

const publicPortfolioUrl = "https://beboshaikh131313-del.github.io/laiba-portfolio/";
const portfolioUrl = window.location.hostname === "beboshaikh131313-del.github.io"
  ? window.location.href
  : publicPortfolioUrl;
const shareMessage = `Check out Shaikh Laiba Rizwan's portfolio: ${portfolioUrl}`;
whatsappShare.href = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
gmailShare.href = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent("Shaikh Laiba Rizwan's Portfolio")}&body=${encodeURIComponent(shareMessage)}`;

shareStatus.textContent = "Sharing your public portfolio link.";

resizeCanvas();
drawParticles();
