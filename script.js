const username = "mariya-d-losy";

async function loadGitHubProfile() {
  try {
    const [profileResponse, reposResponse] = await Promise.all([
      fetch(`https://api.github.com/users/${username}`),
      fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`)
    ]);

    if (profileResponse.ok) {
      const profile = await profileResponse.json();
      document.getElementById("repo-count").textContent = profile.public_repos ?? 0;
      document.getElementById("follower-count").textContent = profile.followers ?? 0;
      if (profile.bio) document.getElementById("profile-bio").textContent = profile.bio;
      if (profile.avatar_url) document.querySelector(".portrait-card img").src = profile.avatar_url;
      if (profile.email) {
        document.getElementById("email-link").href = `mailto:${profile.email}`;
      }
    }

    if (reposResponse.ok) {
      const repos = (await reposResponse.json())
        .filter((repo) => !repo.fork)
        .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.updated_at) - new Date(a.updated_at))
        .slice(0, 6);

      if (repos.length) {
        const grid = document.getElementById("project-grid");
        grid.innerHTML = repos.map((repo) => `
          <a class="project-card" href="${repo.html_url}" target="_blank" rel="noreferrer">
            <div class="project-preview"><span class="preview-code">${repo.language ? escapeHTML(repo.language.slice(0, 2)) : "{ }"}</span></div>
            <div class="project-meta">
              <span>${repo.language || "Open source"} · ★ ${repo.stargazers_count}</span>
              <h3>${escapeHTML(repo.name)}</h3>
              <p>${escapeHTML(repo.description || "A public GitHub project.")}</p>
            </div>
          </a>
        `).join("");
      }
    }
  } catch (error) {
    console.info("Using the portfolio's built-in profile information.", error);
  }
}

function escapeHTML(value) {
  const node = document.createElement("div");
  node.textContent = value;
  return node.innerHTML;
}

document.getElementById("year").textContent = new Date().getFullYear();

const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
navToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});
navLinks.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    navLinks.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
loadGitHubProfile();
