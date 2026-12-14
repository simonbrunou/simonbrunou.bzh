# simonbrunou.bzh

Simon Brunou's personal site and CV. One shared data file feeds the homepage and the CV.

## Language

**Visitor**:
A recruiter or prospective client who already has Simon's name or CV and is deciding, in about 30 seconds, whether to get in touch.
_Avoid_: user, audience, reader

**Featured project**:
A product Simon built and shipped himself with screenshots (`shots`) in `data.js`. Its homepage row opens to show those screenshots. Its CV entry starts with a coloured strip.
_Avoid_: open source, side project, portfolio item

**Workbench**:
The homepage design with the cobalt desktop computer, illustrated project rows and expandable employment history.

**Band palette**:
The background, text and accent colours of a Featured project's CV strip, taken from the app and stored in `data.js`.
_Avoid_: theme, brand colours

**Main job**:
The job Simon held longest, counted from the start of the first position there to the end of the last, or to this month for a job he still holds. It gets the slate strip on the CV.
_Avoid_: main employer, current job

**Profile**:
Everything the homepage and the CV say about Simon: contact details, projects, jobs, skills, education, spoken languages. Written in `data.js`; `profile.js` derives the rest, such as which projects are Featured projects and which job is the Main job. Not the CV's "Profil" heading, which holds only the about paragraphs.
_Avoid_: resume data, site data

**CV**:
The downloadable PDF document generated from the shared data, in French.
_Avoid_: resume, résumé, resume page

**Iris**:
The retired purple-to-pink, near-black design language from May 2026. It was dropped because it reads as AI-generated.
_Avoid_: reusing the name for its replacement
