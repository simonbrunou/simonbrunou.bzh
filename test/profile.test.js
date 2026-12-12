import { test } from "node:test";
import assert from "node:assert/strict";
import profile, { createProfile, pick, visitorLang } from "../profile.js";

const data = profile.data;

// A copy of data.js to break on purpose.
function copy(edit) {
    const d = structuredClone(data);
    edit(d);
    return d;
}

function project(id) {
    return data.projects.find((p) => p.id === id);
}

test("data.js passes the shape check", () => {
    assert.doesNotThrow(() => createProfile(data));
});

test("a Featured project is one with screenshots", () => {
    assert.deepEqual(
        data.projects.filter(profile.isFeatured).map((p) => p.id),
        ["diversif", "cinder"],
    );
    assert.equal(profile.isFeatured({ ...project("tisanerie"), details: project("cinder").details }), false);
    assert.equal(profile.isFeatured({ ...project("tisanerie"), shots: [] }), false);
});

test("Bands alternate sides by position: every second one is mirrored", () => {
    assert.equal(profile.isMirrored(project("diversif")), false);
    assert.equal(profile.isMirrored(project("cinder")), true);
    assert.equal(profile.isMirrored({ ...project("cinder") }), true);
    assert.equal(profile.isMirrored(project("tisanerie")), false);

    // A new Featured project at the top flips the Bands under it.
    const added = copy((d) => {
        d.projects.unshift({ ...structuredClone(d.projects[0]), id: "new", name: "New" });
    });
    const sides = createProfile(added);
    assert.deepEqual(
        added.projects.filter(sides.isFeatured).map((p) => [p.id, sides.isMirrored(p)]),
        [["new", false], ["diversif", true], ["cinder", false]],
    );
});

test("the Main job is the longest-held one", () => {
    assert.equal(createProfile(data, "2026-12").mainJob.company.en, "BYSTAMP");
});

test("on a tie for the Main job, the first one listed wins", () => {
    const tied = copy((d) => {
        // BYSTAMP runs from 2017-01 to 2025-02.
        d.experience[1].positions = [{ ...d.experience[1].positions[0], startDate: "2017-01", endDate: "2025-02" }];
    });
    assert.equal(createProfile(tied, "2026-12").mainJob.company.en, "Confidential Startup");
});

test("a current job counts up to today when the Main job is worked out", () => {
    // Medaviz starts in 2026-06; BYSTAMP lasted 97 months. In 2034-07 they
    // tie, and Medaviz, listed first, wins.
    assert.equal(createProfile(data, "2026-12").mainJob.company.en, "BYSTAMP");
    assert.equal(createProfile(data, "2034-06").mainJob.company.en, "BYSTAMP");
    assert.equal(createProfile(data, "2034-07").mainJob.company.en, "Medaviz");
});

test("an employer's years collapse when they start and end in the same year", () => {
    assert.deepEqual(
        data.experience.map((job) => profile.employerYears(job, "en")),
        ["Since 2026", "2025", "2017–2025"],
    );
    assert.equal(profile.employerYears(data.experience[0], "fr"), "Depuis 2026");
});

test("a position's period is derived from its dates, in both languages", () => {
    // The literals data.js held before the periods were derived, after the
    // current position.
    const periods = [
        { en: "Jun 2026 – Present", fr: "Juin 2026 – Aujourd'hui" },
        { en: "Feb 2025 – Jul 2025", fr: "Février 2025 – Juillet 2025" },
        { en: "Jan 2017 – Jul 2017", fr: "Janvier 2017 – Juillet 2017" },
        { en: "Jul 2017 – Feb 2025", fr: "Juillet 2017 – Février 2025" },
    ];
    const positions = data.experience.flatMap((job) => job.positions);
    assert.equal(positions.length, periods.length);
    positions.forEach((pos, i) => {
        for (const lang of ["en", "fr"]) {
            assert.equal(profile.period(pos, lang), periods[i][lang], `${pos.startDate} ${lang}`);
        }
    });
});

test("skill groups follow data.skills, each with its label", () => {
    assert.deepEqual(
        profile.skillGroups.map((g) => [g.key, pick(g.label, "en"), g.skills[0]]),
        [
            ["languages", "Languages", "Rust"],
            ["frameworks", "Frameworks", "Flutter"],
            ["tools", "Tools & DevOps", "Git"],
        ],
    );
});

test("the location is built from the address", () => {
    assert.equal(profile.location("en"), "Saint-Nolff, Brittany, France");
    assert.equal(profile.location("fr"), "Saint-Nolff, Bretagne, France");
});

test("the Person JSON-LD takes its address from data.js", () => {
    for (const [lang, region] of [["en", "Brittany"], ["fr", "Bretagne"]]) {
        assert.deepEqual(profile.personJsonLd(lang).address, {
            "@type": "PostalAddress",
            addressLocality: "Saint-Nolff",
            addressRegion: region,
            addressCountry: "FR",
        });
    }
    const moved = copy((d) => {
        d.personal.address.locality = "Vannes";
    });
    assert.equal(createProfile(moved).personJsonLd("en").address.addressLocality, "Vannes");
});

