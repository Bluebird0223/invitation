/*
  EDIT THIS FILE TO PERSONALIZE YOUR INVITATION.
  You can change the text, names, dates, events, links, images, and music without editing index.html.
*/
window.INVITATION_CONFIG = {
  // Opening & Header
  brandName: "Buddhist Wedding Invitation",
  introTitle: "You Are Cordially Invited",
  introSubtitle: "Tap to open your invitation",
  blessingHeader: "|| Namo Buddhaya ||",
  heroKicker: "WITH THE BLESSINGS OF LORD BUDDHA",

  // Couple & Families
  brideName: "Dhanashree",
  brideParentsLabel: "D/o Smt. Nilima & Shri Prashant Dhakulkar",
  brideParents: ["Smt. Nilima Dhakulkar", "Shri Prashant Dhakulkar"],

  groomName: "Sahil",
  groomParentsLabel: "S/o Smt. Jayashree & Shri Dnyaneshwar Rao Deshmane",
  groomParents: ["Smt. Jayashree Deshmane", "Shri Dnyaneshwar Rao Deshmane"],

  invitationMessage:
    "Together with our families, we solicit your gracious presence and blessings on the auspicious occasion of the wedding celebration of",
  invitationClosing: "Your gracious presence will make this occasion truly special.",

  // Scratch Card & Countdown
  saveTheDateLabel: "26th – 28th December 2026",
  weddingDateDisplay: "28th December 2026",
  hashtag: "#DhanashreeWedsSahil",
  // ISO date with timezone for the countdown, e.g. 2026-12-28T11:10:00+05:30
  eventDateISO: "2026-12-28T11:10:00+05:30",
  rsvpDeadline: "15th December 2026",

  // Contact & Links
  rsvpPhone: "", // WhatsApp number with country code, digits only, e.g. 919876543210

  // Events Schedule (supports ?invite=wed, ?invite=sangeet, ?invite=all)
  events: [
    {
      id: "Mehendi",
      group: ["all"],
      title: "Mehendi",
      subtitle: "Henna, Music & Joy",
      description: "Join us for an afternoon of vibrant henna, music, and warm celebrations.",
      dateLabel: "Saturday, 26th December 2026",
      time: "9:30 AM Onwards",
      venue: "Green Heights Apartment, Patil Layout, Bhamti, Nagpur - 440022",
      dressCode: "Theme: Shades of Orange",
      themeColor: "#d96b27",
      image: "assets/lotus-detail.jpg",
      directionsUrl: "https://goo.gl/maps/Sz8o3wZgnUKHjjk87"
    },
    {
      id: "Haldi",
      group: ["all"],
      title: "Fullon wali Haldi",
      subtitle: "Sunshine, Love & Laughter",
      description: "A joyful Haldi celebration filled with color, music, and blessings.",
      dateLabel: "Sunday, 27th December 2026",
      time: "9:30 AM",
      venue: "Green Heights Apartment, Patil Layout, Bhamti, Nagpur - 440022",
      dressCode: "Theme: Hues of Pink / Shades of Pink",
      themeColor: "#e0578a",
      image: "assets/lotus-detail.jpg",
      directionsUrl: "https://goo.gl/maps/Sz8o3wZgnUKHjjk87"
    },
    {
      id: "Sangeet",
      group: ["all", "sangeet"],
      title: "Sangeet Night & Haldi Dinner",
      subtitle: "Twirl, Lights & Celebration",
      description: "An evening of dazzling performances, dancing, and a grand dinner.",
      dateLabel: "Sunday, 27th December 2026",
      time: "7:00 PM Onwards",
      venue: "Anusaya Mangal Karaylaya, Mangalmurti Chowk, Jaitala, Parsodi Layout, Nagpur - 440036",
      dressCode: "Theme: Glam & Glitter",
      themeColor: "#d4a548",
      image: "assets/buddha-hero.jpg",
      directionsUrl: "https://www.google.com/maps/search/?api=1&query=Anusaya+Mangal+Karaylaya+Nagpur"
    },
    {
      id: "Wedding",
      group: ["all", "sangeet", "wed"],
      title: "Buddhist Wedding Ceremony",
      subtitle: "Vows, Dhamma & Eternity",
      description: "Seek the blessings of Lord Buddha, family, and friends as we begin our journey together.",
      dateLabel: "Monday, 28th December 2026",
      time: "11:10 AM",
      venue: "Anusaya Mangal Karaylaya, Mangalmurti Chowk, Jaitala, Parsodi Layout, Nagpur - 440036",
      dressCode: "Traditional Attire",
      themeColor: "#b83254",
      image: "assets/buddha-hero.jpg",
      directionsUrl: "https://www.google.com/maps/search/?api=1&query=Anusaya+Mangal+Karaylaya+Nagpur"
    }
  ],

  // Closing Quote & Footer
  quoteText:
    "“Thousands of candles can be lit from a single candle, and the life of the candle will not be shortened. Happiness never decreases by being shared.”",
  quoteAttribution: "— A teaching traditionally attributed to Lord Buddha",
  footerTitle: "May peace & love be with you.",
  footerMessage: "May the teachings of compassion, wisdom and kindness bring happiness to all.",

  // Local media (replace these files in /assets or update paths)
  heroImage: "assets/buddha-hero.jpg",
  envelopeImage: "assets/envelope.png",
  musicFile: "assets/audio/peaceful-background.mp3",
  galleryImages: [
    { src: "assets/buddha-hero.jpg", alt: "Golden Buddha statue at sunrise", caption: "Peace begins within" },
    { src: "assets/lotus-detail.jpg", alt: "White lotus flower and green leaves", caption: "Bloom with compassion" },
    { src: "assets/envelope.png", alt: "Navy envelope with a golden lotus seal", caption: "A heartfelt invitation" },
    { src: "assets/buddha-hero.jpg", alt: "Blessings of harmony", caption: "Together, our journey begins" },
    { src: "assets/lotus-detail.jpg", alt: "Pure lotus blossom", caption: "Forever and always" }
  ]
};
