# Catholic Family — feature regression audit (Build 19 → Build 20 → Build 21)

Method: git diff of Builds 17, 18, 19 and 20 (`afb85793`, `e69d2d7d`, `e10357d3`, `4196c425`), a static route-reachability walk from `/` for each build (`scripts/route-reach.py`), then a live click-through of every child tile for every age band (`scripts/qa-v21.py`, results in `qa-v21/release-walk.json`).

Root cause: Build 20 replaced the Kids Space with a 4-tile child space (Stories, Games, Prayers, Saints). Everything a child previously reached through the shared Today / Stories & Play / More tabs was no longer linked from a child's profile.

## Kids Space / a child's space

| Feature | Where it lived in Build 19 | Reachable from a child space in Build 20? | Build 21 fix |
|---|---|---|---|
| Colouring (Quiet Pages) | Stories & Play tab → Quiet pages | Only buried inside Play Games | Big main tile "Colouring" for 2–4, 5–7, 8–11 (teens get Reflection cards instead) |
| Follow the Mass | Today → Mass → Mass mode | **No** | Big main tile "Follow the Mass" → `/mass-follow`, age version per band: 2–4 & 5–7 picture tracker, 8–11 order of Mass, 12–18 full text |
| I Spy at Mass | Today → Mass | **No** | "More for [name]" tile, 2–7 only (Premium) |
| Saint of the day | Today tab | No (only the saints list) | Main tile "Saint of the day" → today's saint |
| Today's story | Today tab | No | Main tile "Today's story" → today's story |
| Bible stories library | Stories & Play | Yes | Kept as main tile |
| Games (rotating pools, no repeats) | Stories & Play → Games | Yes | Kept (Build 20 pools and no-repeat rotation untouched) |
| Kids' prayers | Pray tab | Yes | Kept as main tile |
| Saints | More → Saints | Yes | Kept as main tile |
| Kids' Rosary | Pray tab → Rosary | **No** | "More" tile, 5+ |
| Church year / today's feast | More → Calendar | **No** | "More" tile "Church year", 5+ |
| Advent / Lent family cards | Today (seasonal) | **No** (route unreachable anywhere) | "More" tile, shown only in season (Advent now); also restored in Parents Space |
| Picture play | Stories & Play | **No** | "More" tile, 2–7 (Premium) |
| Sanctuary | More | **No** | "More" tile, all ages |
| Gifts (virtues) | More | **No** | "More" tile, all ages |
| Stations of the Cross | More (Premium) | **No** | "More" tile, 8+ (Premium) |
| Examen | More | **No** | "More" tile, 8+ (matches age rule) |
| Reflection cards | Stories & Play (teens) | Only inside Games | Main tile for 12–14 and 15–18 |
| Big questions, Sparring, Compass, Lectio, Quiet room | Stories & Play / More (teens, Premium) | **No** | "More" tiles, 12–18 only (Premium) |
| Badges / progress / milestones | More (parent-only by age rules) | Parents Space only | Unchanged — intentionally parent-only (`ROUTE_RULES`) |

## Parents Space

| Feature | Where it lived in Build 19 | Reachable in Build 20? | Build 21 fix |
|---|---|---|---|
| Faith plan | Lost since Build 18 (reachable in Build 17) | **No** | Restored as Parents Space card (Premium badge for free users) |
| Advent / Lent cards | Today (seasonal) | **No** | Restored as Parents Space card in season |
| Kids Space ("Who's playing?") | Entry hub | Hub only | Also linked from Parents Space |
| Prayer book chapters, Mass, Calendar, Guide, Settings, Subscription, Notifications | Parents tabs | Yes | Kept |
| Coach, milestones, progress, assistant pages | Parents → More | Yes | Kept, parent-only |
| Shop / packs | Retired deliberately in Build 18 | No | Stays retired (not a regression) |
| Invite link `/invite/[code]` | Deep link only | Deep link | Unchanged (deep-link only by design) |

Kept from Build 20: "Who's playing?" picker, per-child space, bigger game pools with no-repeat rotation, first-open 7-day trial screen, new icon (now matched on Android adaptive icon and splash).