test("the Person JSON-LD speaks the language asked for", () => {
    assert.equal(profile.personJsonLd("en").jobTitle, "Fullstack developer");
    assert.equal(profile.personJsonLd("fr").jobTitle, "Développeur fullstack");
    const roles = profile.personJsonLd("fr").hasOccupation;
    assert.equal(roles[0].worksFor.name, "Medaviz");
    assert.equal(roles[0].startDate, "2026-06");
    assert.equal("endDate" in roles[0], false, "a current role has no endDate");
    assert.equal(roles[1].endDate, "2025-07");
    assert.deepEqual(profile.personJsonLd("en").alumniOf.map((s) => s.name), [
        "Université de Bretagne Sud",
        "IUT de Vannes",
    ]);
});

test("pick returns the language asked for, then English, then the value itself", () => {
    assert.equal(pick({ en: "Tools", fr: "Outils" }, "fr"), "Outils");
    assert.equal(pick({ en: "Tools" }, "fr"), "Tools");
    assert.equal(pick("BYSTAMP", "fr"), "BYSTAMP");
});

function browser(search, stored) {
    return {
        location: { search },
        localStorage: {
            getItem() {
                if (stored instanceof Error) throw stored;
                return stored;
            },
        },
    };
}

test("the Visitor's language: ?lang= first, then the stored choice, then English", () => {
    assert.equal(visitorLang(browser("?lang=fr", null)), "fr");
    assert.equal(visitorLang(browser("?lang=en", "fr")), "en");
    assert.equal(visitorLang(browser("", "fr")), "fr");
    assert.equal(visitorLang(browser("?lang=de", "fr")), "fr");
    assert.equal(visitorLang(browser("", null)), "en");
    assert.equal(visitorLang(browser("", new Error("storage blocked"))), "en");
});

test("the shape check names the missing field and its owner", () => {
    const cases = [
        [(d) => delete d.projects[1].stack, "data.js: projects[cinder].stack is missing"],
        [(d) => delete d.projects[0].details.fr, "data.js: projects[diversif].details.fr is missing"],
        [(d) => delete d.projects[1].shots[1].crop.narrow, "data.js: projects[cinder].shots[1].crop.narrow is missing"],
        [(d) => delete d.experience[2].positions[1].endDate, "data.js: experience[BYSTAMP].positions[1].endDate is missing"],
        [(d) => (d.experience[2].positions[0].startDate = "2017-7"), 'data.js: experience[BYSTAMP].positions[0].startDate must be a month like "2017-07"'],
        [(d) => (d.experience[0].positions[0].current = "yes"), "data.js: experience[Medaviz].positions[0].current must be true or left out"],
        [(d) => (d.experience[0].positions[0].endDate = "2026-12"), "data.js: experience[Medaviz].positions[0].endDate must be left out on a current position"],
        [
            (d) => (d.experience[2].positions[0] = { ...d.experience[2].positions[0], current: true, endDate: undefined }),
            "data.js: experience[BYSTAMP].positions[0] is current, so it must be the job's last position",
        ],
        [(d) => delete d.personal.address.region, "data.js: personal.address.region is missing"],
        [(d) => delete d.skillCategoryLabels.tools, "data.js: skillCategoryLabels.tools is missing"],
        [(d) => delete d.ui.fr.cta_cv, "data.js: ui.fr.cta_cv is missing"],
        [(d) => (d.title = "Developer"), "data.js: title must be { en, fr }"],
        [(d) => (d.projects[0] = null), "data.js: projects[0] is missing"],
        [(d) => d.experience[2].positions.reverse(), "data.js: experience[BYSTAMP].positions must run oldest first"],
        [(d) => (d.experience[1].positions[0].endDate = "2025-01"), "data.js: experience[Confidential Startup].positions[0] ends before it starts"],
        [(d) => delete d.knowsAbout, "data.js: knowsAbout is missing"],
        [(d) => delete d.projects[0].palette, "data.js: projects[diversif].palette is missing"],
        [(d) => delete d.projects[1].palette.field, "data.js: projects[cinder].palette.field is missing"],
        [
            (d) => (d.projects[1].palette.accent = "orange"),
            'data.js: projects[cinder].palette.accent must be a colour like "#ffdbbd" or "rgba(38, 24, 10, 0.5)"',
        ],
    ];
    for (const [edit, message] of cases) {
        assert.throws(() => createProfile(copy(edit)), { message });
    }
});

test("a project without screenshots needs no details and no palette", () => {
    assert.doesNotThrow(() => createProfile(copy((d) => delete d.projects[2].details)));
    const unfeatured = copy((d) => {
        d.projects[1].shots = [];
        delete d.projects[1].details;
        delete d.projects[1].palette;
    });
    assert.doesNotThrow(() => createProfile(unfeatured));
    assert.doesNotThrow(() => createProfile(copy((d) => (d.projects[2].shots = []))));
});
