# Update: Home, Challenges, and Lab

The application now opens on the Home screen. The library lets you choose exercises and projects, and Continue practice resumes the selected item. Practice opens in Focus mode; Home takes you back to the library. Full Stack is shown as a learning path under development, rather than an available course.

The Result, Console, and Finger guide controls work independently. Auto-update HTML / CSS controls automatic updates without disabling the console. Refresh result manually refreshes the HTML/CSS; Run JavaScript applies interactions.

## Current learning modes

- Guided typing: exact comparison against the reference code for typing practice.
- Step-by-step challenge: four prepared activities (variables, functions, HTML, and CSS), with instructions, hints, the option to view the example without erasing your attempt, and Check solution. Colour feedback does not highlight character-by-character differences. Checks cover the listed criteria; they do not prove general mastery or analyse every implementation step. The result records whether help was used. Imported exercises and projects without prepared criteria do not offer this mode.
- Free lab: you explicitly select a language for standalone exercises; in projects, the language comes from the active tab. End session records the session without marking it as passed.

JavaScript challenges run in a disposable worker with a 1.5-second time limit. The interactive preview still runs in an iframe and does not have that limit. The page blocks network connections through its Content Security Policy (CSP). HTML checks use the DOM; CSS checks use CSSOM to inspect the activity's selectors and properties.

## Persistence and backups

Drafts for standalone exercises are saved per exercise and mode in nexur-learning-v1; projects retain their own storage. Changed reference code does not restore incompatible older attempts. Previous memory-practice counts remain stored; new completions use the challenge-mode key.

Export studies downloads a JSON file containing exercises, projects, preferences, drafts, and progress. Import a backup validates the file and requests confirmation before replacing local study data. If a write fails, the application attempts to restore the previous values. Keep a backup before importing.

## Verification of this update

node test.cjs covers existing and new workflows: viewing examples without losing work, drafts saved by mode, resuming, selecting a language, independent console controls, JavaScript criteria with alternative correct and incorrect solutions, backup validation, and protection against overwriting data on reload. These tests use a simulated DOM; the appearance, Worker behaviour, and CSSOM/DOM functionality still require testing in a real browser.

## Opening and testing

Open index.html in the same browser and at the same address you used previously to retain access to existing local storage. On the Home screen, select an example and use Settings to choose the mode. The Interactive learning card project retains its HTML/CSS/JavaScript tabs. New projects and exercises can be created from the library.

Visual verification of this update was interrupted because the tool could not reliably identify the address open in Chrome. The local tests passed, but they do not replace visual checks and testing challenges in a real browser.

## Personal concept practice
The home page prioritizes Create my exercise and Explore a concept. The concept form prepares a detailed teaching prompt locally; it does not call an AI service. Copy it into your own assistant. The optional prompt viewer also supports manual copying when clipboard access is unavailable.

Paste the returned reference, reconstruction instructions, hints and variation into a personal exercise. Guided typing follows the reference; the step-by-step personal challenge uses explicit self-review (no automatic grading); Free lab displays the optional variation. Prepared built-in challenges retain their existing automatic checks. Learning guides are included in study backups. Existing exercises without a guide remain usable.

The practice toolbar includes Next: step-by-step challenge / Next: free lab. Moving on preserves each mode’s draft and does not require reaching the repetition target. Exercises without a brief go directly to Free lab. Ordinary console output has no log prefix; warnings and errors remain labeled. The teaching prompt now asks for one consistent analogy, execution tracing and separated prediction feedback.

## Project studio
Open studio.html or Create project on the home page. Projects use a separate local browser store (nexur-studio-v1), with cumulative file editing, optional guides and self-reviewed stages. The river mean sample provides six steps and optional numeric-output checks. Existing practice projects remain available and can be copied into the studio.

Use Project backup for files, guide and reflections; Export files downloads a ZIP of code only. Studio backups are separate from Export studies on the practice home page. Restore adds a copy, never overwrites another project.

Web preview resolves relative HTML stylesheet and classic script links. No packages, ES modules, remote resources, binary uploads or multi-page navigation are supported in this first version. Console mode runs the selected JavaScript file in a disposable worker with a two-second limit; web DOM JavaScript runs in a sandboxed iframe. Saved projects and imported guides never execute until Run is pressed. GitHub account connection is not included.

Checks: node test.cjs and node studio.test.cjs.
