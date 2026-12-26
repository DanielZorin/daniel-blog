# Future work

Make the travel archive feel like a personal atlas and photography journal. Keep the warm colors, serif headings, and chronological feed. Plan features for both English and Russian.

## Suggested priorities

Start with the trip reading experience, then improve the homepage and build an interactive world map. These estimates are preliminary.

| Priority | Improvement | Effort | Impact |
| --- | --- | --- | --- |
| 1 | Full-screen photo gallery | Low | Very high |
| 4 | Improved country cards | Low | High |
| 5 | Random trip | Very low | Medium |
| 6 | Remember language and reading position | Low | High |
| 7 | Homepage redesign | Medium | Very high |
| 8 | Dark mode | Medium | High |
| 9 | Interactive statistics | Medium | High |
| 10 | Interactive world map | High | Very high |

## Trip reading experience

- [ ] Open photos in a full-screen viewer with original-size viewing, swipe gestures, and keyboard navigation.
- [ ] Generate a table of contents from existing section headings and bookmarks.
- [ ] Save reading position per trip so readers can resume later.
- [ ] Add shareable links to individual paragraphs and photos.

## Homepage and visual design

- [ ] Feature a large travel photograph with a destination title and a link to the story.
- [ ] Show totals for countries, cities, and years of travel from the archive.
- [ ] Add continent shortcuts above the chronological feed.
- [ ] Pair each recent post with a photo, title, date, country, and short excerpt.
- [ ] Give the language selection screen a full-screen travel photograph and remember the selected language.
- [ ] Use larger photos, smaller corner radii, subtler shadows, and gentle page transitions.
- [ ] Add a dark mode for reading and viewing photography.
- [ ] Show cover photos, destination names, dates, photo counts, and estimated reading times on country and year cards.
- [ ] Mark upcoming trips with a “Coming soon” badge.
- [ ] Consider country outlines or flags on a subtle background for cards without photos. Keep the local black square as a fallback.

## Interactive world map

- [ ] Turn the static world map on the Stats page into a way to browse the archive.
- [ ] Highlight visited countries and show names and trip counts on hover or tap.
- [ ] Link countries to their travel notes and reveal cities as readers zoom in.
- [ ] Let readers switch between visited countries and travel routes.
- [ ] Add a year filter and a timeline slider showing how the visited area grew over time.

## Search and discovery

- [ ] Add a “Surprise me” button that opens a random published trip.
- [ ] Feature an “On this day” story from the same date in a previous year.
- [ ] Gradually tag stories for curated collections such as memorable journeys, unusual destinations, train journeys, islands, architecture, border crossings, the former Soviet Union, and around-the-world trips.

## Statistics

Calculate metrics in `prepare.py` where the source data supports them.

- [ ] Show counters for countries visited, cities visited, and photographs published.
- [ ] Chart trips per year with bars and new countries per year with a line.
- [ ] Show the distribution of visited countries by continent in a donut chart.
- [ ] Rank the most visited countries and longest trips.
- [ ] Add an interactive breakdown by transport type.

## Performance, navigation, and sharing

- [ ] Explore WebP and AVIF delivery while preserving photo quality.
- [ ] Show lightweight blurred previews while photos load.
- [ ] Check for broken photo links during content preparation.
- [ ] Generate unique page descriptions, social sharing images, and structured article metadata.
