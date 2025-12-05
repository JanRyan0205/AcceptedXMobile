import { Tab } from './types';

export const LIBRARY_TABS: Tab[] = [
  {
    value: 'extracurriculars',
    label: 'Extracurriculars',
    icon: 'Users',
    restricted: false,
  },
  {
    value: 'outreach',
    label: 'Outreach',
    icon: 'MessageSquare',
    restricted: true,
  },
  {
    value: 'social-validation',
    label: 'Social Validation',
    icon: 'Heart',
    restricted: true,
  },
  {
    value: 'scholarships',
    label: 'Scholarships',
    icon: 'GraduationCap',
    restricted: true,
  },
];

export const EXTRACURRICULAR_TYPES = [
  'Competition',
  'Internship/Shadowing',
  'Academics',
  'Club',
  'Community Service',
  'Summer Program',
  'Research',
];

export const EXTRACURRICULAR_LEVELS = [
  'National',
  'State',
  'Local',
  'International',
  'Regional',
  'Global',
  'Citywide',
];

export const LOCATION_MODES = [
  'Virtual',
  'In-person',
  'Both',
];

export const OUTREACH_POSITIONS = [
  'PhD',
  'Professor',
  'Professional',
];

export const SOCIAL_VALIDATION_TYPES = [
  'TV Appearance',
  'Blog Post',
  'Youtube',
  'Newspaper/Magazine',
  'Fair',
  'Social Event',
  'Podcast',
  'Award',
  'Film Festival',
];

export const SCHOLARSHIP_TYPES = [
  'University',
  'Corporate',
  'Non-profit',
];

export const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado',
  'Connecticut', 'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho',
  'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana',
  'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota',
  'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
  'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
  'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon',
  'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota',
  'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
  'West Virginia', 'Wisconsin', 'Wyoming',
];

export const DEFAULT_FILTERS = {
  type: '',
  major: '',
  level: '',
  location: '',
  state: '',
  search: '',
  bookmarked: false,
};

export const ITEMS_PER_PAGE = 20;
export const SEARCH_DEBOUNCE_DELAY = 300;
