# Super Hero Card Brawl

A single-player, Donsol-style card game wrapped as a 2D team fighter in the spirit of Darkstalkers and Marvel vs. Capcom. The Deck is a Brawl between two teams: the Red team, which the player controls, and the Black team. The Donsol rules are unchanged; the wrapping only names them. The player-facing rules, written in this vocabulary, are in [docs/how-to-play.md](./docs/how-to-play.md).

## Structure of play

**Brawl**:
One game, from the first Wave until one team is knocked out.
_Avoid_: Run, match, round

**Deck**:
The 54 cards — Spades, Clubs, Hearts and Tiles of thirteen each, plus two Jokers — that a Brawl is played through.

**Wave**:
Up to four cards dealt from the Deck; fewer only when the Deck runs low. A Wave is complete when all its cards are played.
_Avoid_: Room, hand, board

**Slot**:
One of the four fixed positions a Wave's cards occupy. Slot order carries no rule meaning; the player may rearrange cards between Slots freely.
_Avoid_: Position, place

**Play**:
Using a card in the Wave. A played card engages, turns face-down, and stays in its Slot until the Wave ends.
_Avoid_: Fold, use, discard

**Engage**:
What a card does when played: an Opponent attacks, an Offensive brawler takes up the Red team's Defence, a Defensive brawler restores the Red team's Health.
_Avoid_: Activate, trigger, resolve

**Slip past**:
Leaving a Wave before all its cards are played; the unplayed cards are shuffled back into the Deck. Allowed if the player didn't slip past the previous Wave, or once every Opponent in this Wave has been played.
_Avoid_: Escape, move past, move on, evade, skip

**Knocked out**:
A team whose Health reaches zero. The Red team being knocked out loses the Brawl; the Black team being knocked out is Victory. Single cards are knocked out too: an Opponent when it is played, an Offensive brawler when an Opponent overpowers its Stamina.
_Avoid_: Dead, game over, defeated

**Victory**:
The end of a Brawl the moment the Black team is knocked out, whatever Brawlers remain. If the last Opponent's attack also knocks out the Red team, the Brawl is lost, not won.
_Avoid_: Clear, win screen

## Teams and roles

**Player**:
The person playing a Brawl. The player plays the Red team and makes every choice for it, but is not one of its cards.
_Avoid_: User, hero

**Red team**:
The side the player plays: every red card in the Deck. Its members are Brawlers.
_Avoid_: Heroes, us

**Black team**:
The side the Red team brawls against: every black card in the Deck. Its members are Opponents, led by the Bosses.
_Avoid_: The opponent, enemy team, CPU

**Tile**:
The ♦ suit.
_Avoid_: Diamond

**Joker**:
One of the two extra cards in the Deck beyond the four suits. Every Joker is a Boss.
_Avoid_: Donsol

**Opponent**:
A member of the Black team — a Spade, Club or Joker — that attacks for its value when played.
_Avoid_: Monster, enemy, opponent brawler

**Boss**:
A Joker in its role as the strongest Opponent, worth 21.

**Brawler**:
A member of the Red team: an Offensive or a Defensive brawler.
_Avoid_: Ally, helper

**Offensive brawler**:
A Tile. Playing it sets Defence to its value and refreshes Stamina.
_Avoid_: Shield

**Defensive brawler**:
A Heart. Playing it restores the Red team's Health by its value; consecutive Defensive brawlers after the first do nothing.
_Avoid_: Potion, healer

## Team state

**Health**:
How much a team can still take before it is knocked out. The Red team's Health is the damage it can still absorb, starting at and capped at 21. The Black team's Health is only a count of its Opponents not yet knocked out, starting at 28 and dropping by one for each Opponent played, whatever that Opponent's value.
_Avoid_: HP, life

**Defence**:
The amount of an Opponent's attack the Red team's current Offensive brawler absorbs.
_Avoid_: Armor, shield value

**Stamina**:
How strong an Opponent the Red team's current Offensive brawler can still withstand. Playing an Offensive brawler refreshes it to 22, above any Opponent's value. Each hit lowers it to that Opponent's value; an Opponent at or above it knocks the brawler out and leaves the Red team unguarded, with no Defence and no Stamina.
_Avoid_: Durability
