# Ranked Tag Feuds: Official Community Leaderboard

#### https://ranked.tagfeuds.com/

An offical website for a 2,000 member Discord gaming community. This website transforms raw competitive match data into an interactive dashboard, featuring Elo rankings, real-time game tracking, and seasonal analytics and more.

## Technical Stack

- Framework: Next.js (App Router, Fullstack)

- Language: TypeScript

- Styling: Tailwind CSS

- Database: MongoDB (External Read-only Integration)

- Deployment: Pterodactyl Panel

## 1. Data Engineering & API Architecture

Since the database is maintained by externally, I built a dedicated API layer to act as a BFF (Backend-for-Frontend).

- **Read Access:** Built a secure connection to the community's MongoDB without impacting live game-server writes.

- **Specialized Endpoints:** Instead of a generic "get all" API, I designed page-specific endpoints. Each page requests only the exact subset of data it needs.

- **The Trade-off:** While this requires more backend routes, it drastically reduces the payload size sent to the user, ensuring the site remains snappy.

## 2. Structure

### Home

The landing page gives information on community activity.

- Real-time aggregation of Registered Players, Total Games, and Total Game Time 

- Users can toggle between historical data.

### Competitive Leaderboards

The heart of the project is a dynamic Elo-style ranking system with built-in integrity checks.

- **Multi-Factor Sorting:** Users can sort by: Current Elo, Best Elo, Wins, Win Rate, Current Win Streak, Best Win Streak, or Total Games.

- **The "Statistical Significance" Filter:** To maintain the leaderboard's prestige, certain stats (like Win Rate) only appear once a player hits a minimum threshold (e.g., 10 matches).

- Seasonal Archiving: A season selector allows users to query historical leaderboard data.

### Player Statistics & Match History

- **Search Player Stats Page:** Provides a look at the searched player's individual stats across different seasons. 

    - Draws an Elo Over Time graph

- **Search Player Games:** Provides a look at the searched player's games history across different seasons.

    - I implemented immediate visual feedback using color-coded results (Green for Victory / Red for Defeat).

    - If a player is currently in a match, the game is marked with a "Live" tag.

    - Automatically updates every 15 seconds via polling.

### Real-Time Live Tracking

To keep the community engaged, I developed a dedicated Live Games Hub that displays ongoing matches in real time.

- The page refreshes game states every 10 seconds using a polling mechanism. Polling was chosen instead of WebSockets because it better fits the existing system architecture and is simpler to implement.

- The system automatically identifies matches that include top-tier players and highlights them as Featured Matches, displayed with a gold indicator to make important games easy to spot.

- When a match concludes, the winning team is highlighted in green and the losing team in red for 15 seconds, after which the match is removed from the live feed.

### Community Engagement: Gambling Leaderboard

Beyond the competitive game, the Discord community runs a "GP" (Gambling Points) economy where members bet on match outcomes.

- A separate leaderboard tracks the "Wealthiest" predictors in the community.


## 3. Challenges

Minecraft usernames can change over time, but the existing database does not automatically update stored usernames. To retrieve a player’s current name, I would need to query the Mojang Studios API using the player’s UUID.

However, this introduces a performance issue. Loading the leaderboard would require 100+ API requests to resolve each player’s current username, significantly slowing down page load times.

To avoid this problem, the leaderboard displays the username recorded at the time of the season, rather than the player’s current username. This removes the need for repeated API calls and keeps the leaderboard loading quickly.

When viewing an individual player’s profile, only one API request is required to resolve the UUID. Because the performance impact is minimal in this case, the system retrieves and displays the player’s current username there.


## 4. Installation & Setup

Clone the repo: `git clone [url]`

Install dependencies: `npm install`

Set your MONGODB_URI and DB_NAME_S{season number} in the .env file.

Launch: `npm run start`