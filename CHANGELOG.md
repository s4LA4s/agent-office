# What is new

## 1.5.2 – 28 December 2026

- Fixed: the office window could be blank, with only a dark gray area. Edge had put the picture beside the window. The office now sees this and puts the picture back at once.

## 1.5.1 – 28 December 2026

- `/office` now opens the office window at once. Before, it only opened the pane beside the chat, and you had to press **Open office** there. If the window is open already, `/office` brings it to the front.

## 1.5.0 – 25 December 2026

- Windows notifications: when a session has waited for you for 15 minutes, the office reminds you once. A click opens that session. This works for Claude and for Codex.
- The new option **Windows alerts** sets this: **Off**, **Remind me** (the usual level) or **At once**.

![The notifications, and the option that sets them](docs/1.5/alerts.png)

## 1.4.1 – 25 December 2026

- The calendar moved from the library to the wall, beside the board with the token limits. Click it to enlarge it.
- Fixed: after an update of the Claude app the office stayed open, but it played no sounds, opened no files and did not follow Codex. Now it recovers by itself within some minutes.

![The small calendar on the wall, and the same calendar enlarged](docs/1.4/calendar.png)

## 1.4.0 – 25 December 2026

Three things that save you from watching the office all the time.

![A room with little context left, the same in the list of sessions, the calendar with made-up data, and the button for a newer version](docs/1.4/overview.png)

### A warning when the context runs out

When 15% of the context of a session is left, the sign of its room gets an orange mark. The list of sessions shows how much is left, and the window says it once. So you can finish the task or open a new session before the app compacts the chat.

You can choose 10%, 15% or 25%, or turn it off: options, tab **General**, **Low context alert**.

### A calendar of your work

The library has a second tab with the last 17 weeks. The brighter a day, the longer was the work. Point at a day to see its turns and hours. Below it stand this week, the busiest day and the longest streak. A click on the page **Today** of the wall board opens it too.

The calendar begins with this version, so it is almost empty at first. If the window stays closed for less than a week, it counts the missing days when you open it again.

### A note about newer versions

If you turn on **Update alert** on the tab **General**, the window asks GitHub twice a day for the newest version, and shows a button when there is one. It is off at the start, because the office sends nothing over the network without your consent. The question contains nothing about you or your sessions.

### Good to know

- The free context is rounded to steps of 5%.
- The hours of sessions that run at the same time are added up, so a day can have more hours than you sat there.

## 1.3.0 – 24 December 2026

A large update of what there is to see. The work that the office shows did not change.

| | Before | New | Now |
|---|---|---|---|
| Kinds of guests | 19 | 8 | 27 |
| Rare guests | 10 | 13 | 23 |
| Characters of their own for the director | 4 | 4 | 8 |
| Outfits | 16 | 6 | 22 |
| Hats, without those of the seasons | 13 | 6 | 19 |
| Decorations for rooms | 8 | 8 | 16 |
| Things in the shop | 13 | 10 | 23 |
| Seasons | 2 | 3 | 5 |
| Happenings | 6 | 3 | 9 |
| Lines that guests say | 226 | 82 | 308 |

### A park below the night fair

The fair goes on over a brook into a park and a garden. Guests ride the Ferris wheel and the carousel, share the swing, jump on the trampoline and dance on the dance machine.

![The night fair and the park with many things bought](docs/1.3/park.png)

### Ten things for the shop

![The ten new things with their prices](docs/1.3/shop.png)

### Eight decorations for rooms

Space, Ocean, Camping, Japanese home, Castle, Candy, Music studio and Night street. Right-click a room to choose one.

![Rooms with the eight new decorations](docs/1.3/rooms.png)

### New characters

![The new kinds of guests, outfits, hats, rare guests and characters for the director](docs/1.3/characters.png)

### Three seasons

Halloween, the Moon Festival and Valentine's Day come by the calendar. You can also choose one in the options, on the tab **Scene**.

![The office at Halloween, at the Moon Festival and on Valentine's Day](docs/1.3/seasons.png)

### Three happenings

A lion dance, a parade of small penguins, and fireworks over the fair. They come by themselves now and then, or you call them in the shop.

![The lion dance, the penguin parade and the fireworks](docs/1.3/happenings.png)

### Good to know

- About a third of all characters now wear something new or are of a new kind. This can also change characters in sessions that you have already.
- Rooms for which you did not choose a decoration can get one of the new ones. Your own choices stay.
- Fixed: long words in the buttons of the shop, and many coins on its sign, no longer run out of their frame.

## 1.2.0 – 24 December 2026

- Sessions of the Codex desktop app have rooms too, with or without Claude.
- `open-office.cmd` opens the office without Claude.

## 1.0.0 – 24 December 2026

- The first public version: rooms for the sessions of Claude Code, a night fair and a shop.
