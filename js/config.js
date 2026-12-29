/* ================================================================
   INVITE CONFIG: the only file you edit for each client.
   Names, dates, venues, words, photos and music all come from here.
   Photos: a short name like "palace" uses the sample photo in media/.
   Your own photo: put it in photos/ and write its path, e.g. "photos/couple.jpg".
   See README.md for sizes.
   ================================================================ */
window.INVITE = {
  sample: false,
  theme: "noor-mahal",
  timeZone: "Asia/Kolkata",

  groom: { first: "Ritesh", full: "Ritesh", parents: "" },   // add surname + "Son of Mrs. ... & Mr. ..."
  bride: { first: "Ankita", full: "Ankita", parents: "" },   // add surname + "Daughter of Mrs. ... & Mr. ..."

  invocation: "॥ श्री गणेशाय नमः ॥",
  blessings: "With the divine grace of Lord Ganesha and the blessings of our elders",
  hosts: "Together with their families",
  inviteText: "Ritesh & Ankita request the pleasure of your company at their wedding",

  date: "2027-02-03T19:00:00+05:30",   // TIME IS A PLACEHOLDER (7:00 pm): change to the muhurat
  place: "Achalpur, Maharashtra",
  hashtag: "#RiteshWedsAnkita",
  guestDefault: "Family & Friends",

  promise: "Two hearts, one promise, and a lifetime of celebrations. We would be honoured to have you by our side.",

  film: {
    arch:   { photo: "arch",   focus: [0.5, 0.62] },
    palace: { photo: "palace", focus: [0.5, 0.7] },
    roses:  { photo: "roses",  focus: [0.45, 0.4] },
    hands:  { photo: "hands",  focus: [0.55, 0.45] },
    diyas:  { photo: "diyas",  focus: [0.6, 0.6] }
  },

  // Love story: empty hides the section. Add { year, title, text, photo } items to show it.
  story: [],

  events: [
    // TIMES ARE PLACEHOLDERS: change "start" to the real time of each function.
    { name: "Haldi", start: "2027-02-01T11:00:00+05:30", hours: 3,
      venue: "", address: "",            // at each family's native place, so no venue or map
      map: "", dress: "Yellows and whites", photo: "marigold" },
    { name: "Groom's Wedding Procession", start: "2027-02-02T18:00:00+05:30", hours: 4,
      venue: "Paan Atai Road, near Vitthal Mandir", address: "Anjangaon Surji, Maharashtra",
      map: "", dress: "Festive traditional", photo: "baraat", pos: "50% 25%", frame: true },
    { name: "Wedding", start: "2027-02-03T19:00:00+05:30", hours: 5,
      venue: "Shree Siddhi Vinayak Palace", address: "Achalpur, Maharashtra 444806",
      // map: paste the Google Maps "Share" link of the exact pin here, e.g. "https://maps.app.goo.gl/xxxx"
      map: "", dress: "Traditional", photo: "diyas" }
  ],

  countdownPhoto: "blush",
  finalePhoto: "lanterns",

  rsvp: {
    whatsapp: "",               // e.g. "919812345678"
    deadline: "2027-01-25",
    sheet: ""
  },

  music: "music/khuda-jaane-guitar.mp3",
  families: "the families of Ritesh & Ankita"
};
