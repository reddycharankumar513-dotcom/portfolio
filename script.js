const roles = [
  "AI & ML Student",
  "Full-Stack Developer",
  "Generative AI Builder",
  "Problem Solver"
];

const typedRole = document.querySelector("#typed-role");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const backToTop = document.querySelector(".back-to-top");
const sections = document.querySelectorAll("main section[id]");
const navAnchors = document.querySelectorAll(".nav-links a");
const contactForm = document.querySelector("#contact-form");
const formNote = document.querySelector("#form-note");

let roleIndex = 0;
let letterIndex = 0;
let deleting = false;

function typeRole() {
  const current = roles[roleIndex];
  typedRole.textContent = current.slice(0, letterIndex);

  if (!deleting && letterIndex < current.length) {
    letterIndex += 1;
    window.setTimeout(typeRole, 70);
    return;
  }

  if (!deleting && letterIndex === current.length) {
    deleting = true;
    window.setTimeout(typeRole, 1200);
    return;
  }

  if (deleting && letterIndex > 0) {
    letterIndex -= 1;
    window.setTimeout(typeRole, 36);
    return;
  }

  deleting = false;
  roleIndex = (roleIndex + 1) % roles.length;
  window.setTimeout(typeRole, 240);
}

function closeMenu() {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

navAnchors.forEach((anchor) => {
  anchor.addEventListener("click", closeMenu);
});

window.addEventListener("scroll", () => {
  backToTop.classList.toggle("visible", window.scrollY > 500);
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navAnchors.forEach((anchor) => {
      anchor.classList.toggle("active", anchor.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, {
  rootMargin: "-42% 0px -48% 0px",
  threshold: 0
});

sections.forEach((section) => observer.observe(section));

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(contactForm);
  const name = data.get("name").trim();
  const email = data.get("email").trim();
  const phone = data.get("phone").trim();
  const message = data.get("message").trim();

  const body = [
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : "",
    "",
    message
  ].filter(Boolean).join("\n");

  const mailto = new URL("mailto:charankumarreddy149@gmail.com");
  mailto.searchParams.set("subject", `Portfolio message from ${name}`);
  mailto.searchParams.set("body", body);
  window.location.href = mailto.toString();
  formNote.textContent = "Your email app should open with the message ready to send.";
});

typeRole();
