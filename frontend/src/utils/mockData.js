export const COMMUNITIES = [
  {
    id: "platonic",
    name: "Platonic Relationship",
    description: "Purely friendly, intellectual, or emotional connections without romantic expectations.",
    color: "var(--color-platonic)",
    emoji: "🤝",
    count: 243
  },
  {
    id: "situationship",
    name: "Situationship",
    description: "More than a friendship, less than a formal relationship. Undefined connection, living in the moment.",
    color: "var(--color-situationship)",
    emoji: "🤷",
    count: 512
  },
  {
    id: "textationship",
    name: "Textationship",
    description: "A relationship where communication is purely or predominantly via text message. High banter, low pressure.",
    color: "var(--color-textationship)",
    emoji: "💬",
    count: 189
  },
  {
    id: "sneakylink",
    name: "Sneaky Link",
    description: "Secret meetups, casual connections, completely off the radar. Confidential and exciting.",
    color: "var(--color-sneakylink)",
    emoji: "🤫",
    count: 320
  },
  {
    id: "microship",
    name: "Microship",
    description: "Short-term, hyper-focused connections (e.g., weekend trip partners, concert buddies).",
    color: "var(--color-microship)",
    emoji: "⚡",
    count: 98
  },
  {
    id: "purerelationship",
    name: "Pure Relationship",
    description: "Traditional dating with clear intentions towards long-term commitment and emotional exclusivity.",
    color: "var(--color-purerelationship)",
    emoji: "❤️",
    count: 678
  },
  {
    id: "benching",
    name: "Benching",
    description: "For those who like keeping options open, staying in touch, or being on the 'backup list' with high humor.",
    color: "var(--color-benching)",
    emoji: "🪑",
    count: 75
  }
];

export const MOCK_USERS = [
  {
    username: "alex_jones",
    name: "Alex Jones",
    age: 24,
    gender: "Male",
    profilePicture: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80",
    bio: "Looking for late night diner talks, vibey music shares, and concert partners. Let's keep it easy-going.",
    interests: ["Live Music", "Tacos", "Indie Rock", "Late Nights", "Photography"],
    communities: ["situationship", "sneakylink", "microship"]
  },
  {
    username: "sarah_k",
    name: "Sarah Jenkins",
    age: 26,
    gender: "Female",
    profilePicture: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80",
    bio: "Deep thinker, book collector, coffee addict. I am looking for a purely platonic best friend to explore local bookstores and museums with.",
    interests: ["Literature", "Specialty Coffee", "Art Galleries", "Vinyl Records", "Museums"],
    communities: ["platonic", "textationship"]
  },
  {
    username: "john_doe",
    name: "John Carter",
    age: 28,
    gender: "Male",
    profilePicture: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    bio: "Work hard, travel harder. Looking for a Sneaky Link or a casual Situationship when I'm in town. Good vibes only.",
    interests: ["Fitness", "DJing", "Techno", "Sushi", "Hiking"],
    communities: ["sneakylink", "situationship"]
  },
  {
    username: "emily_r",
    name: "Emily Rodriguez",
    age: 23,
    gender: "Female",
    profilePicture: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=300&q=80",
    bio: "Love text banter! Let's build a textationship filled with memes, random questions, and wordplays. No pressure to meet up right away.",
    interests: ["Memes", "Pop Culture", "Gaming", "Thrifting", "Astrology"],
    communities: ["textationship", "benching"]
  },
  {
    username: "liam_smith",
    name: "Liam Smith",
    age: 27,
    gender: "Male",
    profilePicture: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
    bio: "Hoping to find a Pure Relationship. Exclusivity, romance, dates, and deep connection. Let's make something real.",
    interests: ["Cooking", "Wine Tasting", "Road Trips", "Cinema", "Jazz"],
    communities: ["purerelationship"]
  },
  {
    username: "maya_patel",
    name: "Maya Patel",
    age: 25,
    gender: "Female",
    profilePicture: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80",
    bio: "Life is too short for boring conversations. Up for situationships and microships. I travel a lot and love meeting new people.",
    interests: ["Adventure Sports", "Backpacking", "Street Food", "EDM", "Film Photography"],
    communities: ["situationship", "microship"]
  },
  {
    username: "chloe_v",
    name: "Chloe Vance",
    age: 22,
    gender: "Female",
    profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
    bio: "Let's be book club buddies, platonic partners in crime, or just chat until we fall asleep. Textationships welcome!",
    interests: ["Anime", "Baking", "Board Games", "Cosplay", "K-pop"],
    communities: ["platonic", "textationship"]
  },
  {
    username: "marcus_l",
    name: "Marcus Lee",
    age: 29,
    gender: "Male",
    profilePicture: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
    bio: "Quiet evenings over deep talks. Seeking a Pure Relationship built on honesty, growth, and sharing life's small moments.",
    interests: ["Gardening", "Philosophy", "Tea Tasting", "Acoustic Guitar", "Hiking"],
    communities: ["purerelationship", "platonic"]
  }
];

