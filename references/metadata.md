# Metadata framework: title, description, tags, thumbnail

Used for every video right after the script is approved (`channel-workflow.md` §6). Fill `shorts/<name>/youtube.json`, then
`python3 scripts/youtube_txt.py <name>` and `python3 scripts/youtube_meta.py <name>`. Full examples: `story_examples.md`.

## 1. First three answers (write them down in youtube.json)
- `audience`: who stops for this? One sentence.
- `search_intent`: what would that person type or ask? Shorts are mostly found in the feed, so the title serves curiosity first and search second.
- Fits the channel? Animated story, clever fix, twist. If a stranger could not guess the channel from title and picture, rework.

## 2. Title (28-50 characters, no hashtag, no date)
Act that looks wrong + the thing + the stakes. Hold back the reason. Never promise what the film does not show.
| pattern | when |
|---|---|
| He/She/They + did the wrong thing + to a machine | engineering, vehicles |
| Can You + impossible task? | survival, science (the channel's best Short is one of these) |
| Why + strange fact about a machine | a well-known object with a hidden reason |
| Number + strong side + couldn't + small thing | a rival story |
Write ten, drop those that give the ending away, lint them free of charge with `.claude/skills/yt-package/title.py`, and only the best one or two go to vidIQ.

## 3. Description
Line 1: the situation with the main search phrase. Line 2: the complication with the second phrase. Then one thing to watch for, **"The real part:"** (what is true, what is
made up, a safety line if someone could copy it), the channel line, and at most three hashtags with #Shorts first.

## 4. Tags (10-15, under 500 characters)
4 of the channel (PlotTwist2407, plot twist story, stickman animation, animated storytelling) + 4-6 exact topic phrases + 2-3 wide ones + 1-2 of the mechanism.

## 5. Thumbnail and first frame
One machine or object in a wrong state, large; one face with one emotion; the danger behind; 2-4 words that do **not** repeat the title and add a question.
Write it in `thumbnail` (the picture) and `thumb_text` (the words). The Shorts cover is a frame of the film, so frame 0 or the middle twist must be that picture.

## 6. Pinned question (`comment_question`)
Answerable in two words, about the choice in the story: "Would you trust the tow truck or the flat tires?"

## 7. vidIQ, with few credits
Ask `vidiq_balance` first (free). A video costs at most two paid calls (5 credits each): one `keyword_research` on the main phrase, one `score_title`. Topic or
trend searches only when the owner asks. No credits or no vidIQ: use web search and say which source it was. **Never write a volume or score that no tool returned**;
note the date with each number. A vidIQ score is a hint, not a view forecast.

Measured on 2026-12-28 (searches a month, competition out of 100; the feed matters more than these):
| phrase | searches | competition |
|---|---|---|
| how it works | 2,905,501 | 44 |
| offroad | 1,405,136 | 58 |
| train video | 737,685 | 69 |
| towing | 702,249 | 53 |
| 3d engineering animation | 286,828 (growing, +151 %) | 45 |
| train wheels | 240,656 | 61 |
| train engineering | 55,697 (growing, +102 %) | 54 |
| train facts | 18,916 (growing, +61 %) | 42 |
| car stuck in sand | 5,363 | 29 |
Use one wide phrase and one or two exact ones that are true for the film. Phrases with under 750 searches are not worth a title.
