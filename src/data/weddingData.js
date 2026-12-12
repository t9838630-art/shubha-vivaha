/**
 * WEDDING DATA CONFIGURATION
 * ---------------------------------------------------------------------------
 * Single source of truth for all couple, ceremony, venue, agenda, dress code,
 * audio, and RSVP details. Replace placeholder values here without touching
 * any scene components.
 */

export const weddingData = {
  meta: {
    title: 'Shubha Vivaha',
    subtitle: 'A Traditional South Indian Wedding Celebration',
    monogram: 'B & K',
    blessingBanner: 'With the blessings of the Almighty & our Ancestors',
  },

  entrance: {
    videoSrc: '/assets/entrance/door-opening.mp4',
    videoWebmSrc: '', // Optional WebM VP9 e.g. '/assets/entrance/door-opening.webm'
    posterUrl: '', // Optional static poster e.g. '/assets/entrance/door-poster.jpg'
    aspectRatio: '9 / 16', // 1080x1920 mobile-portrait ratio
    objectFit: 'cover', // 'cover' | 'contain'
    objectPosition: 'center center', // Configurable focal point to protect door details
    heading: 'YOU ARE CORDIALLY INVITED',
    buttonLabel: 'OPEN INVITATION',
    mutedPlayback: false, // Falls back to muted automatically if browser blocks unmuted play
    muteMusicDuringVideo: true, // Ducks/pauses background music while entrance video plays
  },

  couple: {
    bride: {
      firstName: 'Bhuvaneshwari',
      fullName: 'Bhuvaneshwari',
      portraitUrl: '', // Supply path e.g. '/assets/images/bride.jpg'
    },
    groom: {
      firstName: 'Kesavan',
      fullName: 'Kesavan',
      portraitUrl: '', // Supply path e.g. '/assets/images/groom.jpg'
    },
    couplePortraitUrl: '', // Supply path e.g. '/assets/images/couple.jpg'
    unionQuote:
      'Two families, one sacred flame — bound by tradition, grace, and timeless devotion.',
  },

  ceremony: {
    auspiciousLabel: 'Shubha Muhurtham',
    muhurthamDateISO: '2027-02-18T08:00:00+05:30',
    displayDate: '18 February 2027',
    displayDay: 'Thursday',
    muhurthamWindow: '8:00 AM – 9:30 AM',
    scratchPrompt: 'SCRATCH TO REVEAL OUR SPECIAL DAY',
    scratchRevealedNote: 'Mark your calendar for our sacred morning Muhurtham',
  },

  venue: {
    name: 'Selva Sree Mahal',
    city: 'Thirukazhikuram',
    // TODO: Replace with exact Google Maps place share link
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Selva+Sree+Mahal+Thirukazhikuram',
  },

  invitation: {
    ceremonialHeading: 'Cordial Invitation',
    scriptAccent: 'Together with our families',
    headline: 'We joyfully invite you to bless our union',
    paragraphs: [
      'As the sacred Nadaswaram heralds a new beginning and the fragrance of jasmine fills the morning air, our families come together in gratitude and celebration.',
      'Your presence, warm wishes, and blessings are the most cherished gifts we could ask for as we take our seven sacred steps around the ceremonial fire.',
    ],
  },

  agenda: {
    heading: 'THE WEDDING CELEBRATIONS',
    subheading: 'Three sacred chapters of love, ritual & joy',
    petalStyle: 'jasmine', // 'jasmine' | 'rose' | 'marigold'
    events: [
      {
        id: 'engagement',
        number: '01',
        label: '01 — THE BEGINNING / ENGAGEMENT',
        title: 'Engagement',
        side: 'left',
        isFeatured: false,
        date: 'Wednesday, 17 February 2027',
        time: '3:00 PM onwards',
        venueName: 'Selva Sree Mahal',
        fullAddress: 'Thirukazhikuram',
        imageUrl: '/assets/images/engagement.jpg',
        // TODO: Replace with exact Google Maps place share link
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=Selva+Sree+Mahal+Thirukazhikuram',
      },
      {
        id: 'wedding',
        number: '02',
        label: '02 — THE SACRED UNION / WEDDING',
        title: 'Wedding',
        side: 'right',
        isFeatured: true,
        date: 'Thursday, 18 February 2027',
        time: '8:00 AM – 9:30 AM',
        venueName: 'Selva Sree Mahal',
        fullAddress: 'Thirukazhikuram',
        imageUrl: '/assets/images/wedding.jpg',
        // TODO: Replace with exact Google Maps place share link
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=Selva+Sree+Mahal+Thirukazhikuram',
      },
      {
        id: 'reception',
        number: '03',
        label: '03 — THE CELEBRATION / RECEPTION',
        title: 'Reception',
        side: 'left',
        isFeatured: false,
        date: 'Sunday, 21 February 2027',
        time: '6:00 PM onwards',
        venueName: 'KPD Mahal',
        fullAddress: 'Sethiyathope',
        imageUrl: '/assets/images/reception.jpg',
        // TODO: Replace with exact Google Maps place share link
        mapUrl: 'https://www.google.com/maps/search/?api=1&query=KPD+Mahal+Sethiyathope',
      },
    ],
  },

  countdown: {
    heading: 'Counting Down to Forever',
    subheading: 'Until our sacred Muhurtham',
    completedMessage: 'The auspicious Muhurtham has arrived.',
  },

  dressCode: {
    heading: 'Attire & Palette',
    subheading: 'Woven in heritage, draped in grace',
    description:
      'We encourage guests to embrace traditional South Indian handlooms in rich temple tones and warm heirloom hues.',
    ladies: {
      title: 'For Ladies',
      suggestion:
        'Kanjeevaram or Kasavu silk sarees, half-sarees, or classic silk ensembles paired with temple jewellery and fresh jasmine.',
    },
    gentlemen: {
      title: 'For Gentlemen',
      suggestion:
        'Silk Veshti (Dhoti) with Angavastram, or tailored silk kurtas and bandhgalas in ivory, sandalwood, or maroon.',
    },
    palette: [
      { name: 'Ivory Silk', hex: '#F6F0E5' },
      { name: 'Antique Gold', hex: '#B08A4A' },
      { name: 'Temple Maroon', hex: '#642B35' },
      { name: 'Sandalwood', hex: '#C8AD83' },
      { name: 'Muted Green', hex: '#64735A' },
      { name: 'Soft Rose', hex: '#D99A9C' },
    ],
  },

  rsvp: {
    heading: 'Blessings & RSVP',
    subheading: 'Kindly confirm your presence',
    mealOptions: ['Traditional Vegetarian Sadya', 'Jain Vegetarian', 'No Meal Required'],
    thankYouTitle: 'With Deepest Gratitude',
    thankYouMessage:
      'Thank you for confirming your presence. We look forward to welcoming you with sandalwood, jasmine, and warmth.',
  },

  audio: {
    trackTitle: 'Mangala Nadaswaram & Veena',
    audioSrc: '', // Supply path e.g. '/assets/audio/carnatic-ambience.mp3'
  },

  scenes: [
    { id: 0, key: 'door', label: 'Entrance', shortLabel: 'Entrance' },
    { id: 1, key: 'couple', label: 'The Couple', shortLabel: 'Couple' },
    { id: 2, key: 'scratch', label: 'Save the Date', shortLabel: 'Date' },
    { id: 3, key: 'invitation', label: 'Invitation', shortLabel: 'Invite' },
    { id: 4, key: 'agenda', label: 'The Wedding Celebrations', shortLabel: 'Celebrations' },
    { id: 5, key: 'countdown', label: 'Countdown', shortLabel: 'Timer' },
    { id: 6, key: 'dresscode', label: 'Dress Code', shortLabel: 'Attire' },
    { id: 7, key: 'rsvp', label: 'RSVP & Venue', shortLabel: 'RSVP' },
  ],
};
