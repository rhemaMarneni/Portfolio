document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.getElementById("projects-grid");
    const filters = document.getElementById("project-filters");
    const toggleButton = document.getElementById("toggle-projects");
    const count = document.getElementById("projects-count");

    if (!grid || !filters || !toggleButton || !count) return;

    const categories = {
        web: "Web Development",
        ai: "Agentic AI",
        data: "Data & ML",
        tools: "Developer Tools",
        systems: "Systems Programming",
        design: "UI/UX",
    };

    let projects = [];
    let activeCategory = "all";
    let expanded = false;

    // Reusable project card template
    function createProjectCard(project) {
        const card = document.createElement("article");
        card.className = "project-card";

        card.innerHTML = `
            <div class="project-image">
                <img loading="lazy">
            </div>
            <div class="project-body">
                <span class="project-category"></span>
                <h3 class="project-title"></h3>
                <p class="project-description"></p>
                <div class="project-meta">
                <p class="project-technologies"></p>
                </div>
            </div>`;

        const image = card.querySelector("img");

        image.src = `./assets/img/portfolio/${project.image}`;
        image.alt = `${project.title} project screenshot`;

        card.querySelector(".project-category").textContent =
            categories[project.category];

        card.querySelector(".project-title").textContent = project.title;

        card.querySelector(".project-description").textContent =
            project.description;

        card.querySelector(".project-technologies").textContent =
            project.technologies.join(" · ");

        // Optional award
        if (project.award) {
            const award = document.createElement("p");

            award.className = "project-award";
            award.textContent = `🏆 ${project.award}`;

            card.querySelector(".project-description").before(award);
        }

        // Optional project link
        if (project.url) {
            const link = document.createElement("a");

            link.href = project.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.className = "project-link";
            link.textContent = `${project.linkText || "View project"} ↗`;

            link.setAttribute(
                "aria-label",
                `${project.linkText || "View project"}: ${project.title}`
            );

            card.querySelector(".project-meta").appendChild(link);
        }

        return card;
    }

    // Render projects based on current state
    function renderProjects() {
        let visibleProjects;

        if (activeCategory === "all") {
            visibleProjects = expanded
                ? projects
                : projects.filter((project) => project.featured);
        } else {
            visibleProjects = projects.filter(
                (project) => project.category === activeCategory
            );
        }

        const fragment = document.createDocumentFragment();

        visibleProjects.forEach((project) => {
            fragment.appendChild(createProjectCard(project));
        });

        grid.replaceChildren(fragment);

        // Expand button is only needed in the All category
        toggleButton.hidden =
            activeCategory !== "all" || projects.every((project) => project.featured);

        toggleButton.textContent = expanded
            ? "Show less ↑"
            : `Explore all ${projects.length} projects ↓`;

        toggleButton.setAttribute("aria-expanded", String(expanded));

        count.textContent = `Showing ${visibleProjects.length} of ${projects.length} projects`;

        if (typeof AOS !== "undefined") {
            AOS.refresh();
        }
    }

    // Category filters
    filters.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-filter]");

        if (!button) return;

        activeCategory = button.dataset.filter;
        expanded = false;

        filters.querySelectorAll("button").forEach((item) => {
            const isActive = item === button;

            item.classList.toggle("filter-active", isActive);
            item.setAttribute("aria-pressed", String(isActive));
        });

        renderProjects();
    });

    // Expand or collapse all projects
    toggleButton.addEventListener("click", () => {
        expanded = !expanded;

        renderProjects();

        if (!expanded) {
            document.getElementById("portfolio").scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    ? "instant"
                    : "smooth",
            });
        }
    });

    // Load project data
    try {
        const response = await fetch("./assets/data/projects.json");

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        projects = await response.json();

        renderProjects();
    } catch (error) {
        console.error("Unable to load projects:", error);

        grid.textContent = "Unable to load projects. Please try again later.";
        toggleButton.hidden = true;
    }
});