export const INITIAL_USER = {
  username: "me_myself",
  name: "Taylor Swift",
  age: 25,
  gender: "Non-binary",
  profilePicture: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80",
  bio: "Just set up my RELATE profile! Looking to meet cool people, maybe a situationship or a textationship to start.",
  interests: ["Design", "Specialty Coffee", "Electronic Music", "Travel"],
  communities: ["situationship", "textationship", "platonic"]
};

export const INITIAL_REQUESTS = [
  {
    id: "req_1",
    fromUsername: "alex_jones",
    toUsername: "me_myself",
    status: "pending",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    communityId: "situationship"
  },
  {
    id: "req_2",
    fromUsername: "chloe_v",
    toUsername: "me_myself",
    status: "pending",
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
    communityId: "platonic"
  },
  {
    id: "req_3",
    fromUsername: "me_myself",
    toUsername: "sarah_k",
    status: "pending",
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
    communityId: "platonic"
  }
];

export const INITIAL_CONNECTIONS = [
  {
    id: "conn_1",
    usernames: ["me_myself", "emily_r"],
    timestamp: new Date(Date.now() - 3600000 * 48).toISOString(),
    communityId: "textationship"
  },
  {
    id: "conn_2",
    usernames: ["me_myself", "john_doe"],
    timestamp: new Date(Date.now() - 3600000 * 72).toISOString(),
    communityId: "sneakylink"
  }
];

export const INITIAL_MESSAGES = [
  {
    id: "msg_1",
    connectionId: "conn_1",
    sender: "emily_r",
    text: "Hey Taylor! I saw you just joined the Textationship community. Ready for some high-quality meme spam?",
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    seen: true
  },
  {
    id: "msg_2",
    connectionId: "conn_1",
    sender: "me_myself",
    text: "Absolutely! Send your best meme, let me see if your taste is worthy.",
    timestamp: new Date(Date.now() - 3600000 * 4.8).toISOString(),
    seen: true
  },
  {
    id: "msg_3",
    connectionId: "conn_1",
    sender: "emily_r",
    text: "Challenge accepted. Writing a meme contract right now 📜",
    timestamp: new Date(Date.now() - 3600000 * 4.5).toISOString(),
    seen: true
  },
  {
    id: "msg_4",
    connectionId: "conn_2",
    sender: "john_doe",
    text: "Are we meeting up this weekend or keeping it sneaky? 😉",
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString(),
    seen: true
  },
  {
    id: "msg_5",
    connectionId: "conn_2",
    sender: "me_myself",
    text: "Let's see, maybe Sunday evening?",
    timestamp: new Date(Date.now() - 3600000 * 10).toISOString(),
    seen: true
  }
];

// Helper chatbot replies for connections to simulate interaction
export const CHATBOT_REPLIES = {
  emily_r: [
    "Oh, you think that's funny? Wait till I show you my dog's secret handshake 🐶",
    "Honestly, coffee without a book is just brown jitter-juice. Change my mind.",
    "My current mood is: coding in a dark room with a playlist from 2012.",
    "Did we just become text besties? I think so.",
    "That is so true! By the way, what's your go-to karaoke song?"
  ],
  john_doe: [
    "Sounds good to me. Sunday it is. Keep it low key.",
    "Just finished training. Now heading out to grab some sushi 🍣",
    "Did you listen to that techno set I sent? The drop at 42:00 is insane.",
    "Haha, you're funny. Let me know when you're free next.",
    "Deal. Let's make it a sneaky plan."
  ],
  alex_jones: [
    "Hey! Thanks for accepting my request! I was hoping we'd connect.",
    "Have you ever been to that vinyl bar downtown? The acoustic is amazing.",
    "Let's grab a taco sometime, no strings attached, just good food and talks.",
    "Sweet. Let's catch a concert next weekend if you're free!",
    "Haha, same here. Glad we connected!"
  ],
  chloe_v: [
    "Yay! Thanks for accepting. What anime are you watching currently?",
    "Honestly, baking bread is my meditation. The smell of fresh dough is magic.",
    "Let's play some board games online! Tabletop Simulator?",
    "No way! You like K-pop too? Who's your bias?",
    "Awesome. Looking forward to chatting more!"
  ]
};
