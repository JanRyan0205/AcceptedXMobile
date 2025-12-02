// Dummy data for the application

export const DUMMY_USER = {
  id: 1,
  name: "Alex Johnson",
  email: "alex.johnson@email.com",
  school: "Riverside High School",
  gradYear: "2025",
  gpa: "3.9",
  sat: "1480",
};

export const DUMMY_POSTS = [
  {
    id: 1,
    author: "John Doe",
    content:
      "Just got accepted to my dream university! So excited to start this new chapter.",
    timestamp: "2 hours ago",
    likes: 42,
  },
  {
    id: 2,
    author: "Jane Smith",
    content:
      "Tips for acing your college interviews: Be authentic, research the school, and prepare questions!",
    timestamp: "5 hours ago",
    likes: 87,
  },
  {
    id: 3,
    author: "Mike Johnson",
    content:
      "Working on my essays today. Anyone else find the 'why this college' prompt challenging?",
    timestamp: "1 day ago",
    likes: 23,
  },
];

export const DUMMY_COLLEGES = [
  {
    id: 1,
    name: "Stanford University",
    location: "Stanford, CA",
    acceptanceRate: "3.9%",
    avgSAT: "1500",
  },
  {
    id: 2,
    name: "MIT",
    location: "Cambridge, MA",
    acceptanceRate: "4.1%",
    avgSAT: "1535",
  },
  {
    id: 3,
    name: "Harvard University",
    location: "Cambridge, MA",
    acceptanceRate: "3.4%",
    avgSAT: "1520",
  },
  {
    id: 4,
    name: "UC Berkeley",
    location: "Berkeley, CA",
    acceptanceRate: "14.5%",
    avgSAT: "1430",
  },
  {
    id: 5,
    name: "University of Michigan",
    location: "Ann Arbor, MI",
    acceptanceRate: "18%",
    avgSAT: "1435",
  },
];

export const DUMMY_NOTIFICATIONS = [
  {
    id: 1,
    type: "acceptance",
    title: "Application Update",
    message: "Congratulations! You've been accepted to UC Berkeley.",
    timestamp: "2 hours ago",
    read: false,
  },
  {
    id: 2,
    type: "deadline",
    title: "Deadline Reminder",
    message: "Stanford University application deadline is in 3 days.",
    timestamp: "5 hours ago",
    read: false,
  },
  {
    id: 3,
    type: "social",
    title: "New Comment",
    message: "Jane Smith commented on your post about essay tips.",
    timestamp: "1 day ago",
    read: true,
  },
  {
    id: 4,
    type: "recommendation",
    title: "College Recommendation",
    message: "Based on your profile, you might like Georgia Tech.",
    timestamp: "2 days ago",
    read: true,
  },
  {
    id: 5,
    type: "message",
    title: "New Message",
    message: "You have a new message from your college counselor.",
    timestamp: "3 days ago",
    read: true,
  },
];
