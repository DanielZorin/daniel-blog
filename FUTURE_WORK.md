# Future work

Keep the chronological feed, warm colors, and serif headings. Design each feature for English and Russian, on mobile and desktop.

The numbered sections suggest an implementation order. Each task appears once so the checklist stays easy to maintain.

## 1. Make long trips easier to read

- [ ] Open photos in a full-screen viewer with original-size viewing, swipe gestures, and keyboard navigation.
- [ ] Build a table of contents from existing section headings and bookmarks. Hide it on trips without sections.
- [ ] Save the reader’s position in each trip and offer to resume on their next visit.
- [ ] Give individual photos and paragraphs stable links that readers can copy and share.

## 2. Help readers choose a trip

- [ ] Show a cover photo, destination, travel dates, photo count, and estimated reading time on country and year cards.
- [ ] Mark unpublished trips with a localized “Coming soon” badge.
- [ ] Add an “On this day” story when a trip falls on the same date in a previous year.
- [ ] Tag stories gradually to build collections. Start with themes such as train journeys, islands, architecture, and border crossings. Later collections could cover memorable journeys, unusual destinations, the former Soviet Union, and trips around the world.

## 3. Improve the homepage and language selection

- [ ] Remember the selected language and open it on return visits. Keep the language switcher accessible.
- [ ] Give the language selection screen a full-screen travel photograph.
- [ ] Feature one large photograph on the homepage with the destination name and a link to the story.
- [ ] Add continent shortcuts above the chronological feed.
- [ ] Pair each recent post with a photo, title, date, country, and short excerpt.
- [ ] Use larger photos, smaller corner radii, subtler shadows, and gentle page transitions.

## 4. Make stories easier to share and faster to load

- [ ] Generate a unique description, social sharing image, and structured article metadata for each published story.
- [ ] Compare WebP and AVIF with the original photographs for file size and visible quality before choosing a delivery format.

## 5. Summarize the archive

Calculate shared metrics in `prepare.py` where the source data supports them. Count each trip once across language versions.

- [ ] Show countries, cities, and years of travel on the homepage. Include the total number of published photographs on the Stats page.
- [ ] Chart trips per year with bars and newly visited countries per year with a line.
- [ ] Show the distribution of visited countries by continent in a donut chart.
- [ ] Rank the most visited countries and longest trips.
- [ ] Add an interactive breakdown by transport type once the archive has consistent transport data.

## 6. Explore trips on a world map

Start with country links on the Stats page. Add city and route details as geographic data becomes available.

- [ ] Make the existing world map interactive. Highlight visited countries and show names and trip counts on hover, keyboard focus, or tap.
- [ ] Link each country to its travel notes.
- [ ] Reveal cities as readers zoom in.
- [ ] Let readers switch between visited countries and travel routes.
- [ ] Add a year filter and a timeline slider to show how the visited area grew over time.

## New ideas for review

These suggestions are outside the prioritized checklist.

- [ ] **Jump to a city from search.** When a city matches a section heading, link directly to that section. Keep the article title linked to the beginning.
- [ ] **Compare repeat visits.** On a city page, group visits by year so readers can see how a place changed between trips.
- [ ] **Keep your place when switching languages.** Open the corresponding section of the translated trip when both versions share a bookmark.
- [ ] **Show when guides were last updated.** Display the last editorial review date near prices and practical advice so readers can judge how current the information is.
