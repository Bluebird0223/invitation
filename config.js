/*
  EDIT THIS FILE TO PERSONALIZE YOUR INVITATION.
  You can change the text, names, dates, events, links, images, and music without editing index.html.
*/
window.INVITATION_CONFIG = {
  // Opening & Header
  brandName: "Wedding Invitation",
  introTitle: "You Are Cordially Invited",
  introSubtitle: "Tap to open your invitation",
  blessingHeader: "|| Namo Buddhaya ||",
  heroKicker: "WITH THE BLESSINGS OF LORD BUDDHA",

  // Couple & Families
  brideName: "Gautami",
  brideParentsLabel: "D/o Smt. Lata & Shri Manoj Kuttarmare",
  brideParents: ["Smt. Lata Kuttarmare", "Shri Manoj Kuttarmare"],

  groomName: "Naitik",
  groomParentsLabel: "S/o Smt. Radhika & Shri Surendra Ramteke",
  groomParents: ["Smt. Radhika Ramteke", "Shri Surendra Ramteke"],

  invitationMessage:
    "Together with our families, we solicit your gracious presence and blessings on the auspicious occasion of the wedding celebration of",
  invitationClosing: "Your gracious presence will make this occasion truly special.",

  // Scratch Card & Countdown
  saveTheDateLabel: "1st February 2027",
  weddingDateDisplay: "1st February 2027",
  hashtag: "#GautamiWedsNaitik",
  // ISO date with timezone for the countdown, e.g. 2026-12-28T11:10:00+05:30
  eventDateISO: "2027-02-01T11:10:00+05:30",
  rsvpDeadline: "15th December 2026",

  // Contact & Links
  rsvpPhone: "", // WhatsApp number with country code, digits only, e.g. 919876543210

  // Events Schedule (supports ?invite=wed, ?invite=sangeet, ?invite=all)
  events: [
    // {
    //   id: "Mehendi",
    //   group: ["all"],
    //   title: "Mehendi",
    //   subtitle: "Henna, Music & Joy",
    //   description: "Join us for an afternoon of vibrant henna, music, and warm celebrations.",
    //   dateLabel: "Saturday, 26th December 2026",
    //   time: "9:30 AM Onwards",
    //   venue: "Green Heights Apartment, Patil Layout, Bhamti, Nagpur - 440022",
    //   dressCode: "Theme: Shades of Orange",
    //   themeColor: "#d96b27",
    //   image: "assets/lotus-detail.jpg",
    //   directionsUrl: "https://goo.gl/maps/Sz8o3wZgnUKHjjk87"
    // },
    // {
    //   id: "Haldi",
    //   group: ["all"],
    //   title: "Fullon wali Haldi",
    //   subtitle: "Sunshine, Love & Laughter",
    //   description: "A joyful Haldi celebration filled with color, music, and blessings.",
    //   dateLabel: "Sunday, 27th December 2026",
    //   time: "9:30 AM",
    //   venue: "Green Heights Apartment, Patil Layout, Bhamti, Nagpur - 440022",
    //   dressCode: "Theme: Hues of Pink / Shades of Pink",
    //   themeColor: "#e0578a",
    //   image: "assets/lotus-detail.jpg",
    //   directionsUrl: "https://goo.gl/maps/Sz8o3wZgnUKHjjk87"
    // },
    // {
    //   id: "Sangeet",
    //   group: ["all", "sangeet"],
    //   title: "Sangeet Night & Haldi Dinner",
    //   subtitle: "Twirl, Lights & Celebration",
    //   description: "An evening of dazzling performances, dancing, and a grand dinner.",
    //   dateLabel: "Sunday, 27th December 2026",
    //   time: "7:00 PM Onwards",
    //   venue: "Anusaya Mangal Karaylaya, Mangalmurti Chowk, Jaitala, Parsodi Layout, Nagpur - 440036",
    //   dressCode: "Theme: Glam & Glitter",
    //   themeColor: "#d4a548",
    //   image: "assets/buddha-hero.jpg",
    //   directionsUrl: "https://www.google.com/maps/search/?api=1&query=Anusaya+Mangal+Karaylaya+Nagpur"
    // },
    {
      id: "Wedding",
      group: ["all", "sangeet", "wed"],
      title: "",
      subtitle: "",
      description: "Seek the blessings of Lord Buddha, family, and friends as we begin our journey together.",
      dateLabel: "Monday, 1st February 2027",
      time: "5:00 PM",
      venue: "Rama celebrations,kh no.78 Hudkeshwar Road,Outer Ring Rd,near New,Nagpur - 441204",
      dressCode: "Traditional Attire",
      themeColor: "#b83254",
      image: "data:image/jpeg;base64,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",
      directionsUrl: "https://maps.app.goo.gl/93pfNkyh7MELFd4D7"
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
