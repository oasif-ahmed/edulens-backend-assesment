# AI Workflow

## 1. Why did you use AI?
Which parts of this project did you ask AI to help with (like setup, tests, or brainstorming), and which parts did you decide to design yourself? Why?

<!-- Write your answer here -->
For this project, I wanted to know how the students Backend Database structures should be as well as the complete flow of this project
like students write a short note and then that note processed and turn into a structured json... so this was my first question to AI.
After that all of the things are mostly same as backend api building....I decieded to go with moduler backend structure pattern and go for mongoDB just for the flexibility of its json type data store....

---

## 2. How did you use AI to think through the problem?
Share 2–3 real examples (including actual prompts you used) showing how you used AI to plan your database tables or handle tricky cases (like when a student changes their mind about a goal). Also share at least one mistake, bad idea, or over-complicated code from AI that you caught and fixed.

<!-- Write your answer here -->
For this project, I gave AI to the requerment file. My prompt was analyze this file and set a goal and make a Plan.md to build this. And make 5 simple steps like step-1.md, step-2.md 
for the first step we are gonna install the backend boilerplate code with reusable files like catchAsync + sendResponse,
for the second we will go for build the first api that mentioned in the doc something like that....

so now I have a goal.md with 5 step.md
I just tell AI give hime the step-1.md file path and tell him to work on it. So this is how I work.

For the database design I just used studentId(already seeded from the DB) and 4 array where new skills, experiences, interests, goals are going to add.

I understand the flow of using api key like student send note and api key will get the note and a set of prompt that what we need to do with that note and then the api key give a structured json data. that saves at the DB

but the rule-based helper code was really hard for me to understand. and it failling again and again because gemini api key getting error so I used openrouter api key...
To be very honest, I still find hard to understand AI written code. They are overcomplicated.
---

## 3. How will you go forward from here?
Imagine you join EduLens next week and 50,000 students start sending notes to your API using real AI calls. What 2–3 problems would show up first (slow responses, AI mistakes, cost, two updates at the same time), and how would you improve the system next?

<!-- Write your answer here -->
If I join edulens next week and 50,000 students start sending notes to this API, this api will not handle this much request. What I do is saves the short note first, and then I will let students to update the profile and after that delete the short note from the DB. 

For the cost I will make a good rule based function for short notes and when the notes is getting overcomplicated I will use the AI then.

For the improvement what I'll do first is I will not use the free or paid API key for this anymore. What I will do is I will host a free ai model with good trained history, nowadays running an ai model will not cost you expensive hardware. And surely, I will focus on the authentication and authorization first.

