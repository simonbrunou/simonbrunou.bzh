// Homepage renderer (Workbench). Builds the whole page from the Profile
// (profile.js) into #page, and rebuilds it when the Visitor switches language.
// Profile text is inserted as text nodes.
import profile, { pick as pickLang, visitorLang } from "./profile.js";

(function () {
    "use strict";

    var D = profile.data;
    var root = document.getElementById("page");
    var announcer = document.getElementById("a11y-announcer");
    var lang = visitorLang(window);

    function pick(value) {
        return pickLang(value, lang);
    }

    function el(tag, cls, text) {
        var node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    // External links open in a new tab and say so to screen readers.
    function link(href, text, cls, opts) {
        var a = el("a", cls, text);
        a.href = href;
        if (opts && opts.download) a.setAttribute("download", "");
        if (/^https?:/.test(href)) {
            a.target = "_blank";
            a.rel = opts && opts.me ? "me noopener" : "noopener";
            a.appendChild(el("span", "sr-only", " " + D.ui[lang].new_tab));
        }
        return a;
    }

    function setLang(next) {
        if (next === lang) return;
        lang = next;
        try {
            localStorage.setItem("lang", next);
        } catch (_) {}
        var url = new URL(window.location.href);
        if (next === "fr") url.searchParams.set("lang", "fr");
        else url.searchParams.delete("lang");
        history.replaceState(null, "", url.pathname + url.search + url.hash);
        render();
        // The toggle was rebuilt with the page; keep keyboard focus on it.
        var toggle = root.querySelector(".lang-toggle");
        if (toggle) toggle.focus();
        announcer.textContent = "";
        setTimeout(function () {
            announcer.textContent = D.ui[lang].lang_switched;
        }, 100);
    }

    function icon(name) {
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("class", "icon " + name);
        svg.setAttribute("aria-hidden", "true");
        const use = document.createElementNS(ns, "use");
        use.setAttribute("href", "#icon-" + name);
        svg.append(use);
        return svg;
    }

    function section(id, heading) {
        const block = el("section");
        block.id = id;
        const title = el("h2", "", heading);
        title.id = id + "-title";
        block.setAttribute("aria-labelledby", title.id);
        block.append(title);
        return block;
    }

    function socials() {
        const group = el("div", "socials");
        const { githubUrl, linkedinUrl } = D.personal;
        for (const [url, name] of [[githubUrl, "GitHub"], [linkedinUrl, "LinkedIn"]]) {
            const a = link(url, "", "", { me: true });
            a.prepend(icon(name.toLowerCase()), el("span", "sr-only", name));
            group.append(a);
        }
        return group;
    }

    function renderHeader() {
        const ui = D.ui[lang];
        const header = el("header", "wrap");
        const home = link("#page", "", "brand");
        home.append(icon("signature"), el("span", "sr-only", D.personal.name));
        const nav = el("nav");
        nav.append(link("#projects", ui.projects), link("#experience", ui.experience_title), link("#about", ui.about));

        const tools = el("div", "tools");
        const languages = el("div", "language");
        const current = el("strong", "", lang.toUpperCase());
        const other = lang === "en" ? "fr" : "en";
        const toggle = el("button", "lang-toggle", other.toUpperCase());
        toggle.lang = other;
        toggle.setAttribute("aria-label", ui.switch_to);
        toggle.addEventListener("click", () => setLang(other));
        const slash = el("span", "", "/");
        slash.setAttribute("aria-hidden", "true");
        if (lang === "en") languages.append(current, slash, toggle);
        else languages.append(toggle, slash, current);
        tools.append(socials(), languages);
        header.append(home, nav, tools);
        return header;
    }

    function cvLink(short) {
        const ui = D.ui[lang];
        const cv = link("/simon-brunou-cv.pdf", short ? ui.cv_short : ui.cta_cv, "cv", { download: true });
        cv.prepend(icon("download"));
        if (short) cv.title = ui.cta_cv;
        return cv;
    }

    function renderIntro() {
        const ui = D.ui[lang];
        const intro = el("div", "intro");
        const copy = el("div");
        const location = el("span", "place", profile.location(lang));
        location.prepend(icon("pin"));
        const name = el("h1", "name", D.personal.name);
        const dot = el("span", "", ".");
        dot.setAttribute("aria-hidden", "true");
        name.append(dot);
        const role = el("p", "role", pick(D.title));
        role.append(icon("underline"));
        const email = link("mailto:" + D.personal.email, ui.cta_email);
        email.prepend(icon("mail"));
        const actions = el("div", "actions");
        actions.append(email, cvLink(true));
        copy.append(location, name, role, el("p", "lede", ui.intro), actions);

        const drawing = el("img", "computer");
        drawing.src = "/images/workbench.webp";
        drawing.alt = "";
        drawing.width = 1536;
        drawing.height = 1024;
        intro.append(copy, drawing);
        return intro;
    }

    function renderShot(shot) {
        const ui = D.ui[lang];
        const button = el("button", "shot");
        const img = el("img");
        img.src = shot.src;
        img.alt = pick(shot.alt);
        img.width = shot.width;
        img.height = shot.height;
        img.loading = "lazy";
        img.decoding = "async";
        button.append(el("span", "sr-only", ui.enlarge + " "), img, icon("zoom"));
        button.addEventListener("click", () => {
            const viewer = el("dialog");
            viewer.setAttribute("aria-label", img.alt);
            const close = el("button");
            close.append(el("span", "sr-only", ui.close), icon("close"));
            const large = img.cloneNode();
            large.loading = "eager";
            const viewport = el("div", "pan");
            viewport.tabIndex = 0;
            viewport.append(large);
            viewer.append(close, viewport);
            close.addEventListener("click", () => viewer.close());
            viewer.addEventListener("click", event => {
                if (event.target === viewer) viewer.close();
            });
            viewer.addEventListener("close", () => viewer.remove());
            root.append(viewer);
            viewer.showModal();
            viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
        });
        return button;
    }

    function renderProject(project) {
        const ui = D.ui[lang];
        const row = el("details", "project");
        const summary = el("summary");
        summary.append(
            el("span", "drawing " + project.id),
            el("strong", "title", project.name),
            el("span", "caption", pick(project.caption)),
            el("span", "year", project.year),
            icon("plus"),
        );
        const body = el("div", "details");
        body.append(el("p", "", pick(project.summary)));
        if (project.details) body.append(el("p", "", pick(project.details)));
        body.append(el("strong", "stack", project.stack.join(" · ")));

        const links = el("div", "links");
        if (project.url) {
            const visit = link(project.url, ui.visit + " " + project.name);
            visit.append(icon("external"));
            links.append(visit);
        }
        const source = link(project.repoUrl, ui.source);
        source.prepend(icon("github"));
        links.append(source);
        body.append(links);

        if (profile.isFeatured(project)) {
            const shots = el("div", "shots");
            shots.append(...project.shots.map(renderShot));
            body.append(shots);
        }
        row.append(summary, body);
        return row;
    }

    function renderProjects() {
        const projects = section("projects", D.ui[lang].projects_title);
        projects.querySelector("h2").append(icon("flourish"));
        projects.append(...D.projects.map(renderProject));
        return projects;
    }

    function renderJob(job) {
        const row = el("details");
        const summary = el("summary");
        const company = el("span", "job");
        company.append(el("strong", "", pick(job.company)), pick(job.summary));
        summary.append(el("span", "years", profile.employerYears(job, lang)), company, icon("plus"));

        const body = el("div", "details");
        for (const pos of job.positions) {
            const list = el("ul");
            for (const line of pick(pos.description)) list.append(el("li", "", line));
            body.append(el("h3", "", pick(pos.role) + " · " + profile.period(pos, lang)), list);
        }
        row.append(summary, body);
        return row;
    }

    function renderAbout() {
        const ui = D.ui[lang];
        const about = section("about", ui.about);
        const bio = el("div", "bio");
        const photo = el("img");
        photo.src = "/photo.png";
        photo.alt = "";
        photo.width = 76;
        photo.height = 76;
        const text = el("div");
        for (const para of pick(D.about)) text.append(el("p", "", para));
        bio.append(photo, text);

        const facts = el("details");
        const summary = el("summary", "", ui.facts_title);
        summary.append(icon("plus"));
        const body = el("div", "details");
        for (const group of profile.skillGroups) {
            body.append(el("h3", "", pick(group.label)), el("p", "", group.skills.join(", ")));
        }
        body.append(el("h3", "", ui.education_label));
        const schools = el("ul");
        for (const ed of D.education) {
            schools.append(el("li", "", `${pick(ed.degree)}, ${ed.school} (${ed.startYear}–${ed.endYear})`));
        }
        const spoken = D.languages.map(l => `${pick(l.name)} (${pick(l.level)})`);
        body.append(schools, el("h3", "", ui.spoken_label), el("p", "", spoken.join(", ")));
        facts.append(summary, body);
        about.append(bio, facts);
        return about;
    }

    function renderContact() {
        const ui = D.ui[lang];
        const foot = el("footer", "wrap");
        foot.setAttribute("aria-label", ui.contact_title);
        const mail = link("mailto:" + D.personal.email, D.personal.email, "contact-mail");
        mail.append(icon("external"));
        const links = el("div", "links");
        links.append(cvLink(false), socials());
        foot.append(el("p", "", ui.contact_text), mail, links, el("small", "", ui.footer));
        return foot;
    }

    // One Person block in <head>, rewritten in the Visitor's language.
    function renderJsonLd() {
        var block = document.head.querySelector('script[type="application/ld+json"]');
        if (!block) {
            block = document.createElement("script");
            block.type = "application/ld+json";
            document.head.appendChild(block);
        }
        block.textContent = JSON.stringify(profile.personJsonLd(lang));
    }

    function render() {
        document.documentElement.lang = lang;
        document.title = D.ui[lang].page_title;
        renderJsonLd();

        const main = el("main", "wrap");
        main.id = "content";
        main.tabIndex = -1;
        const experience = section("experience", D.ui[lang].experience_title);
        experience.append(...D.experience.map(renderJob));
        main.append(renderIntro(), renderProjects(), experience, renderAbout());
        const skip = link("#content", D.ui[lang].skip_link, "skip");
        root.replaceChildren(skip, renderHeader(), main, renderContact());
    }

    render();
})();
