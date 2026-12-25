/* =========================================================
   NAY NAY, THIS IS THE FILE YOU EDIT MOST.

   link:   put your address between the quotes: link: "https://my-site.vercel.app"
   draft:  true  = shows a small "Draft text" note, because Claude guessed the words
           false = you checked it and it's correct, so the note disappears
   photos: put pictures in the "photos" folder, then write file: "photos/me.jpg"
   Keep the commas and quotes. They matter!
   ========================================================= */

// Your main projects. scene picks the animation: social, bridge, passport or house
const mainProjects = [
  {
    name: "Blood Bridge", scene: "bridge",
    about: "When someone needs blood, every minute counts. Blood Bridge is about closing the gap between the people who need it and the people ready to give.",
    draft: true, link: ""
  },
  {
    name: "Builders Passport", scene: "passport",
    about: "A passport for people who ship. Instead of countries, it collects proof of the things you've built.",
    draft: true, link: ""
  },
  {
    name: "Awara House", scene: "house",
    about: "A home on the internet with its own mood. The goal: make visitors feel the place before they ever walk in.",
    draft: true, link: ""
  },
  {
    name: "Social media manager portfolio", scene: "social",
    about: "My social media work in one place, including a fashion page that grew from about 1,500 to 7,000 followers.",
    draft: false, link: ""
  }
];

// Projects you contributed to
const contributions = [
  { name: "Gbam", about: "Send money with a WhatsApp link, on Stellar. It took 3rd place at the Boundless x Stellar Nigeria hackathon in Uyo.", draft: false, link: "" },
  { name: "Kolekt", about: "Collecting, made simple. One place to bring things together and keep track of them.", draft: true, link: "" },
  { name: "Ryto AI", about: "An AI product, built to take the heavy lifting out of everyday work.", draft: true, link: "" },
  { name: "Blok AI", about: "Crypto by chat. You message an AI on WhatsApp and it does the trading steps for you, so there is no new app to learn.", draft: false, link: "" }
];

// The fun fact deck. Add as many as you like.
const facts = [
  { top: "About me", big: "I'm studying nursing and frontend at the same time.", small: "Anatomy in one tab, JavaScript in the other." },
  { top: "Your body", big: "The clear front of your eye has no blood supply.", small: "The cornea takes its oxygen straight from the air." },
  { top: "About me", big: "I'm a proper Marvel fan.", small: "Heroes, capes and big team-ups? Count me in." },
  { top: "Your body", big: "You were born with more bones than you have now.", small: "Babies have around 300. Many join together, and adults end up with 206." },
  { top: "About me", big: "Gojo and Asta live in my head, rent free.", small: "Which explains this whole website." },
  { top: "Your body", big: "Your smallest bone is in your ear.", small: "It's called the stapes, and it's only about 3 millimetres long." },
  { top: "About me", big: "I helped build a hackathon project that came 3rd.", small: "It was Gbam, at the Boundless x Stellar Nigeria hackathon in Uyo." },
  { top: "Your body", big: "Your heart beats about 100,000 times a day.", small: "And it never asks for a day off." },
  { top: "About me", big: "There's a game hidden in this website.", small: "Open the menu, press Play and try to beat your best score." },
  { top: "Your body", big: "Your brain can't feel pain.", small: "It has no pain sensors of its own. Headaches come from the parts around it." },
  { top: "Your body", big: "Your stomach keeps renewing its own lining.", small: "New cells replace the old ones every few days, so the acid doesn't win." }
];

// Your photos. Copy a line to add more.
// words = the caption, and what a blind visitor hears, so describe the photo.
const photos = [
  { file: "", words: "Photo coming soon" },
  { file: "", words: "Photo coming soon" },
  { file: "", words: "Photo coming soon" },
  { file: "", words: "Photo coming soon" },
  { file: "", words: "Photo coming soon" }
];

// Your contact links, at the bottom of the site.
// Empty links stay hidden. LinkedIn says "coming soon" until you add yours.
// Email needs mailto: in front, like link: "mailto:you@example.com"
const socials = [
  { name: "X", words: "@nay_on_chain", link: "https://x.com/nay_on_chain" },
  { name: "LinkedIn", words: "Connect with me", link: "", soon: true },
  { name: "GitHub", words: "See my code", link: "" },
  { name: "Email", words: "Send me a message", link: "" },
  { name: "CV", words: "Read my CV", link: "" }          // put my-cv.pdf in this folder, then link: "my-cv.pdf"
];
