'use strict';

// All people here are made up.
const CURRENT_USER = {
  id: 1, name: 'You', age: 22, bio: 'The logged-in demo user.',
  city: 'New Delhi', college: null, interests: [],
};

// [name, age, city, college, bio, interests]
const ROWS = [
  ['Aarav', 23, 'New Delhi', null, 'Weekend cyclist. Will argue about the best momos in town.', ['Cycling', 'Street food', 'Podcasts']],
  ['Ananya', 21, null, 'Delhi University', 'Literature student who annotates every book she owns.', ['Reading', 'Poetry', 'Cafes']],
  ['Kabir', 24, 'Gurgaon', null, 'Backend developer by day, amateur drummer by night.', ['Music', 'Coding', 'Gigs']],
  ['Diya', 22, 'Noida', null, 'Sketching strangers on the metro, politely.', ['Art', 'Travel', 'Coffee']],
  ['Vihaan', 25, 'Bengaluru', null, 'I plan trips in spreadsheets and then ignore them.', ['Travel', 'Trekking', 'Photography']],
  ['Ishita', 23, 'Pune', null, 'Plant parent to eleven. One is doing badly.', ['Gardening', 'Baking', 'Yoga']],
  ['Aditya', 22, null, 'IIT Delhi', 'Quiz club regular. I know too much about flags.', ['Quizzing', 'Geography', 'Chess']],
  ['Meera', 24, 'Mumbai', null, 'Sea-facing walks and very strong opinions on chai.', ['Chai', 'Theatre', 'Walking']],
  ['Ritvik', 23, 'Jaipur', null, 'Can fix your bike chain, cannot cook rice.', ['Cycling', 'Gaming', 'Football']],
  ['Sara', 21, null, 'Jamia Millia Islamia', 'Mass comm student making a documentary about my street.', ['Film', 'Writing', 'Photography']],
  ['Arjun', 26, 'Hyderabad', null, 'Training for a half marathon, slowly.', ['Running', 'Biryani', 'Cricket']],
  ['Naina', 22, 'Chandigarh', null, 'Kathak since I was six. Still learning.', ['Dance', 'Music', 'Fashion']],
  ['Dev', 24, 'New Delhi', null, 'Product designer who notices your kerning.', ['Design', 'Typography', 'Cafes']],
  ['Tara', 25, 'Goa', null, 'Marine biology nerd. Ask me about octopuses.', ['Diving', 'Science', 'Beaches']],
  ['Yash', 21, null, 'BITS Pilani', 'Robotics team. My robot has more friends than I do.', ['Robotics', 'Anime', 'Coding']],
  ['Priya', 23, 'Lucknow', null, 'Food blogger with a kebab-heavy agenda.', ['Street food', 'Writing', 'History']],
  ['Neil', 27, 'Kolkata', null, 'Old film songs, new running shoes.', ['Music', 'Running', 'Film']],
  ['Aisha', 22, 'Bhopal', null, 'Lake sunsets and long voice notes.', ['Photography', 'Poetry', 'Travel']],
  ['Karan', 24, 'Gurgaon', null, 'Consultant who would rather talk about board games.', ['Board games', 'Cooking', 'Football']],
  ['Riya', 20, null, 'Miranda House', 'Debater. I promise I only argue when it is fun.', ['Debate', 'Reading', 'Theatre']],
  ['Sameer', 26, 'Indore', null, 'Poha loyalist and weekend astronomer.', ['Astronomy', 'Street food', 'Science']],
  ['Kavya', 24, 'Bengaluru', null, 'Pottery on Saturdays, clay under my nails all week.', ['Pottery', 'Art', 'Coffee']],
  ['Harsh', 23, 'Ahmedabad', null, 'Competitive about carrom, relaxed about everything else.', ['Board games', 'Cricket', 'Podcasts']],
  ['Zoya', 25, 'New Delhi', null, 'Architect who stops to look at old doorways.', ['Architecture', 'History', 'Walking']],
  ['Manav', 22, null, 'NIT Trichy', 'Learning the violin. My neighbours know.', ['Music', 'Coding', 'Badminton']],
  ['Shruti', 23, 'Dehradun', null, 'Happiest above 3,000 metres.', ['Trekking', 'Camping', 'Journaling']],
  ['Ayaan', 28, 'Mumbai', null, 'Sound engineer. I hear your fridge humming too.', ['Gigs', 'Podcasts', 'Cycling']],
  ['Nisha', 26, 'Kochi', null, 'Data analyst who bakes when the dashboards break.', ['Baking', 'Data', 'Swimming']],
  ['Varun', 21, null, 'Christ University', 'Stand-up open mics. Some jokes even land.', ['Comedy', 'Film', 'Writing']],
  ['Pooja', 24, 'Noida', null, 'Badminton first, small talk second.', ['Badminton', 'Fitness', 'Cooking']],
  ['Reyansh', 22, 'Shimla', null, 'Mountain kid adjusting to traffic.', ['Football', 'Camping', 'Photography']],
  ['Anika', 27, 'Gurgaon', null, 'Reads the last page first. No regrets.', ['Reading', 'Yoga', 'Travel']],
  ['Farhan', 23, 'Hyderabad', null, 'Calligraphy, cricket and an unreasonable love of stationery.', ['Art', 'Cricket', 'Typography']],
  ['Mira', 21, null, 'St. Xavier\'s College', 'Psychology student, off duty on weekends.', ['Psychology', 'Dance', 'Cafes']],
  ['Om', 25, 'Varanasi', null, 'Early riser. The ghats at 6 am are the best thing I know.', ['History', 'Yoga', 'Photography']],
];

const PROFILES = ROWS.map(([name, age, city, college, bio, interests], index) => ({
  id: index + 2, // id 1 is the logged-in user
  name, age, city, college, bio, interests,
}));

// Server-only: profiles that have already liked the logged-in user.
// This list must never be sent to the client.
const LIKED_CURRENT_USER = [2, 4, 7, 9, 12, 15, 18, 21, 24, 27, 30, 33];

module.exports = { CURRENT_USER, PROFILES, LIKED_CURRENT_USER };
